/* عالم الصغار — the copy of the app that lives on the device (service worker; tools/build.py fills in VERSION and FILES).

   Everything opens from the device at once, whatever the network does: a wifi that is connected but does not answer
   must never leave a child in front of an empty screen. A new version arrives through this file only: when it
   changes, the browser fetches the whole new version in the background, checks that every file is complete and
   belongs to it, and only then puts it in place of the old one. The page is told, and shows it at a quiet moment
   (App.install in src/app.js). */
const VERSION = '3d5ceb9ac8';
const FILES = {
  "./index.html": "b2a4bd51ed25e4ecea4836c54ad60304fe825e38",
  "./manifest.webmanifest": "1aad4829689326488c67a8a77413cbb2a9a10f65",
  "./voice/index.json": "9a4dee290418a0ecb95d73c37fcf4c146774e2bd",
  "./voice-en/index.json": "6d60b8e7b4fca28e230c3fe92a423612224c86a2",
  "./sfx/index.json": "b8038c482c738bcf949df85df8077703f2c48efb",
  "./icons/icon-180.png": "51e520a880c7f029949b3667a4d2f4bf4f03de78",
  "./icons/icon-192.png": "ffed375265cc1806fe77a33b46dda2ebad8ae9ce",
  "./icons/icon-512.png": "0de0ed3451568f63273ae4e64c187e7b1bf495b2"
}; // file → SHA-1 of its content
const PAGE = './index.html';
const CACHE = 'kids-world-' + VERSION;
const VOICE = 'kids-voice'; // voice and sound clips are named after their content, so they survive updates
const ML = 'kids-ml'; // body-tracking library and model (pinned versions)
const FONT = 'kids-fonts';
const KEEP = [CACHE, VOICE, ML, FONT];

const isFont = (url) => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(url);
const isML = (url) => /^https:\/\/(cdn\.jsdelivr\.net\/npm\/@mediapipe\/tasks-vision@|storage\.googleapis\.com\/mediapipe-models\/)/.test(url);
const isClip = (path) => /^\.\/(voice|voice-en|sfx)\/[^/]+\.mp3$/.test(path);
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function take(cache, file) {
  const res = await fetch(`${file}?v=${VERSION}`, { cache: 'reload' });
  if (!res.ok) throw new Error(`${file}: ${res.status}`);
  const sum = hex(await crypto.subtle.digest('SHA-1', await res.clone().arrayBuffer()));
  if (sum !== FILES[file]) throw new Error(`${file} is not the one of version ${VERSION}`);
  await cache.put(file, res);
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      await Promise.all(Object.keys(FILES).map((f) => take(cache, f)));
    } catch (err) {
      await caches.delete(CACHE); // the old version stays; the browser tries again the next time the app is opened
      throw err;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const old = (await caches.keys()).filter((n) => n.startsWith('kids-') && !KEEP.includes(n));
    const fonts = await caches.open(FONT);
    for (const name of old) {
      const c = await caches.open(name);
      // fonts used to be stored with each version and were fetched again after every update: keep them
      for (const req of await c.keys()) if (isFont(req.url) && !(await fonts.match(req))) await fonts.put(req, await c.match(req));
      await caches.delete(name);
    }
    await self.clients.claim();
    for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage({ version: VERSION });
  })());
});

// from the device, else from the network (and then kept)
async function kept(e, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(e.request);
  if (hit) return hit;
  const res = await fetch(e.request);
  if (res.ok || res.type === 'opaque') e.waitUntil(cache.put(e.request, res.clone()).catch(() => {}));
  return res;
}
// the page waits for its style sheet: without an answer from the font server it starts with the device's own font
const soon = (promise, ms, instead) => Promise.race([promise, new Promise((r) => setTimeout(r, ms))]).catch(() => null).then((res) => res || instead());

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), home = new URL('./', self.location);
  const path = url.origin === home.origin && url.pathname.startsWith(home.pathname) ? './' + url.pathname.slice(home.pathname.length) : null;
  const file = path && (req.mode === 'navigate' ? PAGE : path);
  if (file && FILES[file]) { e.respondWith(caches.open(CACHE).then((c) => c.match(file)).then((hit) => hit || fetch(req))); return; }
  const place = path && isClip(path) ? VOICE : isML(req.url) ? ML : isFont(req.url) ? FONT : null;
  if (!place) return;
  const answer = kept(e, place);
  e.waitUntil(answer.then(() => {}, () => {})); // it is stored also when it comes too late for the page
  e.respondWith(place === FONT && req.destination === 'style' ? soon(answer, 3000, () => new Response('', { headers: { 'Content-Type': 'text/css' } })) : answer);
});
