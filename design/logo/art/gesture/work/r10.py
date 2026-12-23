from final import *
import lib
I=[];A=lambda n,s,bg='#fff':I.append((n,s,bg)); P_=lib.P_;dot=lib.dot;g=lib.g
def L(nm,b,w,tol=.25):
    d,n=stroke(bez(*b),w,tol);A(f'{nm} {n}pts',P_(d,B));return d
# smoother loop: bottom is a true half circle in the centreline (k=.5523)
def lc(cx,cy,r,l,rr,top=(0,0)):
    k=.5523*r
    return [l,(l[0]+72,l[1]-20),(cx+r,cy-r*1.05),(cx+r,cy),(cx+r,cy+k),(cx+k,cy+r),(cx,cy+r),(cx-k,cy+r),(cx-r,cy+k),(cx-r,cy),(cx-r,cy-r*1.0),(cx+10,cy-62),rr]
for i,(b,w) in enumerate([
 (lc(104,116,52,(8,58),(190,26)),lambda t:28+28*gau(t,.4,.27)),
 (lc(104,118,51,(8,60),(192,22)),lambda t:26+32*gau(t,.36,.27)),
 (lc(104,116,54,(6,54),(192,30)),lambda t:32+22*gau(t,.4,.28)),
]): L(f'loop{i}',b,w)
L('loop lean',[(8,58),(80,40),(168,60),(158,124),(152,153),(128,170),(99,167),(70,164),(48,142),(53,111),(62,66),(130,50),(190,24)],lambda t:28+29*gau(t,.36,.27))
L('loop lean2',[(8,60),(78,40),(166,58),(159,120),(155.5,150),(129,172),(100,169),(71,166),(47.5,141),(51,112),(57,64),(130,50),(191,24)],lambda t:28+30*gau(t,.38,.27))
def ar(leg,k1,i1,i2,ang=220,c=K):
    q2=p(ang);return P_(f'M{F(leg[0])}C{F(k1)} {F((q1[0]+T[0]*90,q1[1]+T[1]*90))} {F(q1)}A{r} {r} 0 1 1 {F(q2)}C{F(i1)} {F(i2)} {F(leg[1])}Z',c)+dot(hx,hy,h,Y)
A('arr x',ar(((3,180),(36,192)),(14,-14),(58,48),(44,92)))
A('arr y',ar(((2,176),(34,190)),(8,-16),(52,44),(40,96),222))
A('arr z',ar(((2,178),(36,192)),(8,-18),(60,54),(42,70),222))
A('arr w',ar(((4,184),(38,192)),(16,-20),(56,44),(38,104),226))
# marker ring, one slot cut the way the pen lies, the stop rolling out
def slot(r_,v,y0,y1,rot,c,c2,dx,rd):
    h_=sqrt(r_*r_-v*v);xr=lambda y:100+v+sqrt(r_*r_-(y-100)**2);xi=lambda y:100-v+sqrt(r_*r_-(y-100)**2)
    d=(f'M{xr(y0):.1f} {y0}A{r_} {r_} 0 0 0 {100+v} {100-r_}H{100-v}A{r_} {r_} 0 0 0 {100-v} {100+r_}H{100+v}A{r_} {r_} 0 0 0 {xr(y1):.1f} {y1}H{xi(y1):.1f}'
       f'A{r_} {r_} 0 0 1 100 {100+h_:.1f}A{r_} {r_} 0 0 1 100 {100-h_:.1f}A{r_} {r_} 0 0 1 {xi(y0):.1f} {y0}Z')
    return g(P_(d,c)+dot(dx,(y0+y1)/2,rd,c2),f'rotate({rot} 100 100)')
A('slot a',slot(62,26,78,122,-45,K,R,172,16)); A('slot b',slot(64,24,64,108,-40,'#0b8a43',K,120,17)); A('slot c',slot(60,28,80,120,-90,R,K,170,15))
# half ring + stop: a cup mark interrupted by the edge
A('dab+cup',P_(lib and 'M14 60C60 34 140 34 186 60C176 130 150 178 100 178C50 178 24 130 14 60Z',K)+f'<ellipse cx="100" cy="70" rx="58" ry="17" fill="{W}"/>')
d,_=stroke(lib.join((lib.arc(54,104,46,180,360),1),(lib.arc(146,104,46,180,0),1)),lambda t:40,.3)
A('wave big ball',g(P_(d,'#0b8a43'),'rotate(-34 100 104)')+dot(138,78,20,K))
A('comma ring',P_('M14 96A72 72 0 0 1 86 24C140 20 190 60 184 116C178 160 140 186 96 190C128 170 138 152 138 128A66 66 0 0 1 86 168A72 72 0 0 1 14 96Z',R)+dot(86,96,30,W))
A('push 2',P_(push(60,64,48,-50),P)); 
lib.sheet(I,'design/logo/art/gesture/work/r10.html',cols=6)
