// Network first, cache as offline fallback.
const CACHE = 'sarevaght-v5';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'icon.svg', 'bg-day.jpg', 'bg-night.jpg', 'icon-180.png', 'icon-192.png', 'manifest.webmanifest',
  ...['Regular', 'Medium', 'SemiBold', 'Bold', 'Black'].map((w) => `fonts/Vazirmatn-${w}.ttf`)];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request)));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
