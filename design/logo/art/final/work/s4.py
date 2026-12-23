import math
from shoot import shoot
K='#14181b';R='#f0482a';B='#1f4fd8';Y='#ffc20e';P='#f78fb8';G='#0b6b57';C='#5b2716';W='#fff';PL='#43183b'
def c(x,y,r,f): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>'
def p(d,f,ex=''): return f'<path d="{d}" fill="{f}" {ex}/>'
def s(d,f,w): return f'<path d="{d}" fill="none" stroke="{f}" stroke-width="{w}"/>'
S=[]
def add(n,body,vb='0 0 100 100'): S.append((n,body,vb))

q=math.radians
def roto(cols,R1,R2,R3,a1,a2):
    x,y=50,50;o=c(x,y,R1,cols[0]);x+=(R1-R2)*math.cos(a1);y+=(R1-R2)*math.sin(a1);o+=c(x,y,R2,cols[1])
    x+=(R2-R3)*math.cos(a2);y+=(R2-R3)*math.sin(a2);o+=c(x,y,R3,cols[2]);return o
def lurch(t,cu,co,R0=50):
    t=q(t);x1,y1=-R0*math.cos(t),-R0*math.sin(t);x2,y2=-x1,-y1
    # horizontal through P2: other intersection (-x2,y2)
    return p(f'M{x1} {y1}L{x2} {y2}H{-x2}A{R0} {R0} 0 0 1 {x1} {y1}Z',cu)+p(f'M{x2} {y2}H{-x2}A{R0} {R0} 0 0 0 {x2} {y2}Z',co)

def tang(x1,y1,r1,x2,y2,r2):
    "hull of two circles, path"
    D=math.hypot(x2-x1,y2-y1);b=math.atan2(y2-y1,x2-x1);g=math.acos((r1-r2)/D)
    P=lambda x,y,r,t:(x+r*math.cos(t),y+r*math.sin(t))
    A=P(x1,y1,r1,b+g);Bb=P(x2,y2,r2,b+g);Cc=P(x2,y2,r2,b-g);Dd=P(x1,y1,r1,b-g)
    f=lambda q:f'{q[0]:.3f} {q[1]:.3f}'
    return f'M{f(A)}L{f(Bb)}A{r2} {r2} 0 {0 if r1>r2 else 1} 0 {f(Cc)}L{f(Dd)}A{r1} {r1} 0 1 0 {f(A)}Z'
def bird(x,hy,hr,nw,a,b,tail=34,tx=2,cut=False):
    # bowl r40 at 50,46 ; neck right edge x=90
    L=90-nw; cx=L+hr
    n=f'M{L} 46V{hy}A{hr} {hr} 0 0 1 {L+2*hr} {hy}H90V46Z'
    return p(f'M{L} 46V46H90A40 40 0 0 1 50 86A48 48 0 0 1 {tx} {tail}Z',a)+p(n,b)

HP='#f364a2'
def swing(t,col,rw=52,h=20,bar=30,tip=34,cx=78,cy=68,drop0=0):
    hole=f'M{cx} {tip}C{cx+12} {tip+12} {cx+h} {cy-14} {cx+h} {cy}A{h} {h} 0 0 1 {cx-h} {cy}C{cx-h} {cy-14} {cx-12} {tip+12} {cx} {tip}Z'
    return p(f'M0 0H150V{bar}H0Z',col)+f'<g transform="rotate({t} {cx} 10)">'+c(cx,cy,rw,col)+p(hole,W,f'transform="rotate({drop0} {cx} {cy})"')+'</g>'
def tile(dx,dy,a,b,r=36,R0=100): return p(f'M0 0H100V100H0ZM{50-r} 50a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z',a,'fill-rule="evenodd"')+c(50+dx,50+dy,r,b)

def pig(a,b,hr=17,nw=24,hy=28,tail=30,tx=2,gap=0,cv=(68,62,60,78,48)):
    L=90-nw
    A=p(f'M{tx} {tail}L{L} 46C{cv[0]} {cv[1]} {cv[2]} {cv[3]} {cv[4]} 86A47 47 0 0 1 {tx} {tail}Z',a)
    N=p(f'M{L} 46V{hy}A{hr} {hr} 0 0 1 {L+2*hr} {hy}H90V46A40 40 0 0 1 {cv[4]} 86C{cv[2]} {cv[3]} {cv[0]} {cv[1]} {L} 46Z',b)
    return A+N
