/* Optional offline support. No analytics, ads or third-party requests. */
const CACHE_NAME = 'lalchimiste-aube-v1';
const PRECACHE = [
  './', './index.html', './style.css', './favicon.svg', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png',
  './src/world.mjs', './src/game.mjs', './src/renderer.mjs', './src/app.mjs',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys
      .filter((key) => key.startsWith('lalchimiste-aube-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)))),
    self.clients.claim(),
  ]));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(caches.match(request).then((stored) => {
    if (stored) return stored;
    return fetch(request).then((response) => {
      if (response.ok && response.type === 'basic') {
        const duplicate = response.clone();
        void caches.open(CACHE_NAME).then((cache) => cache.put(request, duplicate));
      }
      return response;
    }).catch(() => {
      if (request.mode === 'navigate') return caches.match('./index.html');
      return Response.error();
    });
  }));
});
