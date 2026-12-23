#!/usr/bin/env python3
"""Dev-only: bundle src/ (optionally only some games) into a preview folder with the smoke-test script."""
import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]); src = ROOT / 'src'
upto = int(sys.argv[2]) if len(sys.argv) > 2 else 99
css = (src / 'style.css').read_text(); body = (src / 'body.html').read_text()
games = [p for p in sorted((src / 'games').glob('*.js')) if int(p.name[:2]) <= upto]
js = '\n'.join(p.read_text() for p in [src / 'core.js', src / 'en.js', src / 'abc.js', src / 'squish.js', src / 'motion.js', src / 'doll.js', src / 'dollwear.js', src / 'girls.js', *games, src / 'app.js'])
(out / 'index.html').write_text(
    '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>preview</title>'
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;700;800&display=swap">'
    f'<style>{css}</style></head><body>{body}<script src="monkey.js"></script><script>{js}</script></body></html>')
print(len(games), 'games')
