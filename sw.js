const APP_CACHE = 'maps-offline-app-v1';
const TILE_CACHE = 'maps-offline-tiles-v1';

const APP_ASSETS = [
  './',
  './index.html',
  './bg-menu.jpg',
  './kendaraan.jpg',
  './lari.jpg',
  './gunung.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(APP_CACHE).then(cache => cache.addAll(APP_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', event => {
  const url = event.request.url;

  // Cache tile peta (Satpane, Carto, Esri)
  if (url.includes('cartocdn.com') || url.includes('satpane.com') || url.includes('arcgisonline.com')) {
    event.respondWith(
      caches.open(TILE_CACHE).then(cache =>
        cache.match(event.request).then(cached => {
          if (cached) return cached;
          return fetch(event.request).then(networkRes => {
            if (networkRes && networkRes.ok) {
              cache.put(event.request, networkRes.clone());
            }
            return networkRes;
          }).catch(() => new Response('', { status: 503 }));
        })
      )
    );
    return;
  }

  // Cache file aplikasi (index.html, gambar menu) agar bisa dibuka saat offline
  if (event.request.method === 'GET') {
    event.respondWith(
      caches.match(event.request).then(cached => {
        return cached || fetch(event.request).then(networkRes => {
          if (networkRes && networkRes.ok && url.startsWith(self.location.origin)) {
            caches.open(APP_CACHE).then(c => c.put(event.request, networkRes.clone()));
          }
          return networkRes;
        }).catch(() => cached);
      })
    );
  }
});
