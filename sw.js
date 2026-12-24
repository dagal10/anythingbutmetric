// Network first, so updates show up right away; the cache is for when there is no signal.
const CACHE = 'abm-v1';
const SHELL = ['./', 'css/app.css', 'js/app.js', 'js/data.js', 'js/icons.js', 'js/convert.js', 'manifest.webmanifest', 'icons/icon-192.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('abm-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { origin } = new URL(e.request.url);
  if (e.request.method !== 'GET' || (origin !== location.origin && !FONTS.includes(origin))) return; // never cache place searches
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok || res.type === 'opaque') { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return res;
  }).catch(async () => (await caches.match(e.request)) ?? Response.error()));
});
