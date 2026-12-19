const scope = self.registration.scope;
const prefix = 'al-dhafra-3d:' + scope + ':';
const cacheName = prefix + 'v10'; // Bump for every release of bundled files.
const files = [
  './', 'manifest.webmanifest', 'style.css', 'app.js', 'icons.js', 'places.js', 'arabic.js',
  'trip.js', 'passport.js', 'map.js', 'world-render.js', 'landmarks.js', 'scenery.js',
  'CREDITS.md', 'MAP-CREDITS.md', 'assets/atlas.svg', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/apple-touch-icon.png', 'assets/icon-maskable-512.png',
  'assets/liwa.svg', 'assets/coast.svg', 'assets/flavours.svg',
  'assets/fonts/bricolage-grotesque.woff2', 'assets/fonts/dm-sans.woff2', 'assets/fonts/noto-sans-arabic.woff2',
  'assets/desert-world.webp', 'assets/dunes.bin', 'assets/terrain-preview.webp',
  'assets/liwa-oasis.webp', 'assets/moreeb-dune.webp', 'assets/sir-bani-yas.webp',
  'assets/qasr-al-sarab.webp', 'assets/delma-museum.webp', 'assets/mamsha-al-mugheirah.webp',
  'assets/liwa-dates.webp', 'assets/al-meel-fort.webp', 'assets/jamr.webp',
  'assets/dhafeer-fort.webp', 'assets/mezairaa-fort.webp'
].map(path => versioned(new URL(path, scope).href));

function versioned(url) {
  return /\.(js|css)$/.test(url) ? url + '?v=10' : url;
}

async function install() {
  const cache = await caches.open(cacheName);
  // addAll commits the whole atlas together, preserving the last complete copy if the connection drops.
  await cache.addAll(files.map(url => new Request(url, {cache: 'no-cache', redirect: 'error'})));
  // The loaded page keeps running. Its next navigation can use the complete
  // release even if the visitor has left another atlas tab open.
  await self.skipWaiting();
}

async function activate() {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = url.hash = '';
  const key = url.href === scope + 'index.html' ? scope : versioned(url.href);
  if (!files.includes(key)) return;
  event.respondWith(caches.match(key, {cacheName}).then(hit => hit || fetch(request)));
});
