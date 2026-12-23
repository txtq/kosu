import re
src=open('r5.py').read().split("def lp(")[0]; exec(src)
def halo(r,v,c,inn=None,rot=-45,extra=''):
    h=sqrt(r*r-v*v)
    d=f'M{100-v} {100-r}H{100+v}A{r} {r} 0 0 1 {100+v} {100+r}H{100-v}A{r} {r} 0 0 1 {100-v} {100-r}ZM100 {100-h:.2f}A{r} {r} 0 0 0 100 {100+h:.2f}A{r} {r} 0 0 0 100 {100-h:.2f}Z'
    return g(f'<path fill-rule="evenodd" d="{d}" fill="{c}"/>'+(P_(f'M100 {100-h:.2f}A{r} {r} 0 0 0 100 {100+h:.2f}A{r} {r} 0 0 0 100 {100-h:.2f}Z',inn) if inn else ''),f'rotate({rot} 100 100)')+extra
A('halo a',halo(66,20,K)); A('halo b lit',halo(66,24,K,Y)); A('halo c',halo(70,17,R,None,-60)); 
A('halo open',nib(arc(100,100,60,-20,302),(16,-22),B)); A('halo open2',nib(arc(98,102,60,-60,250),(20,-20),R))
A('halo cut + stop',nib(arc(98,104,58,-10,278),(18,-22),K)+dot(156,44,17,R))
# arriving, tail is an arch
def arr(c,c2,cx,cy,R,h,ho,o,i,tail,a1=-8,a2=205):
    p=lambda a:(cx+R*cos(radians(a)),cy+R*sin(radians(a)));q1,q2=p(a1),p(a2)
    T=(sin(radians(a1)),-cos(radians(a1)))
    d=f'M{F(tail[0])}C{F(o[0])} {F((q1[0]+T[0]*o[1],q1[1]+T[1]*o[1]))} {F(q1)}A{R} {R} 0 1 1 {F(q2)}C{F(i[0])} {F(i[1])} {F(tail[1])}Z'
    return P_(d,c)+dot(cx+ho[0],cy+ho[1],h,c2)
A('arr 1',arr(K,R,130,126,62,41,(3,3),((36,18),74),((66,86),(48,66)),((6,74),(22,88))))
A('arr 2',arr(B,Y,130,128,62,42,(3,3),((26,0),86),((66,76),(38,56)),((4,96),(32,104)),a2=212))
A('arr 3',arr(R,Y,126,126,64,42,(4,4),((20,-10),88),((56,60),(36,80)),((6,140),(38,140)),a2=226))
A('arr 4',arr(K,Y,128,130,60,38,(3,3),((16,-14),94),((58,54),(40,90)),((8,178),(46,178)),a1=-4,a2=222))
A('arr 5',arr(R,W,126,130,64,36,(9,9),((40,0),84),((62,72),(40,60)),((2,60),(10,86))))
A('arr 6',arr(K,R,130,126,62,38,(8,8),((70,14),66),((66,72),(48,58)),((4,46),(12,68))))
def hk(c,c2,R0,w,gapx,rot,a,rnd=0,g_=6):
    # two equal cut arcs, point symmetric, each end sits in the other's hollow
    f=arc(100-gapx/2,100,R0,180+a[0],a[1])
    f2=arc(100+gapx/2,100,R0,a[0],a[1]-180)
    return g(brush(f,w,c,cap='end' if rnd else 'butt')+(brush(f2,w+2*g_,W,cap='end' if rnd else 'butt') if g_ else '')+brush(f2,w,c2,cap='end' if rnd else 'butt'),f'rotate({rot} 100 100)')
A('hook exact',hk(K,R,42,42,42,0,(0,0),0,0))
A('hook exact tilt',hk(B,Y,42,38,42,-30,(0,-20),1,0))
A('hook 3',hk(K,R,44,36,44,-24,(8,-10),1,0))
A('hook ring halves',g(P_('M20 96A56 56 0 0 0 132 96H94A18 18 0 0 1 58 96Z',K)+P_('M68 96A56 56 0 0 1 180 96H142A18 18 0 0 0 106 96Z',R),'rotate(-20 100 100)'))
ST(bez((2,64),(70,40),(168,52),(163,122),(160,156),(134,172),(100,171),(66,170),(41,148),(44,116),(49,58),(128,44),(198,22)),lambda t:25+33*gau(t,.4,.25),R,'loop e')
ST(bez((2,70),(66,40),(166,54),(164,120),(162,156),(134,172),(100,171),(66,170),(42,148),(46,116),(52,60),(124,42),(196,16)),lambda t:28+32*gau(t,.44,.26)-6*t,K,'loop f')
sheet(I,'design/logo/art/gesture/work/r6.html',cols=6)
