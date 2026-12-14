/* Service worker : réseau d'abord, cache en secours (l'appli reste consultable hors ligne) */
const CACHE = 'mariage-v10';
const FILES = ['./', 'index.html', 'css/style.css', 'js/data.js', 'js/store.js', 'js/tasks-extra.js', 'js/theme.js', 'js/app.js', 'js/venues-data.js', 'js/modules-extra.js', 'js/extras.js', 'js/venues.js', 'js/seating.js', 'js/modules.js', 'js/comments.js', 'js/live.js', 'icon.svg', 'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // Firebase et polices : pas de cache
  e.respondWith(
    fetch(e.request)
      .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('index.html')))
  );
});
