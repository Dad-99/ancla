// Service worker de Ancla: guarda toda la app en el teléfono para que funcione sin internet.
// Estrategia: primero la copia guardada (rápido y offline), si no está, la red.
// No uso skipWaiting(): una versión nueva se activa solo la próxima vez que se abre la app,
// así nada cambia mientras alguien la está usando.
const VERSION = 'ancla-v9';
const FILES = [
  './',
  "./assets/fonts/atkinson-hyperlegible-latin-400-normal.woff2",
  "./assets/fonts/atkinson-hyperlegible-latin-700-normal.woff2",
  "./assets/fonts/nunito-latin-800-normal.woff2",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/icon.svg",
  "./css/base.css",
  "./index.html",
  "./js/app.js",
  "./js/audio.js",
  "./js/batt.js",
  "./js/games/beads.js",
  "./js/games/bubbles.js",
  "./js/games/kaleido.js",
  "./js/games/lava.js",
  "./js/games/mandala.js",
  "./js/games/maze.js",
  "./js/games/memory.js",
  "./js/games/patterns.js",
  "./js/games/puzzle.js",
  "./js/games/sand.js",
  "./js/games/senses.js",
  "./js/games/shapes.js",
  "./js/games/shapesvg.js",
  "./js/games/sort.js",
  "./js/games/stars.js",
  "./js/games/util.js",
  "./js/geo.js",
  "./js/i18n/es-CL-extra.js",
  "./js/i18n/es-CL.js",
  "./js/icons.js",
  "./js/ics.js",
  "./js/learn.js",
  "./js/photo.js",
  "./js/scenes.js",
  "./js/screens/after.js",
  "./js/screens/agenda.js",
  "./js/screens/battery.js",
  "./js/screens/body.js",
  "./js/screens/breathe.js",
  "./js/screens/bubble.js",
  "./js/screens/cards.js",
  "./js/screens/crisis.js",
  "./js/screens/firstthen.js",
  "./js/screens/game.js",
  "./js/screens/games.js",
  "./js/screens/garden.js",
  "./js/screens/gender.js",
  "./js/screens/help.js",
  "./js/screens/home.js",
  "./js/screens/hub.js",
  "./js/screens/learned.js",
  "./js/screens/look.js",
  "./js/screens/mine.js",
  "./js/screens/mood.js",
  "./js/screens/noise.js",
  "./js/screens/places.js",
  "./js/screens/plan.js",
  "./js/screens/prefs.js",
  "./js/screens/safeplace.js",
  "./js/screens/sensory.js",
  "./js/screens/setup.js",
  "./js/screens/sounds.js",
  "./js/screens/timer.js",
  "./js/screens/welcome.js",
  "./js/soundscape.js",
  "./js/state.js",
  "./js/storage.js",
  "./js/voice.js",
  "./js/when.js",
  "./manifest.webmanifest",
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
