"""Subway and coffee symbols for kosu.   make.py -> *.svg and sheet.png"""
import os,re
from pathlib import Path
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','$WORK/browsers')
from playwright.sync_api import sync_playwright
H=Path(__file__).parent; INK='#14181b'; W='#fff'; R='#dc1f1a'; Y='#ffc20a'; B='#1d4fd7'
tile=lambda inner,bg=INK:f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="{bg}"/>{inner}</svg>'
line=lambda d,c,w,**k:f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="{k.get("cap","butt")}"/>'
L={}
# 1 the train: the front of a subway car that is also a cup to go. The lid is the roof, the dot is the train's light sign and the full stop of the name
def train(dot=Y,lamp=Y,small=False):
    body='<path fill="#fff" d="M106 172h300l-24 252a26 26 0 0 1-26 24H156a26 26 0 0 1-26-24z"/>'
    lid='<path fill="#fff" d="M146 62h220a20 20 0 0 1 20 20v18h20a20 20 0 0 1 20 20v34H86v-34a20 20 0 0 1 20-20h20V82a20 20 0 0 1 20-20z"/>'
    g=16 if not small else 22
    door=f'<path fill="{INK}" d="M{196-g/2} 172h{g}v276h-{g}zM{316-g/2} 172h{g}v276h-{g}z"/><rect x="222" y="206" width="68" height="104" rx="6" fill="{INK}"/>'
    win=f'<path fill="{INK}" d="M137 206h45v104h-35zM330 206h45l-10 104h-35z"/>'
    lamps=f'<circle cx="157" cy="376" r="{17 if not small else 0}" fill="{INK}"/><circle cx="355" cy="376" r="{17 if not small else 0}" fill="{INK}"/>'
    if small: return tile(lid+body+f'<path fill="{INK}" d="M136 212h240l-11 96H147z"/><path fill="#fff" d="M192 200h24v120h-24zM296 200h24v120h-24z"/><circle cx="256" cy="380" r="34" fill="{Y}"/>')
    return tile(lid+body+door+win+lamps+f'<circle cx="256" cy="374" r="27" fill="{dot}"/>')
L['train']=train()
# 2 the map: three lines running side by side round the bottom of the cup, with a station on the last one
def u(r,c,w): return line(f'M{226-r} 122V{262}A{r} {r} 0 0 0 {226+r} 262V122',c,w)
L['map']=tile(line('M368 164h20a44 44 0 0 1 44 44v14a44 44 0 0 1 -44 44h-28',R,38)+u(142,R,46)+u(91,Y,44)+u(42,B,42)+f'<circle cx="226" cy="404" r="37" fill="{INK}"/><circle cx="226" cy="404" r="33" fill="#fff"/><circle cx="226" cy="404" r="15" fill="{INK}"/>')
# 3 the line: a route leaves the cup the way steam does and ends at a station
L['line']=tile('<path fill="#fff" d="M92 262h262v84a94 94 0 0 1-94 94h-74a94 94 0 0 1-94-94z"/>'+line('M336 292h40a44 44 0 0 1 0 88h-62',W,34)+line('M196 264v-52l74-74v-44',Y,42)+f'<circle cx="270" cy="92" r="42" fill="#fff"/><circle cx="270" cy="92" r="20" fill="{INK}"/>')
SMALL={'train':train(small=True)}
for k,v in L.items(): (H/f'{k}.svg').write_text(v)
for k,v in SMALL.items(): (H/f'{k}-small.svg').write_text(v)
word=re.sub(r'<svg ','<svg class="w" ',(H/'../final/wordmark.svg').read_text(),count=1)
TAB=lambda v:f'<div class="tab"><i>{v}</i>kosu.</div>'
html='<style>@font-face{font-family:O;src:local("Overpass")}body{margin:0;padding:30px 70px;background:#fff;color:#14181b;font:600 22px O,Helvetica}.r{display:grid;grid-template-columns:50px 300px 1fr 230px;align-items:center;gap:40px;padding:56px 0;border-bottom:1px solid #dde1e4}.r:last-child{border:0}.w{height:104px;width:auto}svg{display:block}.l{display:flex;gap:26px;align-items:center}.l>div{width:108px;margin-top:-26px}.tab{display:flex;gap:10px;align-items:center;font-size:15px;background:#fff;border-radius:8px 8px 0 0;padding:10px 14px;width:150px}.t{background:#dfe4e8;border-radius:10px 10px 0 0;padding:8px 8px 0;width:200px}.tab i{width:18px}.k{width:64px;margin:0 0 26px}</style>'+''.join(
  f'<div class="r"><b>{i+1}</b><div>{v}</div><div class="l"><div>{v}</div>{word}</div><div><div class="k">{v}</div><div class="t">{TAB(SMALL.get(k,v))}</div></div></div>' for i,(k,v) in enumerate(L.items()))
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1400,'height':600},device_scale_factor=1.5); g.set_content(html); g.screenshot(path=str(H/'sheet.png'),full_page=True); b.close()
