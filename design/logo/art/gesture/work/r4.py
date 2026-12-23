from lib import *
I=[];A=lambda n,s,bg='#fff':I.append((n,s,bg))
def gau(t,m,s):return exp(-((t-m)/s)**2)
def cap(b,w,c): x,y=b(1);return dot(x,y,w/2,c)
# arriving: a line comes round the bend with its light on
def arr(b,w0,w1,h,c,c2,e=1.0,ho=(0,0)):
    x,y=b(1);return brush(b,lambda t:w0+(w1-w0)*t**e,c)+dot(x,y,w1/2,c)+dot(x+ho[0],y+ho[1],h,c2)
A('arrive 1',arr(bez((52,192),(48,130),(60,72),(126,72)),20,112,34,K,Y))
A('arrive 2',arr(bez((30,184),(40,110),(70,80),(124,78)),34,120,38,B,Y,1.3))
A('arrive fat',arr(bez((62,190),(62,130),(70,86),(122,80)),76,124,38,R,W,1))
A('arrive flat in',arr(bez((8,60),(80,40),(130,60),(126,124)),24,120,36,K,Y,1.1))
A('arrive S',arr(bez((30,20),(90,20),(-10,130),(116,124)),26,122,38,B,Y,1.2))
A('arrive cut',arr(bez((190,40),(120,30),(70,60),(78,120)),44,126,40,R,K,1.2))
# loops
Ls=[
 (bez((8,74),(66,44),(158,66),(156,122),(155,152),(132,170),(102,170),(70,170),(48,148),(50,118),(54,66),(122,42),(192,30)),lambda t:28+20*gau(t,.5,.3),K),
 (bez((8,62),(70,44),(162,62),(156,122),(153,152),(130,168),(100,168),(70,168),(46,146),(50,114),(56,62),(122,48),(192,44)),lambda t:32+18*gau(t,.52,.3),R),
 (bez((8,84),(66,40),(166,60),(158,124),(154,154),(130,168),(100,166),(70,164),(48,142),(54,112),(64,64),(126,46),(188,20)),lambda t:22+34*gau(t,.42,.3),B),
 (bez((10,40),(66,40),(160,64),(156,122),(154,152),(130,168),(102,168),(70,168),(46,148),(48,116),(52,62),(130,60),(188,18)),lambda t:36+12*gau(t,.5,.3),K),
]
for i,(b,w,c) in enumerate(Ls):A(f'loop {i+1}',brush(b,w,c))
A('loop + stop',brush(Ls[0][0],Ls[0][1],K)+dot(103,117,14,R))
b=Ls[1][0];A('loop yellow drop',P_('M96 78L128 122L100 146L74 122Z',Y)+dot(102,120,31,Y)+brush(b,lambda t:28+16*gau(t,.52,.3),K))
# waves
def wave(R0,wf,rot,c,c2,rd,off,dy=0):
    s=join((arc(100-R0,100+dy,R0,180,360),1),(arc(100+R0,100+dy,R0,180,0),1));q=radians(rot)
    cx,cy=100+R0*cos(q),100+R0*sin(q)
    return g(brush(s,wf,c),f'rotate({rot} 100 100)')+dot(cx+off[0],cy+off[1],rd,c2)
A('wave a',wave(43,lambda t:28+22*sin(pi*t),-34,R,K,17,(-2,-8)))
A('wave b',wave(44,lambda t:26+30*sin(pi*t)**1.4,-26,R,K,20,(-3,-12)))
A('wave c',wave(45,38,-45,B,Y,20,(-3,-6)))
A('wave d big drop',wave(42,lambda t:44,-24,K,R,24,(-8,-26)))
A('wave e',brush(bez((10,142),(14,64),(70,34),(94,92),(118,156),(178,140),(188,48)),lambda t:34+20*sin(pi*t),B)+dot(140,68,20,Y))
A('wave f',brush(bez((26,176),(-6,80),(76,20),(100,96),(122,166),(206,120),(170,26)),lambda t:36+22*sin(pi*t),R)+dot(138,74,22,K))
# interlock
def cut(w,h,gap,c,c2,rot,sc):
    r=w/2-0;i=(w+2*gap)/2;o=i+w;d=i+w/2   # centreline radius d
    U=f'M{-o} {-h}H{-i}V0A{i} {i} 0 0 0 {i} 0V{-h}H{o}V0A{o} {o} 0 0 1 {-o} 0Z'
    s=P_(U,c);t=g(P_(U,c2),f'translate({d*2-0} {-h}) rotate(180)')
    return g(s+t,f'translate(100 100) rotate({rot}) scale({sc}) translate({-d} {h/2})')
A('links level',cut(30,34,5,K,R,0,1.1))
A('links tilt',cut(30,20,5,B,Y,-35,1.2))
A('links short',cut(34,8,4,K,R,-20,1.15))
A('links cut',brush(arc(72,96,42,190,-14),lambda t:40+14*sin(pi*t),K)+brush(arc(126,104,42,10,-194),lambda t:40+14*sin(pi*t),R))
# bend+drip brush
A('bend drip brush',brush(bez((6,52),(80,30),(142,50),(140,118)),lambda t:22+40*t,K,cap='end')+dot(140,176,17,R))
A('bend drip 2',brush(bez((8,40),(100,24),(130,60),(118,112)),lambda t:34+38*t,B,cap='end')+dot(112,176,20,Y))
sheet(I,'design/logo/art/gesture/work/r4.html')
