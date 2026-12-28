// Đổi số phiên bản mỗi khi sửa bất kỳ file nào của app, để điện thoại nhận bản mới.
const V = 'yen-tam-1', TILES = 'yen-tam-tiles', MAX = 500;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', ...['app', 'core', 'data', 'money', 'shop', 'shops', 'store', 'tools', 'ui'].map(f => `js/${f}.js`), 'vendor/leaflet/leaflet.js', 'vendor/leaflet/leaflet.css', ...['180', '192', '512'].map(s => `icons/icon-${s}.png`), ...[400, 600, 700].flatMap(w => ['latin', 'latin-ext', 'vietnamese'].map(s => `fonts/be-vietnam-pro-${s}-${w}-normal.woff2`))];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('yen-tam-') && n !== V && n !== TILES).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skip') skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  if (u.origin === location.origin) { e.respondWith(caches.open(V).then(async c => await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request))); return; }
  // Nền bản đồ: chỉ lưu các ô người dùng đã xem (không tải hàng loạt, theo quy định của OSM)
  if (u.hostname === 'tile.openstreetmap.org') e.respondWith(caches.open(TILES).then(async c => {
    const hit = await c.match(e.request), age = hit ? Date.now() - new Date(hit.headers.get('date') || 0) : Infinity;
    if (hit && age < 7 * 864e5) return hit;
    try { const r = await fetch(e.request); if (r.ok) { const copy = r.clone(); e.waitUntil(c.put(e.request, copy).then(async () => { const k = await c.keys(); if (k.length > MAX) await Promise.all(k.slice(0, k.length - MAX).map(x => c.delete(x))); }).catch(() => {})); } return r; } catch (x) { if (hit) return hit; throw x; }
  }));
});
