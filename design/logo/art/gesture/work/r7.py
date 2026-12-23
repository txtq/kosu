src=open('r6.py').read().split("A('halo a'")[0]; exec(src)
def spir(r0,r1,a0,a1,v,c,cx=100,cy=100,e=1):
    return nib(lambda t:(cx+(r0+(r1-r0)*t**e)*cos(radians(a0+(a1-a0)*t)),cy+(r0+(r1-r0)*t**e)*sin(radians(a0+(a1-a0)*t))),v,c,n=200)
A('halo 28',halo(64,29,K)); A('halo 34 red',halo(62,33,R,None,-52))
A('spiral step 1',spir(46,74,-50,318,(21,-21),K)); A('step 2',spir(48,68,-100,275,(22,-20),B))
A('step 3',spir(70,46,-60,320,(20,-22),R)); A('step 4 open',spir(50,72,20,350,(20,-24),K))
# arrive refinement
def arr2(c,c2,cx,cy,R,h,ho,o,i,tail,a1,a2,tr=''):
    s=arr0(c,c2,cx,cy,R,h,ho,o,i,tail,a1,a2);return g(s,tr) if tr else s
exec(open('r6.py').read().split("A('halo cut + stop'")[1].split('\n',2)[2].split("A('arr 1'")[0]); arr0=arr
A('arr 4b',arr(K,Y,130,126,62,40,(2,3),((12,-10),88),((62,58),(48,96)),((4,188),(50,188)),-4,218))
A('arr 4c fat leg',arr(B,Y,132,124,62,40,(2,2),((6,-10),88),((70,64),(60,100)),((4,186),(60,186)),-4,212))
A('arr 4d thin leg',arr(R,Y,128,124,66,43,(2,3),((22,-14),88),((52,52),(40,100)),((12,190),(38,190)),-4,225))
A('arr 4e kick',arr(K,R,130,124,64,42,(3,3),((16,-14),90),((56,54),(46,100)),((2,170),(38,184)),-4,220))
A('arr 4f hole',arr(R,W,130,124,64,34,(6,6),((8,-14),92),((64,60),(54,100)),((4,186),(54,186)),-4,216))
A('arr 4g low',arr(B,W,128,126,64,38,(4,5),((10,-6),86),((64,64),(48,90)),((4,150),(46,160)),-4,216))
hv=lambda r,c1,c2,go,rot,sx=0:g(P_(f'M{100-r*2} {100+go}H{100-r*2+0}A{r*1.5} {r*1.5} 0 0 0 {100+r} {100+go}H{100}A{r/2} {r/2} 0 0 1 {100-r} {100+go}Z',c1)+P_(f'M{100-r} {100-go}A{r*1.5} {r*1.5} 0 0 1 {100+r*2} {100-go}H{100+r}A{r/2} {r/2} 0 0 0 {100} {100-go}Z',c2),f'rotate({rot} 100 100)')
A('halves flat',hv(44,K,R,0,0)); A('halves tilt',hv(44,B,Y,0,-30)); A('halves red one',hv(44,R,R,0,-24)); 
A('halves + stop',hv(42,K,K,0,-24)+dot(80,82,17,R)); A('halves gap',hv(44,B,R,3,-16)); 
A('halves flipped',g(hv(44,K,R,0,0),'translate(200 0) scale(-1 1) rotate(-20 100 100)'))
sheet(I,'design/logo/art/gesture/work/r7.html',cols=6)
