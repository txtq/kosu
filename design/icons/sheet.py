#!/usr/bin/env python3
"""Pictures of a symbol set.   sheet.py <set.json> <out folder> [seed]
set.json: {"<kind id>": {"label": "...", "color": "#hex", "on": "#hex", "svg": "<inner markup on a 24 x 24 field>"}}
  in the markup "F" is the drawing colour and "K" the colour of the disc behind it; fill is F unless you say otherwise, no stroke unless you add one
Writes labelled.png (names, 22 to 160 px, plus on a map-like ground), blind.png (numbers only, shuffled by seed) and key-<seed>.json (number to kind)."""
import sys, json, random, os
from pathlib import Path
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '$WORK/browsers')
from playwright.sync_api import sync_playwright
S = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True); seed = int(sys.argv[3]) if len(sys.argv) > 3 else 1
def disc(k, px):
    v = S[k]; return (f'<svg width="{px}" height="{px}" viewBox="0 0 37.5 37.5"><circle cx="18.75" cy="18.75" r="18.75" fill="{v["color"]}"/><g transform="translate(6.75 6.75)" fill="{v["on"]}">'
                      + v['svg'].replace('"F"', f'"{v["on"]}"').replace('"K"', f'"{v["color"]}"') + '</g></svg>')
def bare(k, px): v = S[k]; return f'<svg width="{px}" height="{px}" viewBox="0 0 24 24" fill="#14181b">' + v['svg'].replace('"F"', '"#14181b"').replace('"K"', '"#fff"') + '</svg>'
css = '<style>body{margin:24px;font:600 14px Overpass,Helvetica,Arial;color:#14181b;background:#fff}.g{display:grid;grid-template-columns:repeat(4,1fr);gap:26px 14px}.c>div{display:flex;align-items:center;gap:10px}.c p{margin:0 0 8px}.m{background:#dbe7ef;padding:4px}</style>'
def page(keys, name): return css + '<div class="g">' + ''.join(f'<div class="c"><p>{name(i, k)}</p><div>{disc(k, 112)}{disc(k, 48)}<span class="m">{disc(k, 26)}</span>{bare(k, 34)}</div></div>' for i, k in enumerate(keys)) + '</div>'
mix = list(S); random.Random(seed).shuffle(mix); (out / f'key-{seed}.json').write_text(json.dumps({i + 1: k for i, k in enumerate(mix)}))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1240, 'height': 700}, device_scale_factor=1.5)
    for f, html in (('labelled.png', page(list(S), lambda i, k: S[k]['label'])), ('blind.png', page(mix, lambda i, k: str(i + 1)))):
        pg.set_content(html); pg.screenshot(path=str(out / f), full_page=True)
    b.close()
print(len(S), 'symbols ->', out)
