#!/usr/bin/env python3
"""Look at a prototype. Needs the preview server on http://localhost:8771 (serves design/).

  shot.py <slug> <out.png> [--phone|--tablet] [--hash cafe-id] [--js "code"] [--wait 2500] [--full] [--reduced]
  shot.py <slug> check          errors, failed requests, sideways scroll, tiny text and small tap targets at four sizes
"""
import argparse, json
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument('slug'); a.add_argument('out'); a.add_argument('--phone', action='store_true'); a.add_argument('--tablet', action='store_true')
a.add_argument('--hash', default=''); a.add_argument('--js', action='append', default=[]); a.add_argument('--wait', type=int, default=2500); a.add_argument('--full', action='store_true'); a.add_argument('--reduced', action='store_true'); a.add_argument('--safari', action='store_true')
o = a.parse_args(); URL = f'http://localhost:8771/{o.slug}/'
PROBE = """()=>{const vis=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>.05&&r.top<innerHeight&&r.bottom>0};
const own=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());const name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.classList[0]?'.'+e.classList[0]:''))+' "'+(e.textContent||e.ariaLabel||'').trim().slice(0,24)+'"';
const all=[...document.querySelectorAll('body *')].filter(vis);return{overflow:document.documentElement.scrollWidth-innerWidth,small_text:[...new Set(all.filter(e=>own(e)&&parseFloat(getComputedStyle(e).fontSize)<12.5&&!e.closest('.maplibregl-ctrl')).map(e=>getComputedStyle(e).fontSize+' '+name(e)))].slice(0,8),
small_targets:innerWidth<800?[...new Set(all.filter(e=>e.matches('button,a,input,select,[role=button]')&&!e.closest('.maplibregl-ctrl-attrib')).filter(e=>{const r=e.getBoundingClientRect();return r.height<40||r.width<32}).map(e=>{const r=e.getBoundingClientRect();return Math.round(r.width)+'x'+Math.round(r.height)+' '+name(e)}))].slice(0,10):[]}}"""
def page(b, w, h, touch=False):
    pg = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=1 if w > 900 else 2, reduced_motion='reduce' if o.reduced else 'no-preference').new_page(); pg.log = []
    pg.on('pageerror', lambda e: pg.log.append('ERROR ' + str(e)[:300])); pg.on('console', lambda m: pg.log.append('console ' + m.text[:200]) if m.type == 'error' else None)
    pg.on('response', lambda r: pg.log.append(f'{r.status} {r.url[:110]}') if r.status >= 400 else None); return pg
with sync_playwright() as p:
    b = p.webkit.launch() if o.safari else p.chromium.launch()
    if o.out == 'check':
        for n, w, h, t in (('small phone', 360, 640, True), ('phone', 390, 844, True), ('tablet', 820, 1100, True), ('desktop', 1360, 860, False)):
            pg = page(b, w, h, t); pg.goto(URL); pg.wait_for_timeout(2500); home = pg.evaluate(PROBE); pg.goto(URL + '#caffe-reggio'); pg.reload(); pg.wait_for_timeout(2000); det = pg.evaluate(PROBE)
            print(n, json.dumps({'home': home, 'detail': det, 'log': list(dict.fromkeys(pg.log))[:6]}, ensure_ascii=False))
    else:
        pg = page(b, *((390, 844, True) if o.phone else (820, 1100, True) if o.tablet else (1360, 860, False))); pg.goto(URL + ('#' + o.hash if o.hash else '')); pg.wait_for_timeout(o.wait)
        for s in o.js: print('js ->', json.dumps(pg.evaluate(s), ensure_ascii=False, default=str)[:600]); pg.wait_for_timeout(1400)
        pg.screenshot(path=o.out, full_page=o.full); print(o.out, pg.log[:6] or 'no errors')
