from lib import *; from fit import *
I=[];A=lambda n,s,bg='#fff':I.append((n,s,bg))
def gau(t,m,s):return exp(-((t-m)/s)**2)
def ST(b,w,c,nm,extra='',tol=.35):
    d,n=stroke(b,w,tol);A(f'{nm} ({n} pts)',P_(d,c)+extra)
def lp(dx=0,ty=26,tip=0,x=0): return bez((6,72),(62,44),(158,60),(157,122),(156,154),(132,170),(101,170),(70,170),(46,150),(47,120),(49,68),(122,48),(194,ty))
ST(lp(),lambda t:27+23*gau(t,.52,.27),K,'loop a')
ST(bez((4,68),(64,42),(162,56),(160,122),(159,156),(134,173),(101,173),(68,173),(43,152),(44,120),(47,62),(124,46),(196,28)),lambda t:32+20*gau(t,.5,.25),R,'loop b')
ST(bez((2,66),(66,44),(164,52),(162,120),(161,156),(134,172),(101,172),(68,172),(42,150),(44,118),(48,58),(128,44),(198,20)),lambda t:26+32*gau(t,.6,.27),K,'loop c weight late')
ST(bez((2,66),(66,44),(164,52),(162,120),(161,156),(134,172),(101,172),(68,172),(42,150),(44,118),(48,58),(128,44),(198,20)),lambda t:24+34*gau(t,.36,.25),B,'loop d weight early')
# arriving
def arrive(c,c2,cx=128,cy=122,R=66,h=40,ho=(3,3),t0=(4,34),t1=(8,66),a1=-8,a2=212,k=(70,16,60),ki=(50,20)):
    p=lambda a:(cx+R*cos(radians(a)),cy+R*sin(radians(a)));q1,q2=p(a1),p(a2)
    T=(sin(radians(a1)),-cos(radians(a1)))   # leaving circle backwards, upward
    d=f'M{F(t0)}C{F((t0[0]+k[0],t0[1]-k[1]))} {F((q1[0]+T[0]*k[2],q1[1]+T[1]*k[2]))} {F(q1)}A{R} {R} 0 1 1 {F(q2)}C{F((q2[0]-ki[1]*.6,q2[1]-ki[1]))} {F((t1[0]+ki[0],t1[1]-8))} {F(t1)}Z'
    return P_(d,c)+dot(cx+ho[0],cy+ho[1],h,c2)
A('arrive a',arrive(K,Y))
A('arrive b',arrive(B,Y,h=44,t0=(4,24),t1=(4,64),k=(90,0,70)))
A('arrive c hole',arrive(R,W,h=36,R=68,cy=124,ho=(8,8),t0=(2,20),t1=(2,58),k=(110,0,80)))
A('arrive d thin in',arrive(K,R,h=44,t0=(6,40),t1=(10,58),k=(70,26,66)))
A('arrive e steep',g(arrive(R,Y,h=42,t0=(4,24),t1=(4,64),k=(90,0,70)),'rotate(-28 100 100)'))
A('arrive f from right',g(arrive(B,W,h=40,t0=(4,24),t1=(4,64),k=(90,0,70)),'translate(200 0) scale(-1 1)'))
# waves
def wave(R0,wf,rot,c,c2,rd,off,nm):
    s=join((arc(100-R0,104,R0,180,360),1),(arc(100+R0,104,R0,180,0),1));q=radians(rot)
    rt=lambda f:(lambda t:(lambda x,y:(100+x*cos(q)-y*sin(q),104+x*sin(q)+y*cos(q)))(f(t)[0]-100,f(t)[1]-104))
    ST(rt(s),wf,c,nm,dot(100+R0*cos(q)+off[0],104+R0*sin(q)+off[1],rd,c2))
wave(45,lambda t:30+24*sin(pi*t)**1.4,-28,R,K,20,(-3,-14),'wave a')
wave(46,lambda t:22+38*sin(pi*t)**1.3,-34,R,K,20,(-4,-13),'wave b')
wave(46,lambda t:44-20*abs(2*t-1)**3,-50,B,Y,20,(-6,-7),'wave c steep')
ST(bez((14,136),(16,64),(66,38),(94,92),(120,146),(172,136),(186,62)),lambda t:30+26*sin(pi*t)**1.2,B,'wave d free',dot(134,62,21,Y))
ST(bez((22,166),(4,92),(64,40),(98,92),(130,142),(186,112),(174,36)),lambda t:30+28*sin(pi*t)**1.2,R,'wave e free',dot(133,60,22,K))
# hooks
def hook(c,c2,r=42,w0=40,w1=12,rot=0,dx=54,dy=8,gap=0,ends=(196,-20),nm='hook',rnd=False):
    a=brush(arc(100-dx/2,100-dy/2,r,ends[0],ends[1]),lambda t:w0+w1*sin(pi*t),c,cap='end' if rnd else 'butt')
    fb=arc(100+dx/2,100+dy/2,r,ends[0]-180,ends[1]-180)
    b=brush(fb,lambda t:w0+w1*sin(pi*t),c2,cap='end' if rnd else 'butt')
    ga=brush(arc(100+dx/2,100+dy/2,r,ends[0]-180+9,ends[1]-180-9),lambda t:w0+w1*sin(pi*t)+2*gap,W,cap='end' if rnd else 'butt') if gap else ''
    A(nm,g(a+ga+b,f'rotate({rot} 100 100)'))
hook(K,R,nm='hook a')
hook(B,Y,rnd=True,gap=5,nm='hook b',ends=(190,-30))
hook(K,R,r=44,w0=34,w1=16,dx=48,rot=-16,gap=6,nm='hook c')
sheet(I,'design/logo/art/gesture/work/r5.html',cols=6)
