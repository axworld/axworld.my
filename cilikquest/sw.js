/**
 * CilikQuest PWA v3.5.4 - Network-First Service Worker
 * Memastikan fail HTML/CSS/JS/Manifest sentiasa menerima kemas kini terkini.
 */

const CACHE_NAME = 'cilikquest-v3.5.4';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css?v=3.5.4',
  './data.js?v=3.5.4',
  './world.js?v=3.5.4',
  './app.js?v=3.5.4',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './assets/sprites/cilikquest_logo.png',
  './assets/sprites/player_boy_sheet.png',
  './assets/sprites/player_girl_sheet.png',
  './assets/sprites/pets_sheet.png',
  './assets/sprites/npc_ustazah.png',
  './assets/sprites/npc_cikgu.png',
  './assets/sprites/npc_jurulatih.png',
  './assets/sprites/npc_tok_ketua.png',
  './assets/sprites/npc_pak_long.png',
  './assets/sprites/npc_penjaga.png',
  './assets/sprites/rumah.png',
  './assets/sprites/surau.png',
  './assets/sprites/sekolah.png',
  './assets/sprites/pondok_seni.png',
  './assets/sprites/dewan_trofi.png',
  './assets/sprites/gelanggang.png',
  './assets/sprites/pokok.png',
  './assets/sprites/pokok_kelapa.png',
  './assets/sprites/pokok_rambutan.png',
  './assets/sprites/ayam_sheet.png',
  './assets/sprites/burung_sheet.png',
  './assets/sprites/lampu_kampung.png',
  './assets/sprites/bunga_hiasan.png',
  './assets/sprites/kebun_plot.png',
  './assets/sprites/bg_grass_tile.png',
  './assets/sprites/padang_bola.png',
  './assets/sprites/jambatan.png',
  './assets/sprites/litter_sheet.png',
  './assets/sprites/nature_sheet.png',
  './assets/audio/bgm_kampung.mp3',
  './assets/audio/bgm_belajar.mp3',
  './assets/audio/bgm_cergas.mp3',
  './assets/audio/bgm_malam.mp3',
  './assets/sprites/congkak_pov.png',
  './assets/sprites/guli_marbles.png',
  './assets/sprites/gelanggang_guli_pov.png'
];

function isNetworkFirstRequest(request) {
  if (request.mode === 'navigate') return true;
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();
  return (
    path.endsWith('/') ||
    path.endsWith('.html') ||
    path.endsWith('.css') ||
    path.endsWith('.js') ||
    path.endsWith('manifest.json')
  );
}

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
  if (event.request.headers.get('range')) return;
  if (!event.request.url.startsWith(self.location.origin)) return;

  if (isNetworkFirstRequest(event.request)) {
    event.respondWith(
      fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => {
        return caches.match(event.request, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return undefined;
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;
      return fetch(event.request).then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return networkResponse;
      }).catch(() => new Response('', { status: 404 }));
    })
  );
});
