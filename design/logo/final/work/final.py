"""Writes the three wordmarks, marks and motions."""
from pick import *
import json
D='../'; ID={1:'dot',2:'hand',3:'build'}; W=words(); M=marks()
for i,e in((1,4),(2,4),(3,.6)):  # a hair of room so no curve is clipped by the frame
    x,y,a,b=W[i]['box']; W[i]['box']=(x-e,y-e,a+2*e,b+2*e)
def head(i,extra=''):
    x,y,w,h=W[i]['box']; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{F(x)} {F(y)} {F(w)} {F(h)}" fill="{INK}" role="img" aria-label="kosu."{extra}>'
SVG={}
for i in W:
    SVG[i]=head(i)+f'<path d="{W[i]["d"]}"/><path class="period" d="{W[i]["dot"]}"/></svg>'
    open(D+ID[i]+'-wordmark.svg','w').write(SVG[i]+'\n'); open(D+ID[i]+'-mark.svg','w').write(M[i].replace('<svg ','<svg role="img" aria-label="kosu." ',1)+'\n')
# ---- motion
css={}; body={}
# 1: seven dots, as on the map; six go out one by one and the seventh grows
cx,cy=W[1]['dotc']; R=W[1]['R']; r=20; d=74
six=''.join(f'<circle class="o" style="--i:{n}" cx="{F(cx+d*math.cos(math.radians(a)))}" cy="{F(cy+d*math.sin(math.radians(a)))}" r="{r}"/>' for n,a in enumerate([-30,150,30,-90,210,90]))
body[1]=f'<path d="{W[1]["d"]}"/>{six}<path class="period" d="{W[1]["dot"]}"/>'
css[1]=f'''.o{{transform-box:fill-box;transform-origin:center;transform:scale(0)}}
.go .o{{animation:out .1s calc(.1s + var(--i)*.05s) cubic-bezier(.55,0,1,.45) both}}
.go .period{{transform-box:fill-box;transform-origin:center;animation:grow .74s both}}
@keyframes out{{from{{transform:scale(1)}}to{{transform:scale(0)}}}}
@keyframes grow{{0%,44%{{transform:scale({r/R:.3f});animation-timing-function:cubic-bezier(.3,0,.2,1)}}76%{{transform:scale(1.1);animation-timing-function:cubic-bezier(.4,0,.4,1)}}100%{{transform:none}}}}'''
# 2: pressed down and drawn along the brush
body[2]=f'<path d="{W[2]["d"]}"/><path class="period" d="{W[2]["dot"]}"/>'
css[2]='''.period{transform-box:fill-box;transform-origin:center}
.go .period{animation:dab .52s both}
@keyframes dab{0%{transform:translate(58%,-34%) rotate(-29deg) scale(.34,.3) rotate(29deg);animation-timing-function:cubic-bezier(.3,0,.3,1)}
48%{transform:translate(9%,-5%) rotate(-29deg) scale(1.2,.86) rotate(29deg);animation-timing-function:cubic-bezier(.3,0,.3,1)}
76%{transform:rotate(-29deg) scale(.96,1.04) rotate(29deg)}100%{transform:none}}'''
# 3: rolls out of the o; whatever it crosses gives way by one street
w=W[3]; ox,oy=w['o']; cx,cy=w['dotc']; pr=w['pr']; g=w['p']['g']; N=16
ease=lambda t:t*t*(3-2*t)
def pos(t):
    u=ease(t); lift=-30*math.sin(math.pi*u)*(1-u*.3)
    return (ox-cx)*(1-u),(oy-cy)*(1-u)+lift
kf=''.join(f'{F(100*n/N)}%{{transform:translate({F(pos(n/N)[0])}px,{F(pos(n/N)[1])}px){" scale(1.05)" if n<1 else ""}}}' for n in range(N+1))
x,y,ww,h=w['box']
body[3]=f'<mask id="ring" maskUnits="userSpaceOnUse" x="{F(x)}" y="{F(y)}" width="{F(ww)}" height="{F(h)}"><path fill="#fff" d="M{F(x)} {F(y)}h{F(ww)}v{F(h)}H{F(x)}z"/><g class="roll"><circle class="ring" cx="{F(cx)}" cy="{F(cy)}" r="{F(pr+g-.3)}" fill="#000"/></g></mask><path mask="url(#ring)" d="{w["d"]}"/><path class="period roll" d="{w["dot"]}"/>'
css[3]=f'''.roll{{transform-box:fill-box;transform-origin:center}}
.go .roll{{animation:roll .72s linear both}}
.ring{{transform-box:fill-box;transform-origin:center}}
.go .ring{{animation:ring .16s .03s ease-out both}}
@keyframes ring{{from{{transform:scale({pr/(pr+g):.3f})}}}}
@keyframes roll{{{kf}}}'''
def page(i):
    return f'''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>kosu.</title>
<style>body{{margin:0;min-height:100vh;display:grid;place-items:center;background:#fff}}button{{border:0;background:none;padding:24px;cursor:pointer}}svg{{display:block;width:min(70vw,640px);height:auto;overflow:visible}}
{css[i]}
@media (prefers-reduced-motion:reduce){{svg *{{animation:none!important}}}}</style>
<button aria-label="kosu. Play again">{head(i,' class="go"')}{body[i]}</svg></button>
<script>const b=document.querySelector('button'),s=b.firstElementChild;b.onclick=()=>{{s.classList.remove('go');s.getBoundingClientRect();s.classList.add('go')}}</script></html>
'''
for i in W: open(D+ID[i]+'-motion.html','w').write(page(i))
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    from PIL import Image
    ts=[0,90,180,270,360,450,540,630,760]
    with sync_playwright() as p:
        b=p.chromium.launch(); S=Image.new('RGB',(9*200,3*130),'white')
        g=b.new_context(viewport=dict(width=700,height=400)).new_page()
        for i in W:
            g.goto(f'http://localhost:8771/logo/final/{ID[i]}-motion.html')
            for n,t in enumerate(ts):
                g.evaluate("t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",t); g.screenshot(path='f.png'); S.paste(Image.open('f.png').resize((200,114),1),(n*200,(i-1)*130))
        S.save('film.png')
        c=b.new_context(viewport=dict(width=700,height=400),reduced_motion='reduce').new_page()
        for i in W:
            c.goto(f'http://localhost:8771/logo/final/{ID[i]}-motion.html'); print(i,'reduced motion, running:',c.evaluate("document.getAnimations().length"),'bytes',len(SVG[i]),len(M[i]))
        b.close()
    cols=[('#ffffff',INK),(INK,'#fff')]+[tuple(x) for x in json.loads(open('types.json').read())]
    sz=lambda s,f,h:s.replace(INK,f).replace('<svg ',f'<svg height={h} ',1)
    h='<div style="display:grid;grid-template-columns:repeat(9,1fr)">'+''.join(f'<div style="background:{a};height:110px;display:grid;place-items:center">{sz(SVG[i],f,46)}</div>' for i in W for a,f in cols)+'</div><div class=r>'+''.join(sz(M[i],INK,n) for i in M for n in(180,48,32,16))+'</div>'
    shoot(h,'cols.png',1700,500)
