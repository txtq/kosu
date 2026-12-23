from lib import *
from r4 import *
from r5 import rot,mir,discstain
def rollm(ct,cd,m=14,dx=1,dy=0):
    R_=50-m;s=2*m;ex=m if dx else 0;ey=m if dy else 0
    return p(q(0,ey,100,100)+c(50,50+ey,R_),ct)+p(c(50+s*dx,50+ey-s*dy,R_),cd),f"0 0 {100+ex} {100+ey}"
OG=O
V=[("roll",W,[rollm(Y,K,14),rollm(Y,K,12),rollm(Y,K,10),rollm(Y,K,17),rollm(Y,K,14,1,1),rollm(Y,K,12,0,1)]),
("roll2",W,[rollm(R,K,12),rollm(B,K,12),rollm(K,Y,12),rollm(P,K,12),rollm(K,K,12),rollm(K,K,14)]),
("roll3",Y,[rollm(W,K,12),rollm(K,W,12),rollm(K,K,12),slide(K,W),slide(W,K),stair(W,K,32,24)]),
("stair",W,[stair(Y,K,32,24),stair(Y,K,28,26),stair(Y,K,36,22),stair(P,K,32,24),stair(G,K,32,24),stair(K,K,32,24,6)]),
("street",W,[street(40,6,8,K,Y),street(40,8,8,K,Y),street(40,10,10,K,B),street(42,8,16,K,P),street(38,12,12,K,R),street(38,12,12,K,K)]),
("stain",W,[rot(stain(Y,K,36,13.15,52)),rot(stain(R,K,40,14.6,50)),rot(stain(B,K,40,17,56)),rot(stain(P,K,36,13.15,48)),rot(stain(K,K,40,16,54)),rot(discstain(R,K,42,56))]),
("slide",W,[slide(K,O),slide(K,O,33,52,22),slide(K,O,30,52,22),slide(K,Y,36,52,16),slide(P,K),slide(O,K)]),
]
if __name__=="__main__":
    h="<style>body{margin:0;font:600 12px Helvetica;background:#fff}.r{display:grid;grid-template-columns:repeat(6,390px);padding:20px}.l{display:flex;align-items:flex-end;gap:14px}</style>"
    for nm,g,vs in V:
        h+=f"<div class=r style='background:{g}'>"+"".join(f"<div class=l>{S(v,140)}<div>{S(v,40)} {wm(40)}<br><br>{S(v,32)} &nbsp; {S(v,16)}</div></div>" for v in vs)+"</div>"
    shoot(h,"r6.png",2380,1200)
