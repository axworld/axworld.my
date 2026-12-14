/**
 * CilikQuest PWA v2.0 - Kampung Ilmu Service Worker
 * Auto-upgrades v1 caches cleanly to cilikquest-v2.
 */

const CACHE_NAME = 'cilikquest-v2.1';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './world.js',
  './app.js',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.map((key) => {
        if (key !== CACHE_NAME && key.startsWith('cilikquest-')) {
          return caches.delete(key);
        }
        return Promise.resolve();
      })
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // External CDN audio (.mp3) uses normal network fetch without static pre-cache interference
  if (!event.request.url.startsWith(self.location.origin)) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      });
    }).catch(() => {
      const accept = event.request.headers.get('accept') || '';
      if (accept.includes('text/html')) {
        return caches.match('./index.html');
      }
      return undefined;
    })
  );
});
