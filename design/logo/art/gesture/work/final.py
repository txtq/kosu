"""Writes the four marks and the deliverable sheet."""
import re
from math import *
from fit import *
from playwright.sync_api import sync_playwright
OUT='design/logo/art/gesture/'
K,R,Y,B,P,W='#14181b','#e4231b','#ffc20e','#1f4fd8','#f364a2','#ffffff'
def gau(t,m,s):return exp(-((t-m)/s)**2)
def bez(*p):
    S=[p[i:i+4] for i in range(0,len(p)-1,3)]
    def f(t):
        k=min(int(t*len(S)),len(S)-1);return ev(S[k],t*len(S)-k)
    return f
# 1 LOOP
# body is a true circle (109.5 121.5, r 72.5); the drop has a true round base (r 31)
def on(a):return F((109.5+72.5*cos(radians(a)),121.5+72.5*sin(radians(a))))
loop=(f'M4 45C44 33 84 31 114 41L187 10L197 34L{on(-59)}A72.5 72.5 0 1 1 {on(224)}C42 69 27 71.5 12 75Z'
      'M96 81C78 91 68 103 68 118A31 31 0 0 0 130 118C130 102 118 90 96 81Z')
# 2 ARRIVE
cx,cy,r,h,hx,hy=129,123,65,42,132,126
p=lambda a:(cx+r*cos(radians(a)),cy+r*sin(radians(a)))
q1,q2=p(-4),p(226);T=(sin(radians(-4)),-cos(radians(-4)))
arrive=f'M4 184C16 -20 {F((q1[0]+T[0]*90,q1[1]+T[1]*90))} {F(q1)}A{r} {r} 0 1 1 {F(q2)}C56 44 38 104 38 192Z'
hole=lambda x,y,h:f'M{x-h} {y}a{h} {h} 0 1 0 {2*h} 0a{h} {h} 0 1 0 {-2*h} 0Z'
# 3 SLIP: ring of outer radius 66 and hole 22, cut level, halves pushed one stroke apart
u=22
cup=f'M{100-4*u} 100A{3*u} {3*u} 0 0 0 {100+2*u} 100H100A{u} {u} 0 0 1 {100-2*u} 100Z'
tun=f'M{100-2*u} 100A{3*u} {3*u} 0 0 1 {100+4*u} 100H{100+2*u}A{u} {u} 0 0 0 100 100Z'
# 4 ROLL: a ring drawn with a flat marker (two circles 2v apart), one slot cut the way the pen lies, the stop rolling out
def roll(rr,v,s,dx,rd,rot):
    c,z=cos(radians(rot)),sin(radians(rot));g=lambda x,y:'%.2f %.2f'%(100+x*c-y*z,100+x*z+y*c)
    H=sqrt(rr*rr-v*v);e=sqrt(rr*rr-s*s);A=lambda f,x,y:f'A{rr} {rr} 0 0 {f} {g(x,y)}'
    d=(f'M{g(v+e,-s)}{A(0,v,-rr)}L{g(-v,-rr)}{A(0,-v,rr)}L{g(v,rr)}{A(0,v+e,s)}L{g(-v+e,s)}{A(1,0,H)}{A(1,0,-H)}{A(1,-v+e,-s)}Z')
    x,y=map(float,g(dx,0).split());return d,hole(x,y,rd)
ring,stop=roll(63,27,24,75,17.5,-45)
# parts: (path, role) ; role a = body, b = second colour (None -> knocked out)
M=[('loop','Loop',[(loop,0)],(B,),(W,),B),
   ('arrive','Arrive',[(arrive,0),(hole(hx,hy,h),1)],(K,Y),(K,W),Y),
   ('slip','Slip',[(cup,0),(tun,1)],(K,R),(K,W),R),
   ('roll','Roll',[(ring,0),(stop,1)],(P,K),(K,W),P)]
def body(m,cols):
    return''.join(f'<path fill="{cols[r]}"{" fill-rule=%sevenodd%s"%(chr(34),chr(34)) if m[0]=="none" else ""} d="{d}"/>' for d,r in m[2])
def ink(m,c):
    if m[0]=='arrive':return f'<path fill="{c}" fill-rule="evenodd" d="{arrive}{hole(hx,hy,h)}"/>'
    return body(m,(c,c))
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch();pg=b.new_page(viewport={'width':1800,'height':1000},device_scale_factor=1.5)
        VB={}
        for m in M:
            pg.set_content(f'<svg viewBox="0 0 200 200" width="200" height="200"><g id="g">{body(m,(K,K))}</g></svg>')
            x,y,w,hh=pg.evaluate('(()=>{const b=document.getElementById("g").getBBox();return[b.x,b.y,b.width,b.height]})()')
            s=max(w,hh)*1.04;VB[m[0]]='%.1f %.1f %.1f %.1f'%(x+w/2-s/2,y+hh/2-s/2,s,s)
            open(OUT+m[0]+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB[m[0]]}" role="img" aria-label="kosu">{body(m,m[3])}</svg>\n')
            print(m[0],VB[m[0]],len(re.findall('[MLHVCAa]',''.join(d for d,_ in m[2]))),'segments')
        S=lambda m,s,inner,st='':f'<svg viewBox="{VB[m[0]]}" width="{s}" height="{s}" style="{st}">{inner}</svg>'
        wm=open('design/logo/final/wordmark.svg').read()
        rows=''
        for m in M:
            rows+=f'''<section><div class=c>{S(m,300,body(m,m[3]))}</div><div class=c style="background:{m[5]}">{S(m,240,body(m,m[4]))}</div><div class=c>{S(m,200,ink(m,K))}</div>
<div class="c lock">{S(m,120,body(m,m[3]))}{wm.replace('<svg ','<svg height="104" ')}</div>
<div class="c sm">{S(m,64,body(m,m[3]))}{S(m,32,body(m,m[3]))}{S(m,16,body(m,m[3]))}<i>{S(m,32,body(m,m[4]))}</i><i>{S(m,16,body(m,m[4]))}</i></div></section>'''.replace('<i>',f'<i style="background:{m[5]}">')
        pg.set_content(f'''<style>body{{margin:40px 40px;background:#fff}}section{{display:grid;grid-template-columns:340px 340px 260px 500px 200px;gap:20px;height:360px;margin-bottom:28px}}.c{{display:flex;align-items:center;justify-content:center}}.lock{{gap:20px}}.sm{{flex-wrap:wrap;gap:22px;align-content:center;justify-content:flex-start}}i{{display:flex;padding:8px;border-radius:9px}}</style>{rows}''')
        pg.screenshot(path=OUT+'sheet.png',full_page=True)
        # small sizes, true pixels then magnified
        b.close()
