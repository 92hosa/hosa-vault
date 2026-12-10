// Saves the whole game on the phone so it works with no internet.
// Bump the version number whenever the game files change.
const CACHE = 'arena-rush-v5';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-512.png',
  './lib/three.min.js', './js/data.js', './js/data2.js', './js/icons.js', './js/combat.js', './js/meta.js', './js/models.js', './js/armor.js', './js/engine.js', './js/ui.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
