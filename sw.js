/* Laci Service Worker — Auto-Update & Offline-First PWA */
const CACHE = 'laci-v1.1';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './icon-512.png',
];

const STATIC_ASSETS = [
  './vendor/lucide.min.js',
  './vendor/localforage.min.js',
  './vendor/crypto-js.min.js',
  './vendor/gsap.min.js',
  './vendor/lenis.min.js',
  'https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,400&display=swap',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll([...CORE_ASSETS, ...STATIC_ASSETS]))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = e.request.url;

  /* Google APIs — network only */
  if (url.includes('googleapis.com') || url.includes('accounts.google.com')) {
    return;
  }

  /* Hanya tangani request GET */
  if (e.request.method !== 'GET') return;

  const isCoreFile =
    e.request.mode === 'navigate' ||
    url.endsWith('/') ||
    url.endsWith('/index.html') ||
    url.endsWith('/app.js') ||
    url.endsWith('/manifest.json');

  if (isCoreFile) {
    /* NETWORK-FIRST: Selalu cek update terbaru dari GitHub saat online */
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(resp => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE).then(c => c.put(e.request, clone));
          }
          return resp;
        })
        .catch(() => {
          return caches.match(e.request).then(cached => {
            if (cached) return cached;
            if (e.request.mode === 'navigate') return caches.match('./index.html');
            return null;
          });
        })
    );
    return;
  }

  /* CACHE-FIRST: Untuk vendor library & aset gambar statis */
  e.respondWith(
    caches.match(e.request).then(cached => {
      if (cached) return cached;
      return fetch(e.request).then(resp => {
        if (!resp || resp.status !== 200 || resp.type === 'opaque') return resp;
        const clone = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
        return resp;
      }).catch(() => null);
    })
  );
});