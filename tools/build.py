#!/usr/bin/env python3
"""Bundles src/ into:
  docs/            – installable web app (index.html + manifest + offline service worker + icons)
  artifact.html    – the same app as a single page body for the Claude artifact preview
"""
import hashlib
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DIST = ROOT / "docs"

NAME = "عالم الصغار"
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap">'
)

css = (SRC / "style.css").read_text(encoding="utf-8")
body = (SRC / "body.html").read_text(encoding="utf-8")
js_parts = [SRC / "core.js", SRC / "en.js", SRC / "abc.js", SRC / "squish.js", SRC / "motion.js", SRC / "doll.js", SRC / "dollwear.js", SRC / "girls.js"] + sorted((SRC / "games").glob("*.js")) + [SRC / "app.js"]
js = "\n".join(p.read_text(encoding="utf-8") for p in js_parts)
assert "</script" not in js.lower(), "script text must not contain a closing script tag"

version = hashlib.sha1((css + body + js).encode("utf-8")).hexdigest()[:10]

SW_REGISTER = """
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self) {
  addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
"""

index = f"""<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>{NAME}</title>
<meta name="description" content="ألعاب تعليمية ممتعة للأطفال الصغار بالعربية والإنجليزية: الألوان، الأرقام، الحروف، الحيوانات، الألغاز، الموسيقى، ألعاب بنات، وألعاب بالكاميرا.">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="{NAME}">
<meta name="theme-color" content="#5ebcff">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<link rel="icon" type="image/png" href="icons/icon-192.png">
{FONTS}
<style>
{css}
</style>
</head>
<body>
{body}
<script>
{js}
</script>
<script>{SW_REGISTER}</script>
</body>
</html>
"""

artifact = f"""<title>{NAME}</title>
{FONTS}
<style>
{css}
</style>
{body}
<script>
{js}
</script>
"""

manifest = {
    "name": NAME,
    "short_name": NAME,
    "lang": "ar",
    "dir": "rtl",
    "start_url": "./",
    "scope": "./",
    "display": "fullscreen",
    "orientation": "any",
    "background_color": "#5ebcff",
    "theme_color": "#5ebcff",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}

sw = f"""// Offline cache for {NAME} — version {version} (voice clips are cached as they are used)
const CACHE = 'kids-world-{version}';
const VOICE = 'kids-voice'; // clips are content-named, so they survive app updates
const ML = 'kids-ml'; // body-tracking library and model (pinned versions)
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {{
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ASSETS).then(() => Promise.all(['./voice/index.json', './voice-en/index.json', './sfx/index.json'].map((u) => c.add(u).catch(() => {{}})))))
    .then(() => self.skipWaiting()));
}});

self.addEventListener('activate', (e) => {{
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== VOICE && k !== ML).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
}});

function cacheFirst(req, name = CACHE) {{
  return caches.match(req).then((hit) => hit || fetch(req).then((res) => {{
    if (res && (res.ok || res.type === 'opaque')) {{ const copy = res.clone(); caches.open(name).then((c) => c.put(req, copy)); }}
    return res;
  }}));
}}

self.addEventListener('fetch', (e) => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || /\\/(voice|voice-en|sfx)\\/index\\.json$/.test(url.pathname)) {{
    // fresh copy when online, cached copy when offline
    const key = req.mode === 'navigate' ? './index.html' : './' + url.pathname.split('/').slice(-2).join('/');
    // revalidate with the server every time (GitHub Pages lets browsers keep files for 10 minutes)
    e.respondWith(fetch(req, {{ cache: 'no-cache' }}).then((res) => {{
      if (res.ok) {{ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }}
      return res;
    }}).catch(() => caches.match(key)));
    return;
  }}
  if (/^https:\\/\\/(cdn\\.jsdelivr\\.net\\/npm\\/@mediapipe\\/tasks-vision@|storage\\.googleapis\\.com\\/mediapipe-models\\/)/.test(req.url)) {{
    e.respondWith(cacheFirst(req, ML));
    return;
  }}
  if (url.origin === location.origin && /\\/(voice|voice-en|sfx)\\/[^/]+\\.mp3$/.test(url.pathname)) {{
    e.respondWith(cacheFirst(req, VOICE));
    return;
  }}
  if (url.origin === location.origin || /(^|\\.)fonts\\.(googleapis|gstatic)\\.com$/.test(url.hostname)) {{
    e.respondWith(cacheFirst(req));
  }}
}});
"""

DIST.mkdir(exist_ok=True)
(DIST / "icons").mkdir(exist_ok=True)
(DIST / "index.html").write_text(index, encoding="utf-8")
(DIST / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
(DIST / "sw.js").write_text(sw, encoding="utf-8")
(ROOT / "artifact.html").write_text(artifact, encoding="utf-8")
print("built", version, "index.html", len(index) // 1024, "KB")
