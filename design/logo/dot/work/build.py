"""Writes wordmark.svg, mark.svg, motion.svg from gen.py, then sheet.html and sheet.png."""
from gen import *
import os,re
from playwright.sync_api import sync_playwright
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','$WORK/browsers')
INK='#14181b'; D='../'
p=P; out,W,(cx,cy)=word(p); A=p['A']; HT=A+p['os']
d=''.join(path(s,dx,A) for s,dx in out)
wm=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 0 {f(W+32)} {HT}" fill="{INK}" role="img" overflow="visible"><title>kosu.</title><path d="{d}"/></svg>\n'
open(D+'wordmark.svg','w').write(wm)
M={**P,**dict(S=190,A=704,X=500,R=164,ring=66,mdy=5,mcx=588,ms=.987,at=(125,843.75),top=300,aw=215,foot=540,lw=226)}
mk=mark(M).replace(' style=""',' role="img"').replace('<rect','<title>kosu.</title><rect',1).replace(' rx="0"','')
open(D+'mark.svg','w').write(mk+'\n')
def motion(uid='k'):
    u,_,_=U(p,'round',False); ux=out[3][1]; Y=cy+A; q=p['R']+p['ring']
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="-16 0 {f(W+32)} {HT}" fill="{INK}" role="img" overflow="visible"><title>kosu.</title>
<style>.{uid}-grow{{transform-origin:{f(cx)}px {f(Y+p['R'])}px;animation:{uid}-grow 680ms both}}@keyframes {uid}-grow{{0%,15%{{transform:scale(.3);animation-timing-function:cubic-bezier(.3,0,.2,1)}}62%{{transform:scale(1.12);animation-timing-function:cubic-bezier(.4,0,.3,1)}}100%{{transform:none}}}}@media(prefers-reduced-motion:reduce){{.{uid}-grow{{animation:none}}}}</style>
<mask id="{uid}-ring" maskUnits="userSpaceOnUse" x="0" y="0" width="{f(W)}" height="{HT}"><path fill="#fff" d="M0 0H{f(W)}V{HT}H0Z"/><circle class="{uid}-grow" cx="{f(cx)}" cy="{f(Y)}" r="{q}" fill="#000"/></mask>
<path d="{''.join(path(s,dx,A) for s,dx in out[:3])}"/><path mask="url(#{uid}-ring)" d="{path(u,ux,A)}"/><circle class="{uid}-grow" cx="{f(cx)}" cy="{f(Y)}" r="{p['R']}"/></svg>'''
open(D+'motion.svg','w').write(motion()+'\n')
times=[0,150,230,310,420,520,680]
strip=''.join(f'<div class=f data-t="{t}">{motion("m%d"%i)}<span>{t} ms</span></div>' for i,t in enumerate(times))
size=lambda h,c='':wm.replace('<svg ',f'<svg class="{c}" height="{h}" ',1)
icon=lambda n:mk.replace('<svg ',f'<svg width="{n}" height="{n}" ',1)
H=f'''<!doctype html><meta charset=utf-8><title>kosu.</title><script src="../../../site/types.js"></script><style>@font-face{{font-family:O;src:url(../../../signs/fonts/overpass.woff2);font-weight:100 900}}
body{{margin:0;background:#fff;color:{INK};font:400 15px/1.3 O}}svg{{display:block}}span{{color:#5a6670}}.in svg{{fill:currentColor}}
.big{{display:grid;place-items:center;padding:92px 0 84px}}.fam{{display:grid;grid-template-columns:repeat(9,1fr)}}.fam>div{{height:150px;display:grid;place-items:center}}
.two{{display:grid;grid-template-columns:1fr 1fr;height:250px}}.two>div{{display:grid;place-items:center}}.fam7{{display:grid;grid-template-columns:repeat(7,1fr)}}.fam7>div{{height:140px;display:grid;place-items:center}}
.row{{display:flex;align-items:flex-end;gap:44px;padding:56px 60px 0}}.c{{display:grid;gap:12px;justify-items:start}}.strip{{display:grid;grid-template-columns:repeat(7,1fr);gap:40px;padding:52px 60px 56px}}.f{{display:grid;gap:14px}}.f svg{{width:100%}}
.home svg{{border-radius:40px}}</style>
<div class=big>{size(480)}</div>
<div class="two in"><div style="border-top:1px solid #dde3e7">{size(120)}</div><div style="background:{INK};color:#fff">{size(120)}</div></div>
<div class="fam7 in" id=fam></div>
<div class=row><div class="c home">{icon(180)}<span>180</span></div><div class=c>{icon(32)}<span>32</span></div><div class=c>{icon(16)}<span>16</span></div>
<div class=c>{size(48)}<span>48</span></div><div class=c>{size(22)}<span>22</span></div><div class=c>{size(16)}<span>16</span></div><div class=c style="margin-left:auto"><img src="toprow.png" width=680 style="border:1px solid #dde3e7"><span>22 px in the site's top row</span></div></div>
<div class=strip>{strip}</div>
<script>fam.innerHTML=Site.TYPES.map(t=>`<div style="background:${{t.color}};color:${{t.on}}">{size(54).strip()}</div>`).join('');
document.querySelectorAll('.f').forEach(e=>e.getAnimations({{subtree:true}}).forEach(a=>{{a.pause();a.currentTime=+e.dataset.t}}))</script>'''
open('sheet.html','w').write(H)
with sync_playwright() as pw:
    b=pw.chromium.launch(); g=b.new_context(viewport={'width':1360,'height':860},device_scale_factor=2).new_page()
    g.goto('http://localhost:8771/site/'); g.wait_for_timeout(2500)
    g.evaluate("s=>{const t=document.querySelector('.topline'),a=document.createElement('a');a.innerHTML=s;a.style.cssText='flex:none;align-self:center;margin-right:12px';t.prepend(a)}",size(22))
    g.wait_for_timeout(300); g.screenshot(path='toprow.png',clip=dict(x=0,y=0,width=680,height=200))
    g=b.new_context(viewport={'width':1600,'height':900},device_scale_factor=2).new_page(); g.on('pageerror',lambda e:print(e))
    g.goto('http://localhost:8771/logo/dot/work/sheet.html'); g.wait_for_timeout(900); g.screenshot(path=D+'sheet.png',full_page=True)
    g=b.new_context(viewport={'width':1600,'height':900}).new_page(); g.goto('http://localhost:8771/logo/dot/work/sheet.html'); g.wait_for_timeout(900); g.screenshot(path='sheet1x.png',full_page=True); g.set_content('<!doctype html><body style="margin:10px;display:flex;gap:16px;align-items:start">'+''.join(mark({**M,'at':(125,y)},px=n) for y in (812.5,843.75,875) for n in (180,32,16))+size(48)+size(22)+size(16)); g.screenshot(path='small.png',clip=dict(x=0,y=0,width=1130,height=200)); b.close()
print(W,HT,len(wm),len(mk))
