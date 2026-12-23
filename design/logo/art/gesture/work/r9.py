import r8; from r8 import *
I.clear()
def taper(r1,r2,d,rot,c):
    """one ring pushed along a line and growing: hull of two circles less the part they share"""
    x1,x2=100-d/2,100+d/2;s=(r2-r1)/d;q=sqrt(1-s*s)
    a=(d*d+r1*r1-r2*r2)/(2*d);h=sqrt(r1*r1-a*a);xi=x1+a
    m=f'M{x1-r1*s:.2f} {100-r1*q:.2f}L{x2-r2*s:.2f} {100-r2*q:.2f}A{r2} {r2} 0 1 1 {x2-r2*s:.2f} {100+r2*q:.2f}L{x1-r1*s:.2f} {100+r1*q:.2f}A{r1} {r1} 0 0 1 {x1-r1*s:.2f} {100-r1*q:.2f}Z'
    m+=f'M{xi:.2f} {100-h:.2f}A{r2} {r2} 0 0 0 {xi:.2f} {100+h:.2f}A{r1} {r1} 0 {1 if a<0 else 0} 0 {xi:.2f} {100-h:.2f}Z'
    return g(f'<path fill-rule="evenodd" fill="{c}" d="{m}"/>',f'rotate({rot} 100 100)')
A('taper 1',taper(52,68,54,-45,P));A('taper 2',taper(46,66,56,-40,K));A('taper 3',taper(56,64,60,-55,R))
A('taper 4',taper(44,70,48,-50,G));A('taper 5',taper(68,52,54,-60,P));A('taper 6',taper(50,62,66,-45,K))
def wv(R0,w,rot,rd,off,c,c2,nm):
    f=lambda t:w-10*abs(2*t-1)**3
    s=join((arc(100-R0,104,R0,180,360),1),(arc(100+R0,104,R0,180,0),1));q=radians(rot)
    r=lambda t:(lambda p:(100+(p[0]-100)*cos(q)-(p[1]-104)*sin(q),104+(p[0]-100)*sin(q)+(p[1]-104)*cos(q)))(s(t))
    ST(r,f,c,nm,dot(100+R0*cos(q)+off[0],104+R0*sin(q)+off[1],rd,c2),.5)
wv(46,40,-45,17,(-2,-3),R,K,'nested 1');wv(46,36,-30,20,(0,-3),R,K,'nested 2');wv(47,34,-60,20,(-2,-1),K,R,'nested 3')
A('loop pink',r8.I and '' or P_(stroke(bez((10,58),(80,40),(174,64),(158,126),(150,157),(124,168),(96,165),(65,162),(44,139),(52,110),(64,66),(130,50),(190,24)),lambda t:28+28*gau(t,.36,.27),.6)[0],P))
A('arrive blend',arr(K,Y,129,123,65,42,(3,3),((15,-14),90),((55,50),(44,98)),((3,180),(38,192)),-4,220))
A('arrive blend red',arr(K,R,129,123,65,42,(3,3),((15,-14),90),((55,50),(44,98)),((3,180),(38,192)),-4,220))
sheet(I,'design/logo/art/gesture/work/r9.html',cols=6)
