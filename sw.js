self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (!u.pathname.endsWith('/stall')) return;
  const raw = parseInt(u.searchParams.get('d') || '1500', 10);
  const d = Math.max(0, Math.min(60000, Number.isFinite(raw) ? raw : 1500));
  e.respondWith(new Promise(r => setTimeout(() => r(new Response(null, {
    status: 307,
    headers: { Location: 'http://127.0.0.1:11434/api/create' }
  })), d)));
});