def sl(a,b): return p('M33 52a52 52 0 0 1 104 0h-33a19 19 0 0 0 -38 0Z',a)+p('M0 52a52 52 0 0 0 104 0Z',b)
def tl(dx,r,a,b,gap=0): return tile(dx,dx,a,b,r).replace('<circle',(c(50+dx,50+dx,r+gap,W) if gap else '')+'<circle')
def cup2(t,cu,co,w=38,bw=35,h=82,lev=45,gap=0):
    # sides taper to tangent on round bottom; built as polygon + circle, rotated
    r=bw; cy=h/2-r
    # tangent from top corner (w,-h/2) to circle (0,cy,r)
    D=math.hypot(w,-h/2-cy);b0=math.atan2(-h/2-cy,w);g=math.acos(r/D);an=b0+g
    tx,ty=r*math.cos(an),cy+r*math.sin(an)
    d=f'M{-w} {-h/2}H{w}L{tx:.3f} {ty:.3f}A{r} {r} 0 0 1 {-tx:.3f} {ty:.3f}Z'
    i=len(S)
    return f'<clipPath id="k{i}"><path d="{d}" transform="translate(50 50) rotate({t})"/></clipPath><g clip-path="url(#k{i})"><path fill="{cu}" d="M-20 -20H120V{lev-gap/2}H-20Z"/><path fill="{co}" d="M-20 {lev+gap/2}H120V120H-20Z"/></g>'
def swing2(t,col,dc,cx=84,bar=32,rw=52,cy=70,h=22,tip=36,w=150):
    hole=f'M{cx} {tip}C{cx+11} {tip+12} {cx+h} {cy-14} {cx+h} {cy}A{h} {h} 0 0 1 {cx-h} {cy}C{cx-h} {cy-14} {cx-11} {tip+12} {cx} {tip}Z'
    return p(f'M0 0H{w}V{bar}H0Z',col)+f'<g transform="rotate({t} {cx} {bar/2})">'+c(cx,cy,rw,col)+p(hole,dc)+'</g>'

bx='-1 -2 104 104'
add('pig A',pig(B,HP,19.5,32,25,24,cv=(64,62,58,76,46)),bx)
add('pig B',pig(B,HP,18.5,30,25,27,-3,cv=(65,62,58,77,45)),'-4 -3 108 108')
add('pig C smaller beak',pig(B,HP,18,31,24,27,-3,cv=(65,62,58,77,45)),'-4 -3 108 108')
v='-3 -3 106 106'
add('cup pink/coffee',cup2(18,P,C,40,34.5,82,47),v)
add('cup pink/plum',cup2(18,P,PL,40,34.5,82,47),v)
add('cup red/coffee',cup2(18,R,C,40,34.5,82,47),v)
add('cup yellow/coffee 16',cup2(16,Y,C,41,33,82,47),v)
V='0 -12 150 150'
add('strap green',swing2(18,G,W,cx=90,h=26,bar=27,cy=69,tip=33),V)
add('strap sym',swing2(0,G,W,cx=75,h=26,bar=27,cy=69,tip=31),V)
def loop2(col,tip=76,h=34,cy=121):
    d='M4 47C42 34 82 31 114 42L187 9L198.5 36L146.8 60.5A72.5 72.5 0 1 1 57.3 71.1C42 69 27 71.5 12.5 76Z'
    return p(d,col)+p(f'M95 {tip}C80 88 {99-h} 101 {99-h} {cy}A{h} {h} 0 0 0 {99+h} {cy}C{99+h} 101 116 88 95 {tip}Z',W)
add('loop2 green',loop2(G),'0 1 201 201')
add('loop2 coffee',loop2(C),'0 1 201 201')
add('stair',p('M3 11L29 9L31 33L54 31L56 55L97 51.5C98 78 79 96.5 53 96.5C22 96.5 3 64 3 11Z',PL)+c(78.5,30,20.5,R))
add('slide',sl(K,R),'0 -16.5 137 137')
def un(a,b,s=28,g=5,H=84,up=36,rot=0):
    cn=s+2*g;Wd=2*s+cn;Ro=Wd/2;Ri=cn/2
    U=f'M0 0H{s}V{H-Ro}A{Ri} {Ri} 0 0 0 {s+cn} {H-Ro}V0H{Wd}V{H-Ro}A{Ro} {Ro} 0 0 1 0 {H-Ro}Z'
    off=s+g
    return f'<g transform="rotate({rot} 62 60)">'+f'<g transform="translate(0 {up})">'+p(U,a)+f'</g><g transform="translate({off+Wd} {H}) rotate(180)">'+p(U,b)+'</g></g>'
add('un',un(K,R),'-2 -4 129 129')
add('un green/pink',un(G,P,up=30,H=88),'-2 -4 129 129')
add('un tight tilt',un(B,Y,s=32,g=0,up=34,H=88,rot=0),'-2 -4 132 132')
w='-3 -3 122 122'
add('tile',tl(30,34,Y,K),w);add('tile more out',tl(33,35,Y,K),w)

wm=open('../../../final/wordmark.svg').read().replace('<svg','<svg width="200"')
h='<body style="margin:0;background:#fff;font:11px Helvetica;display:grid;grid-template-columns:repeat(5,330px);gap:36px;padding:20px">'
for n,b,v in S:
    sv=lambda z:f'<svg width="{z}" height="{z}" viewBox="{v}">{b}</svg>'
    h+=f'<div>{sv(210)}{sv(32)}{sv(16)}<div style="display:flex;gap:12px;align-items:center;margin-top:14px">{sv(72)}{wm}</div>{n}</div>'
shoot(h,'s4.png',1860,900)
