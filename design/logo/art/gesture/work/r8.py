from lib import *; from fit import *
I=[];A=lambda n,s,bg='#fff':I.append((n,s,bg))
def gau(t,m,s):return exp(-((t-m)/s)**2)
def ST(b,w,c,nm,extra='',tol=.6):
    d,n=stroke(b,w,tol);A(f'{nm} ({n} pts)',P_(d,c)+extra);return d
exec(open('r6.py').read().split("A('halo cut + stop'")[1].split('\n',2)[2].split("A('arr 1'")[0])
exec('def halo'+open('r6.py').read().split('def halo')[1].split("A('halo a'")[0])
wf=lambda t:24+34*gau(t,.36,.25)
ST(bez((8,68),(68,46),(162,54),(160,120),(159,154),(133,169),(101,169),(69,169),(44,148),(46,117),(50,60),(128,46),(192,24)),wf,B,'loop 1')
ST(bez((8,60),(72,42),(166,52),(162,118),(160,152),(133,168),(101,168),(68,168),(42,146),(46,114),(52,58),(128,50),(192,30)),lambda t:28+32*gau(t,.4,.24),B,'loop 2')
ST(bez((8,64),(76,40),(170,60),(158,124),(152,156),(126,168),(98,166),(66,164),(44,142),(50,112),(60,62),(130,44),(190,18)),lambda t:24+36*gau(t,.38,.25),B,'loop 3 leaning')
ST(bez((10,58),(80,40),(174,64),(158,126),(150,157),(124,168),(96,165),(65,162),(44,139),(52,110),(64,66),(130,50),(190,24)),lambda t:26+30*gau(t,.36,.27),B,'loop 4 leaning')
A('arrive 1',arr(K,Y,130,124,63,41,(2,3),((14,-12),88),((58,56),(46,100)),((3,178),(44,190)),-4,219))
A('arrive 2',arr(K,Y,132,124,62,40,(2,3),((10,-10),88),((62,54),(54,104)),((4,172),(46,188)),-4,216))
A('arrive 3 off centre',arr(K,Y,130,124,64,37,(7,7),((12,-12),90),((60,56),(46,100)),((3,178),(46,190)),-4,218))
A('arrive 4 slim',arr(K,Y,128,122,66,44,(2,2),((16,-14),90),((54,48),(42,96)),((6,180),(36,190)),-4,221))
def wv(R0,wf,rot,rd,off,c,c2,nm):
    s=join((arc(100-R0,104,R0,180,360),1),(arc(100+R0,104,R0,180,0),1));q=radians(rot)
    r=lambda t:(lambda p:(100+(p[0]-100)*cos(q)-(p[1]-104)*sin(q),104+(p[0]-100)*sin(q)+(p[1]-104)*cos(q)))(s(t))
    ST(r,wf,c,nm,dot(100+R0*cos(q)+off[0],104+R0*sin(q)+off[1],rd,c2),.5)
wv(45,lambda t:26+26*sin(pi*t)**1.3,-32,19,(0,-15),R,K,'wave 1')
wv(45,lambda t:34+14*sin(pi*t)**1.3,-40,19,(1,-12),R,K,'wave 2')
wv(46,lambda t:24+30*sin(pi*t)**1.3,-22,20,(1,-20),R,K,'wave 3')
ST(bez((18,160),(6,88),(66,40),(98,92),(128,142),(180,116),(176,46)),lambda t:28+28*sin(pi*t)**1.2,R,'wave 4 free',dot(136,54,19,K))
A('halo 1',halo(63,29,P)); A('halo 2',halo(66,25,G))
def over(r1,r2,v,e,c,rot):
    T=100-r1;c2=T+r2;y=100+r1;x=lambda Y:100+sqrt(r2*r2-(Y-c2)**2)
    a=f'M{100-v} {T}H{100+v}A{r2} {r2} 0 0 1 {x(y+e)+v:.2f} {y+e}H{x(y+e)-v:.2f}A{r2} {r2} 0 0 0 {100-v} {T}Z'
    b=f'M{100+v} {T}H{100-v}A{r1} {r1} 0 0 0 {100-v} {y}H{100+v}A{r1} {r1} 0 0 1 {100+v} {T}Z'
    return g(P_(a,c)+P_(b,c),f'rotate({rot} 100 100)')
A('halo over 1',over(56,64,28,10,K,-50)); A('halo over 2',over(56,66,26,18,K,130)); A('halo over 3',over(58,64,30,0,K,40))
hv=lambda r,c1,c2,rot:g(P_(f'M{100-r*2} 100A{r*1.5} {r*1.5} 0 0 0 {100+r} 100H100A{r/2} {r/2} 0 0 1 {100-r} 100Z',c1)+P_(f'M{100-r} 100A{r*1.5} {r*1.5} 0 0 1 {100+r*2} 100H{100+r}A{r/2} {r/2} 0 0 0 100 100Z',c2),f'rotate({rot} 100 100)')
A('halves',hv(46,K,R,0))
if __name__=='__main__':sheet(I,'design/logo/art/gesture/work/r8.html',cols=6)
