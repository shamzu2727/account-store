/* Account Store offline cache. Your data is NOT here (it lives in the phone's IndexedDB). */
const CACHE = 'accstore-v1.6-r2';
const FILES = ['./', 'index.html', 'store-manifest.json', 'fonts/DMSans.ttf',
  'icons/app-180.png', 'icons/app-192.png', 'icons/app-512.png', 'icons/app-mask-512.png',
  'icons/snapchat.png', 'icons/instagram.png', 'icons/discord.png', 'icons/telegram.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  /* cached copy first (works offline), then quietly refresh it for next time */
  e.respondWith(caches.open(CACHE).then(c => c.match(r, { ignoreSearch: true }).then(hit => {
    const net = fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || (r.mode === 'navigate' ? c.match('index.html') : undefined));
    return hit || net;
  })));
});
