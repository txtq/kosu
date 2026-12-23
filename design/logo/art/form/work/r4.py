from lib import *
import re
from r1 import qr,qd
WM=re.sub(r'<svg[^>]*>|</svg>','',open('design/logo/final/wordmark.svg').read())
def wm(h,f=K): return f'<svg viewBox="-0.6 -36.6 428.2 139.2" fill="{f}" style="height:{h}px;width:{h*428.2/139.2}px">{WM}</svg>'
CO="#5a2a10"
def street(r,m,b,cd,ct): # r radius, m side margin, b under
    w=2*r+2*m;h=r+b
    return p(f"M0 {r}H{m}a{r} {r} 0 0 0 {2*r} 0H{w}V{r+h}H0Z",ct)+p(up(w/2,r,r),cd),f"0 0 {w} {r+h}"
def slide(c1,c2,s=33,R_=52,r=19): return p(uph(R_+s,52,R_,r),c1)+p(dn(R_,52,R_),c2),f"0 0 {2*R_+s} {2*R_}"
import math
def stair(cu,cl,run,rise,g=0,n=2):
    # n risers centred on disc r50, cut line steps; gap g
    R0=50; xs=[50+run*(i-(n-1)/2) for i in range(n)]; ys=[50+rise*(i-n/2) for i in range(n+1)]
    def edge(o): # o offset: + pushes up-right
        px=[x+o for x in xs]; py=[y-o for y in ys]
        L=50-math.sqrt(2500-(py[0]-50)**2); Rr=50+math.sqrt(2500-(py[-1]-50)**2)
        d=f"M{L:.3f} {py[0]:g}"
        for x,y in zip(px,py[1:]): d+=f"H{x:g}V{y:g}"
        return d+f"H{Rr:.3f}",L,py[0]
    e,L,y=edge(-g/2); lo=e+f"A50 50 0 0 1 {L:.3f} {y:g}Z"
    e,L,y=edge(g/2); hi=e+f"A50 50 0 0 0 {L:.3f} {y:g}Z"
    return (p(hi,cu) if cu else "")+p(lo,cl),"0 0 100 100"
def stain(ct,cr,R_=36,r=13.15,t=52): # tile side t, ring centred on its top right corner
    x=t;y=R_;H=R_+t
    return (p(f"M0 {y}H{n(x-R_)}A{R_} {R_} 0 0 0 {x} {y+R_}V{H}H0ZM{n(x-r)} {y}H{x}V{n(y+r)}A{r} {r} 0 0 1 {n(x-r)} {y}Z",ct)
      +p(f"M{n(x-R_)} {y}A{R_} {R_} 0 1 1 {x} {y+R_}V{n(y+r)}A{r} {r} 0 1 0 {n(x-r)} {y}Z",cr)),f"0 0 {x+R_} {H}"
def third(c1,c2,g=0,R_=42,nk=16):
    w=2*R_+nk
    return p(f"M0 0H{w}A{R_} {R_} 0 0 0 {R_+nk} {R_}H{R_}A{R_} {R_} 0 0 0 0 0Z",c1)+p(f"M{R_} {R_+g}H{R_+nk}A{R_} {R_} 0 0 0 {w} {2*R_+g}H0A{R_} {R_} 0 0 0 {R_} {R_+g}Z",c2),f"0 0 {w} {2*R_+g}"
V=[
("street",[street(40,6,8,K,Y),street(40,8,12,K,R),street(40,5,14,R,K),street(40,10,10,CO,Y),street(40,4,4,K,O),street(40,7,10,K,K)]),
("slide",[slide(K,O),slide(B,K),slide(R,K),slide(K,Y),slide(Y,K),slide(K,K)]),
("slide s",[slide(K,O,26),slide(K,O,40),slide(G,K),slide(K,R,33,52,24),slide("#ff7ab8",K),slide(B,CO)]),
("stair",[stair(Y,K,32,24),stair(P,K,32,24),stair(R,K,28,28),stair(B,K,24,24,0,3),stair(Y,K,32,24,7),stair(K,K,32,24,7)]),
("stair3",[stair(Y,CO,34,22),stair(None,K,32,24),stair(None,K,24,20,0,3),stair(Y,K,24,20,0,3),stair(O,K,30,30,8),stair(K,K,30,30,8)]),
("stain",[stain(O,K),stain(Y,K),stain(B,K),stain(R,CO,36,16,56),stain(K,K),stain(Y,K,36,18,48)]),
("third",[third(K,R),third(B,K),third(K,CO,5),third(Y,K,0,42,22),third(K,K),third(K,K,6)]),
]
def S(it,h):
    b,vb=it;w0,h0=map(float,vb.split()[2:]);return f'<svg viewBox="{vb}" style="height:{h}px;width:{h*w0/h0:.2f}px;overflow:visible">{b}</svg>'
if __name__=="__main__":
    h="<style>body{margin:20px;font:600 12px Helvetica;background:#fff}.r{display:grid;grid-template-columns:repeat(6,300px);margin-bottom:34px}.l{display:flex;align-items:flex-end;gap:14px}</style>"
    for nm,vs in V:
        h+=f"<div>{nm}</div><div class=r>"+"".join(f"<div class=l>{S(v,130)}<div>{S(v,40)} {wm(40)}<br><br>{S(v,16)}</div></div>" for v in vs)+"</div>"
    h=h.replace("grid-template-columns:repeat(6,300px)","grid-template-columns:repeat(6,390px)")
    shoot(h,"r4.png",2380,1200)
