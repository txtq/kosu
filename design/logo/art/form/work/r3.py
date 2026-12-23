from lib import *
from r1 import qr,qd
from r2 import clip
J=[]
a=lambda nm,*b:J.append((nm,"".join(b)))
def street(r,w,h,col,ink=K,y=None):
    t=(100-(r+h))/2; y=t+r
    return p(q(50-w/2,y,w,h)+dn(50,y,r),ink)+p(up(50,y,r),col)
a("street r40 w92 h48",street(40,92,48,R)); a("r38 w96 h54",street(38,96,54,O)); a("r36 w84 h48",street(36,84,48,R))
a("r30 w90 h40",street(30,90,40,B)); a("r44 w96 h50",street(44,96,50,Y)); a("ink dome colour tile",street(38,92,50,K,Y)); a("ink dome pink tile",street(38,92,50,K,R))
def slide(R_,r,s,c1,c2,g=0):
    w=2*R_+s; x=(100-w)/2+R_
    return p(uph(x+s,50-g/2,R_,r),c1)+p(dn(x,50+g/2,R_),c2)
a("slide s=R-r",slide(36,14,22,K,O)); a("s=R",slide(32,12,32,K,O)); a("s small",slide(38,14,14,K,O)); a("o ratio, s=thick",slide(36,13.15,22.85,B,K)); a("colour both",slide(36,14,22,G,K)); a("s=2R-t",slide(28,10,38,R,K)); a("handle rightwards, gap",slide(36,14,22,K,O,4))
D=c(50,50,46)
S2="M0 27H35V50H65V73H100V100H0Z"
a("2 step",clip(D,p(D,Y)+p(S2,K)))
a("steps bowl",p("M4 50A46 46 0 0 1 27 10.160V30H50V50H96A46 46 0 0 1 4 50Z"),p(c(73,27,17),R))
a("bowl 2 tread + disc",p("M4 50A46 46 0 0 1 50 4V27H73V50H96A46 46 0 0 1 4 50Z"),"")
a("bowl 1 tread + disc",p("M4 50A46 46 0 0 1 50 4V50H96A46 46 0 0 1 4 50Z"),p(c(73,27,20),O))
a("bowl tread, quarter",p("M4 50A46 46 0 0 1 50 4V27H73V50H96A46 46 0 0 1 4 50Z"),p("M58 4A46 46 0 0 1 96 42H81V19H58Z",O))
a("ring + stairs in hole",p(c(50,50,46)+c(50,50,32)),clip(c(50,50,26),p("M0 41H41V59H59V77H0Z",C)))
a("stairs in ring",clip(D,p(D+c(50,50,20),K)+p("M100 73V73H73V50H50V27H27V0H100Z","none")),clip(c(50,50,20),p("M0 50H50V70H0Z",R)))
a("third, tile",p("M8 8H92V12A38 38 0 0 0 92 88V92H8V88A38 38 0 0 0 8 12Z",R))
a("third, coffee below",p("M8 6H92A42 42 0 0 0 57 47H43A42 42 0 0 0 8 6Z",K),p("M43 53H57A42 42 0 0 0 92 94H8A42 42 0 0 0 43 53Z",R))
a("third fat",p("M6 8H94A46 46 0 0 0 64 50H36A46 46 0 0 0 6 8Z",B),p("M36 50H64A46 46 0 0 0 94 92H6A46 46 0 0 0 36 50Z",K))
a("sugar tile",p(dn(50,48,44),K),p(q(50,10,34,34),R))
a("sugar tile joined",p(dn(50,50,44),K),p(q(28,14,36,36),Y))
a("tile sunk",p(dn(50,46,44)+q(56,46,22,16),K),p(q(56,24,22,38),Y))
a("quarter turned",p(qd(50,50,42,0)+qd(50,50,42,1)+qd(50,50,42,3)),p(qd(50,92,42,1),Y))
a("quarter turned, up right",p(qd(46,54,42,0)+qd(46,54,42,2)+qd(46,54,42,3)),p(qd(88,54,42,0),Y))
a("stain, disc on tile",p("M6 44H26A34 34 0 0 0 60 78V98H6Z",B),p("M26 44A34 34 0 1 1 60 78V44Z",K))
a("stain ring, equal",p("M8 42H24A34 34 0 0 0 58 76V92H8Z",O),p("M24 42A34 34 0 1 1 58 76V58A16 16 0 1 0 42 42Z",K),p("M42 42H58V58A16 16 0 0 1 42 42Z",O))
if __name__=="__main__": grid(J,"r3.png",7,180)
