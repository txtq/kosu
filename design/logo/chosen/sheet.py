import re
from pathlib import Path
from playwright.sync_api import sync_playwright
H=Path(__file__).parent; r=lambda f:(H/f).read_text()
w=r('wordmark.svg').replace('<svg ','<svg class="w" ',1); b=r('bird.svg'); s=r('bird-small.svg'); i=r('icon.svg'); y=r('icon-yellow.svg')
html=f'''<style>body{{margin:0;background:#fff;font:600 15px Helvetica;color:#14181b}}svg{{display:block}}.a{{padding:90px;display:flex;gap:44px;align-items:center}}.a>div{{width:230px}}.w{{height:190px;width:auto}}.r{{display:flex;gap:56px;align-items:center;padding:0 90px 80px}}.i{{width:150px;border-radius:34px;overflow:hidden;box-shadow:0 0 0 1px #dde1e4}}.t{{background:#dfe4e8;border-radius:10px 10px 0 0;padding:8px 8px 0}}.t div{{display:flex;gap:9px;align-items:center;background:#fff;border-radius:8px 8px 0 0;padding:9px 60px 9px 12px}}.t i{{width:16px}}.d{{background:#14181b;padding:26px 34px;border-radius:12px;display:flex;gap:16px;align-items:center}}.d .w{{height:62px;fill:#fff}}.d .w path{{fill:#fff}}.d>div{{width:66px}}.n{{display:flex;gap:8px;align-items:center}}.n>div{{width:26px}}.n .w{{height:24px}}</style>
<div class="a"><div>{b}</div>{w}</div><div class="r"><div class="i">{i}</div><div class="i">{y}</div><div class="d"><div>{b}</div>{w}</div><div class="n"><div>{b}</div>{w}</div><div class="t"><div><i>{s}</i>kosu.</div></div></div>'''
with sync_playwright() as p:
    c=p.chromium.launch(); g=c.new_page(viewport={'width':1300,'height':400},device_scale_factor=1.5); g.set_content(html); g.screenshot(path=str(H/'sheet.png'),full_page=True)
    for f,n in((i,180),(i,512)):
        q=c.new_page(viewport={'width':n,'height':n}); q.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{n}px}}</style>'+f); q.screenshot(path=str(H/f'icon-{n}.png'))
    c.close()
