#!/usr/bin/env python3
"""preview.png for the owner (1200 px wide) and grey.png, every kind in one grey at map size, from set.json."""
import json, os, base64
from pathlib import Path
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH', '$WORK/browsers')
from playwright.sync_api import sync_playwright
H = Path(__file__).parent; S = json.loads((H / 'set.json').read_text()); font = base64.b64encode((H / '../../signs/fonts/overpass.woff2').read_bytes()).decode()
def disc(k, px, c=None, o=None):
    v = S[k]; c, o = c or v['color'], o or v['on']
    return f'<svg width="{px}" height="{px}" viewBox="0 0 37.5 37.5"><circle cx="18.75" cy="18.75" r="18.75" fill="{c}"/><g transform="translate(6.75 6.75)" fill="{o}">' + v['svg'].replace('"F"', f'"{o}"').replace('"K"', f'"{c}"') + '</g></svg>'
css = '<style>@font-face{font-family:Overpass;src:url(data:font/woff2;base64,' + font + ');font-weight:100 900}*{box-sizing:border-box}body{margin:0;padding:48px 40px;background:#fff;color:#14181b;font:700 17px/21px Overpass}.r{display:flex;flex-wrap:wrap}.r div{display:grid;justify-items:center;align-content:start;gap:12px;text-align:center}.t div{width:14.2857%}.k{margin-top:44px;padding-top:44px;border-top:4px solid #14181b;row-gap:36px}.k div{width:12.5%}span{max-width:124px}.t span{max-width:150px}</style>'
types = [k for k in S if k.startswith('type-')]; order = ['type-coffee', 'type-tea', 'type-sweet', 'type-old', 'type-world', 'type-todo', 'type-cause']; assert set(types) == set(order)
cell = lambda k: f'<div>{disc(k, 96)}<span>{S[k]["label"].replace("&", "&amp;")}</span></div>'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 400})
    pg.set_content(css + '<div class="r t">' + ''.join(map(cell, order)) + '</div><div class="r k">' + ''.join(cell(k) for k in S if k not in types) + '</div>')
    pg.evaluate('document.fonts.ready'); print(pg.evaluate("document.fonts.check('700 17px Overpass')")); pg.screenshot(path=str(H / 'preview.png'), full_page=True)
    pg.close(); pg = b.new_page(viewport={'width': 330, 'height': 100}, device_scale_factor=6)
    pg.set_content('<body style="margin:0;padding:8px;display:flex;flex-wrap:wrap;gap:8px;background:#fff">' + ''.join(disc(k, 26, '#6f7478', '#fff') for k in S if k not in types or k == 'type-world')); pg.screenshot(path=str(H / 'grey.png'), full_page=True); b.close()
