"""1. The tile: straight walls, 29 degree roofs (the avenues' lean, and very nearly the old hexagon floor tile). The dot is the only curve."""
from lib import *
T=T29
def word(**o):
    p=dict(X=600,A=830,S=114,v=116,W=384,R=100,g=40,gap=58,sp=(46,46,44),k=2,os=12,uv=0,ft=404,wa=0); p.update(o)
    X,A,S,v,W,R,os_=(p[k] for k in('X','A','S','v','W','R','os')); m=W/2; r=m*T
    if p['k']==1:   # arm and leg square to the roofs
        n=T; top=S+p.get('at',104); aw=p.get('aw',S*1.17); ft=p['ft']; lw=p.get('lw',S*1.2)
        y=(top+aw-n*X-ft)/(2*n); x=ft+n*y
        K=[(0,-A+S*T),(S,-A),(S,-X+(top-S)/n),(top,-X),(top+aw,-X),(x,y),(ft,0),(ft-lw,0),(S,-(ft-lw-S)/n),(S,0),(0,0)]; kw=ft
    else:           # arm and leg are walls, joined to the stem by the roofs' slant
        kw=p.get('kw',370); c=-X/2+p.get('kc',-6); a=p.get('kv',v)
        K=[(0,-A+S*T),(S,-A),(S,c-a*.5),(kw-S,c-a*.5-(kw-2*S)*T),(kw-S,-X+S*T*.5),(kw,-X-S*T*.5),(kw,c-(kw-S)*T+a*.5-0),(kw-(kw-S)*1+p.get('kn',90),c+0),(kw,c+(kw-S-p.get('kn',90))*T),(kw,0),(kw-S,0),(kw-S,c+a*.5+(kw-2*S)*T-0),(S,c+a*.5),(S,0),(0,0)]
        j=S+p.get('kn',90); h=(kw-j)*T
        K[6]=(kw,c-h); K[7]=(j,c); K[8]=(kw,c+h)
    o1=[(m,-X-os_),(W,-X-os_+r),(W,os_-r),(m,os_),(0,os_-r),(0,-X-os_+r)]
    q=(m-S)*T
    o2=[(m,-X-os_+v),(S,-X-os_+v+q),(S,os_-v-q),(m,os_-v),(W-S,os_-v-q),(W-S,-X-os_+v+q)]
    # s: half turn about its middle
    sw=p.get('sw',W-14); M=sw/2; rr=M*T; qq=(M-S)*T; sv=p.get('sv',v*.97); c=-X/2; g=p['gap']
    up=lambda x:c-sv/2+(x-M)*T; lo=lambda x:c+sv/2+(x-M)*T; g/=math.cos(math.radians(29))
    ss=p.get('ss',S)
    half=[(M,-X-os_),(sw-4,-X-os_+rr-4*T),(sw-4,up(sw-4)-g),(sw-4-ss,up(sw-4-ss)-g),(sw-4-ss,-X-os_+v+qq-4*T),(M,-X-os_+v),(ss,-X-os_+v+qq),(ss,up(ss))]
    # order: outer top, right shoulder, terminal, inner, spine top ... then the same turned
    turn=lambda z:(sw-z[0],-X-z[1])
    s=half+[(sw,up(sw))]+[]
    s=[half[0],half[1],half[2],half[3],half[4],half[5],half[6],half[7]]
    s=s+[turn(z) for z in []]
    # spine top runs from (ss,up) to right wall, wall down to the lower shoulder
    s=half+[(sw,up(sw)),turn((0,-X-os_+rr))]+[turn(z) for z in half]+[(0,lo(0)),(0,-X-os_+rr)]
    uW=p.get('uW',W-4); um=uW/2; ur=um*T; uq=(um-S)*T
    u=[(0,-X+S*T*.5),(S,-X-S*T*.5),(S,os_-v-uq),(um,os_-v),(uW-S,os_-v-uq),(uW-S,-X+S*T*.5),(uW,-X-S*T*.5),(uW,os_-ur),(um,os_),(0,os_-ur)]
    if p.get('foot'):   # a lowercase u: the bowl is one slant that runs into the right wall's foot
        b=uW-S; f1=p.get('f1',0); D=(b-0)*T*p.get('fs',1); I=(b-S)*T*p.get('fs',1)
        u=[(0,-X+S*T*.5),(S,-X-S*T*.5),(S,-v-I+6),(b,-v+6),(b,-X+S*T*.5),(uW,-X-S*T*.5),(uW,-S*T*p.get('ff',0)),(b,0),(0,-D)]
    a,b,e=p['sp']; x=kw+a; d=outline(K)+outline(o1,dx=x)+outline(o2,dx=x); x+=W+b; d+=outline(s,dx=x); x+=sw+e; d+=outline(u,dx=x)
    cy=4-R; dy=cy-(os_-ur); cx=x+uW+math.sqrt((R+p['g'])**2-dy*dy)
    return dict(d=d,dot=disc(cx,cy,R),box=(0,-A,cx+R,A+os_),k=outline(K),foot=kw,A=A,p=p,dotc=(cx,cy),R=R)
