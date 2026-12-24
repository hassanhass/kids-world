// Offline cache for عالم الصغار — version ce350c6280 (voice clips are cached as they are used)
const CACHE = 'kids-world-ce350c6280';
const VOICE = 'kids-voice'; // clips are content-named, so they survive app updates
const ML = 'kids-ml'; // body-tracking library and model (pinned versions)
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS).then(() => Promise.all(['./voice/index.json', './voice-en/index.json', './sfx/index.json'].map((u) => c.add(u).catch(() => {})))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICE && k !== ML).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cacheFirst(req, name = CACHE) {
  return caches.match(req).then((hit) => hit || fetch(req).then((res) => {
    if (res && (res.ok || res.type === 'opaque')) { const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)); }
    return res;
  }));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || /\/(voice|voice-en|sfx)\/index\.json$/.test(url.pathname)) {
    // fresh copy when online, cached copy when offline
    const key = req.mode === 'navigate' ? './index.html' : './' + url.pathname.split('/').slice(-2).join('/');
    // revalidate with the server every time (GitHub Pages lets browsers keep files for 10 minutes)
    e.respondWith(fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(key)));
    return;
  }
  if (/^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe\/tasks-vision@|storage\.googleapis\.com\/mediapipe-models\/)/.test(req.url)) {
    e.respondWith(cacheFirst(req, ML));
    return;
  }
  if (url.origin === location.origin && /\/(voice|voice-en|sfx)\/[^/]+\.mp3$/.test(url.pathname)) {
    e.respondWith(cacheFirst(req, VOICE));
    return;
  }
  if (url.origin === location.origin || /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(cacheFirst(req));
  }
});
