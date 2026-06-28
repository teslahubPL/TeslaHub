const CACHE_NAME = 'teslahub-v1';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './css/theme.css',
  './js/main.js',
  './js/router.js',
  './js/settings.js',
  './js/fullscreen.js',
  './js/storage.js',
  './js/crypto.js',
  './js/apps.js',
  './js/maps.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', (event) => {
  event.respondWith(caches.match(event.request).then((response) => response || fetch(event.request)));
});
