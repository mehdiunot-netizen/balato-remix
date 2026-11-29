const CACHE = 'contre-pli-84';
const assets = ['./', './index.html', './style.css?v=59', './ui-polish.css?v=13', './app.mjs?v=71', './game.mjs?v=48',
  './jokers.mjs?v=29', './art/joker-passive-20.css?v=1', './joker-art.mjs?v=5', './art/joker-signatures.mjs?v=1', './art/joker-blank.svg', './manifest.webmanifest', './emblem.svg', './touch.png', './art/observatoire.jpg', './art/figures.jpg', './art/emblemes.jpg', './art/augures.jpg', './art/joker-originals-v1.webp', './art/joker-originals-v2.webp', './art/chambre-echo.webp', './art/pack-tarot.svg', './art/pack-tarot-grand.svg', './art/pack-tarot-geant.svg', './art/pack-joker.svg', './art/pack-joker-grand.svg', './art/pack-eclipses.svg', './art/pack-astral.svg', './art/pack-astral-grand.svg', './art/pack-planete.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('contre-pli-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(fetch(event.request).catch(() => caches.match('./index.html')));
    return;
  }
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request)));
});
