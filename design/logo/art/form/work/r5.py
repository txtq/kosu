from lib import *
from r4 import *
from r1 import qr,qd
from r2 import clip
def loop(c1,c2,R_=52,r=19,flip=""):
    # three quarters of the o, last quarter turned round the end it shares, so the line runs off
    x=R_;y=R_;cx=x+R_+r
    b=p(f"M{x} {y+r}V{2*R_}A{R_} {R_} 0 1 1 {2*R_} {y}H{x+r}A{r} {r} 0 1 0 {x} {y+r}Z",c1)
    b+=p(f"M{x+r} {y}H{x+R_}A{r} {r} 0 0 0 {cx} {y+r}V{y+R_}A{R_} {R_} 0 0 1 {x+r} {y}Z",c2)
    return b,f"0 0 {cx} {2*R_}"
def turned(c1,c2,s=0):
    return p(f"M50 50V{100}A50 50 0 1 1 100 50Z",c1)+p(f"M{50+s} {50+s}A50 50 0 0 1 {100+s} {100+s}H{50+s}Z",c2),f"0 0 {100+s} {100+s}"
def turned2(c1,c2): # up right
    return p("M50 50V0A50 50 0 1 0 100 50Z",c1)+p("M50 50A50 50 0 0 1 100 0V50Z",c2),"0 0 100 100"
def stain2(ct,cr,R_=30,r=11,t=76): # ring on top right corner of a big tile
    return stain(ct,cr,R_,r,t)
def mir(it):
    b,vb=it;w=float(vb.split()[2]);return f'<g transform="translate({w} 0) scale(-1 1)">{b}</g>',vb
def rot(it):
    b,vb=it;w,h=map(float,vb.split()[2:]);return f'<g transform="translate({w} {h}) rotate(180)">{b}</g>',vb
def roll(ct,cd,R_=34,t=100,s=33,x=48):
    k=x;return p(q(0,0,t,t)+c(k,50,R_),ct)+p(c(k+s,50,R_),cd),f"0 0 {k+s+R_} 100"
def discstain(ct,cd,R_=42,t=62):
    x=t;y=R_;H=R_+t
    return p(f"M0 {y}H{x-R_}A{R_} {R_} 0 0 0 {x} {y+R_}V{H}H0Z",ct)+p(f"M{x-R_} {y}A{R_} {R_} 0 1 1 {x} {y+R_}V{y}Z",cd),f"0 0 {x+R_} {H}"
def punched(c1,c2): return p(uph(52,52,52,26),c1)+p(dn(52,52,26),c2),"0 0 104 78"
def wavebowl(c1,c2): # arch + bowl of the arch's own void, inside same foot width
    return p(uph(52,52,52,19),c1)+p(dn(104-19+0,52,19),c2),"0 0 123 71"
V=[("loop",[loop(K,Y),loop(K,R),loop(B,K),loop(K,K),mir(loop(K,O)),loop(K,B,52,26)]),
("turned",[turned(K,Y),turned(K,R,5),turned2(K,Y),turned2(CO,O),turned2(K,R),turned2(K,K)]),
("stain flips",[mir(stain(Y,K)),rot(stain(Y,K)),stain2(Y,K),rot(stain2(R,K)),stain2(B,K,34,12.4,66),mir(rot(stain2(Y,K,34,12.4,66)))]),
("roll",[roll(K,Y),roll(Y,K),roll(K,R,30,100,44,50),roll(R,K,38,100,24,46),roll(K,K),roll(B,K,34,100,20,48)]),
("disc stain",[discstain(Y,K),rot(discstain(R,K)),discstain(B,CO),mir(discstain(O,K)),discstain(K,K),discstain(R,K,46,54)]),
("punched",[punched(K,R),punched(B,K),punched(K,O),punched(K,K),wavebowl(K,R),punched(K,Y)]),
("slide",[slide(K,Y),slide(K,R),slide(CO,O),slide(B,R),mir(slide(K,O)),slide(K,O,52)]),
]
if __name__=="__main__":
    h="<style>body{margin:20px;font:600 12px Helvetica;background:#fff}.r{display:grid;grid-template-columns:repeat(6,390px);margin-bottom:34px}.l{display:flex;align-items:flex-end;gap:14px}</style>"
    for nm,vs in V:
        h+=f"<div>{nm}</div><div class=r>"+"".join(f"<div class=l>{S(v,130)}<div>{S(v,40)} {wm(40)}<br><br>{S(v,16)}</div></div>" for v in vs)+"</div>"
    shoot(h,"r5.png",2380,1200)
