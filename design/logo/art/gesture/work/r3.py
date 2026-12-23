from lib import *
I=[];A=lambda n,s,bg='#fff':I.append((n,s,bg))
def gau(t,m,s):return exp(-((t-m)/s)**2)
# loop family
L1=bez((6,66),(60,34),(164,60),(160,124),(158,158),(134,180),(102,180),(70,180),(46,156),(48,122),(52,66),(120,40),(194,18))
A('loop flick up',brush(L1,lambda t:22+22*gau(t,.5,.28),K))
L2=bez((4,40),(60,40),(158,58),(160,122),(161,156),(136,180),(100,180),(64,180),(40,154),(44,120),(50,66),(120,56),(196,56))
A('loop level, shifted',brush(L2,lambda t:30+14*gau(t,.45,.25),R))
L3=bez((22,8),(60,40),(158,70),(158,124),(158,158),(132,180),(100,180),(68,180),(42,158),(42,124),(42,70),(140,40),(178,8))
A('loop falls in',brush(L3,lambda t:22+30*gau(t,.5,.3),K))
L4=bez((-6,70),(60,60),(170,60),(170,122),(170,160),(140,178),(106,178),(72,178),(46,156),(46,122),(46,70),(110,34),(206,34))
A('loop wide heavy',brush(L4,lambda t:38+16*gau(t,.5,.3),B))
A('loop chisel',nib(L1,(9,14),K))
A('loop chisel 2',nib(L4,(12,16),R))
# slid
sl=lambda w:join((arc(58,100,42,180,360),1),(arc(142,100,42,180,0),1))
T='rotate(-34 100 100)'
A('slid exact',g(brush(sl(0),46,R),T)+dot(118,66,19,K))
A('slid swell',g(brush(sl(0),lambda t:30+34*sin(pi*t)**1.2,R),T)+dot(116,64,21,K))
A('slid grows',g(brush(sl(0),lambda t:26+34*t,B),T)+dot(116,66,19,Y))
A('slid upright',g(brush(sl(0),46,K),'rotate(-90 100 100) scale(1)')+'')
A('slid chisel',g(nib(sl(0),(14,12),R),'rotate(-20 100 100)')+dot(133,78,22,K))
Lw=bez((18,150),(8,60),(66,30),(92,90),(114,146),(176,150),(178,50))
A('slid freehand',brush(Lw,lambda t:44+6*sin(2*pi*t),R)+dot(134,62,24,K))
# dab
def dab(r1,r2,d,hole,off,c,c2,ang=-45):
    # hull of two circles, centres on x axis
    x1,x2=100-d/2,100+d/2;s=(r2-r1)/d;q=sqrt(1-s*s)
    p=f'M{x1-r1*s:.2f} {100-r1*q:.2f}L{x2-r2*s:.2f} {100-r2*q:.2f}A{r2} {r2} 0 {1 if s>0 else 0} 1 {x2-r2*s:.2f} {100+r2*q:.2f}L{x1-r1*s:.2f} {100+r1*q:.2f}A{r1} {r1} 0 {0 if s>0 else 1} 1 {x1-r1*s:.2f} {100-r1*q:.2f}Z'
    return g(P_(p,c)+dot(x2+off,100,hole,c2),f'rotate({ang} 100 100)')
A('dab even',dab(58,58,64,36,0,K,Y))
A('dab grows',dab(38,60,74,36,0,K,Y))
A('dab wide hole',dab(56,60,44,46,2,R,W))
A('dab tail',dab(18,62,100,34,0,B,Y))
A('dab upright-ish',dab(60,60,52,40,0,K,R,-68))
A('dab eccentric',dab(50,64,50,38,10,B,Y,-52))
# drip
def drip(c,c2,x=120,r=36,y=36,h=40,f=26,b=118,cut=0,rd=20,yd=180):
    return P_(f'M{4+cut} {y}H196L{196-cut} {y+h}H{x+r+f}A{f} {f} 0 0 0 {x+r} {y+h+f}V{b}A{r} {r} 0 0 1 {x-r} {b}V{y+h+f}A{f} {f} 0 0 0 {x-r-f} {y+h}H4Z',c)+dot(x,yd,rd,c2)
A('drip',drip(R,K,cut=0,b=108,yd=172,rd=18))
A('drip wide',drip(B,Y,x=124,r=44,h=46,y=16,f=28,b=100,cut=14,rd=22,yd=172))
A('drip equal',drip(K,R,x=100,r=30,y=10,h=60,f=30,b=106,rd=30,yd=168))
# bend drip
A('line, bend, drip',brush(join((line((4,46),(84,46)),80),(arc(84,102,56,-90,0),88),(line((140,102),(140,112)),10)),52,K,cap='end')+dot(140,170,26,R))
# interlock
u=lambda c:P_('M8 40H56V96A12 12 0 0 0 80 96V84H128V96A60 60 0 0 1 8 96Z',c)
A('two cuts exact',brush(join((line((34,30),(34,112)),82),(arc(76,112,42,180,0),132),(line((118,112),(118,88)),24)),32,K)+brush(join((line((166,170),(166,88)),82),(arc(124,88,42,0,-180),132),(line((82,88),(82,112)),24)),32,R))
A('two cuts round',brush(arc(72,92,46,180,-20),46,K)+brush(arc(128,108,46,0,-200),46,R))
sheet(I,'design/logo/art/gesture/work/r3.html')
