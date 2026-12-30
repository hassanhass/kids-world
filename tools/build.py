#!/usr/bin/env python3
"""Bundles src/ into:
  docs/            – installable web app (index.html + manifest + offline service worker + icons)
  artifact.html    – the same app as a single page body for the Claude artifact preview
With KW_OUT=<folder> the page goes there instead and docs/ stays as it is (to try something out).
"""
import hashlib
import json
import os
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DIST = ROOT / "docs"
OUT = pathlib.Path(os.environ.get("KW_OUT") or DIST)

NAME = "عالم الصغار"
FONTS = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap">'
)

css = (SRC / "style.css").read_text(encoding="utf-8")
body = (SRC / "body.html").read_text(encoding="utf-8")
BEFORE = ["core", "en", "abc", "keep", "learn", "who", "mic", "squish", "motion", "doll", "dollwear", "girls", "kit", "story"]  # what the games use
AFTER = ["album", "trip", "parents", "app"]  # what uses the games
js_parts = [SRC / f"{n}.js" for n in BEFORE] + sorted((SRC / "games").glob("*.js")) + [SRC / f"{n}.js" for n in AFTER]
js = "\n".join(p.read_text(encoding="utf-8") for p in js_parts if p.exists())
assert "</script" not in js.lower(), "script text must not contain a closing script tag"

START = "<script>if (location.protocol === 'https:' && window.top === window.self) App.install();</script>"

index = f"""<!doctype html>
<html lang="ar" dir="rtl" data-version="__VERSION__">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<title>{NAME}</title>
<meta name="description" content="ألعاب تعليمية ممتعة للأطفال الصغار بالعربية والإنجليزية: الألوان، الأرقام، الحروف، الحيوانات، التنظيف، صنع الكيك، الألغاز، الموسيقى، ألعاب بنات، وألعاب بالكاميرا.">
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
{START}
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

DIST.mkdir(exist_ok=True)
(DIST / "icons").mkdir(exist_ok=True)
# Every file the app needs to open. The version is taken from all of them, so nothing changes without a new version
# (the lists of the clips are part of it: run this after tools/voice.py and tools/sfx.py).
sw = (SRC / "sw.js").read_text(encoding="utf-8")
files = {"index.html": index.encode("utf-8"), "manifest.webmanifest": json.dumps(manifest, ensure_ascii=False, indent=2).encode("utf-8")}
for f in ["voice/index.json", "voice-en/index.json", "sfx/index.json", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"]:
    files[f] = (DIST / f).read_bytes()
version = hashlib.sha1(b"\0".join([sw.encode("utf-8"), *files.values()])).hexdigest()[:10]
files["index.html"] = files["index.html"].replace(b"__VERSION__", version.encode())
for name in ("index.html", "manifest.webmanifest"):
    (OUT / name).write_bytes(files[name])
sums = {f"./{name}": hashlib.sha1(data).hexdigest() for name, data in files.items()}
(OUT / "sw.js").write_text(sw.replace("__VERSION__", version).replace("__FILES__", json.dumps(sums, indent=2)), encoding="utf-8")
if OUT == DIST:
    (ROOT / "artifact.html").write_text(artifact, encoding="utf-8")
print("built", version, "index.html", len(index) // 1024, "KB")
