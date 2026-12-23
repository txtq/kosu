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
bx='-3 -4 108 108'
add('p1 base',pig(B,HP),bx)
add('p2 head 18 nw 28',pig(B,HP,18,28,26,26),bx)
add('p3 fat neck 32',pig(B,HP,19.5,32,25,24,cv=(64,62,58,76,46)),bx)
add('p4 tail long',pig(B,HP,18,29,26,30,-8,cv=(66,62,58,78,46)),'-10 -8 116 116')
add('p5 ink/verm',pig(PL,R,18,28,26,26),bx)
add('p6 blue/green',pig(B,G,18,28,26,26),bx)
def cup2(t,cu,co,w=38,bw=35,h=82,lev=45,gap=0):
    # sides taper to tangent on round bottom; built as polygon + circle, rotated
    r=bw; cy=h/2-r
    # tangent from top corner (w,-h/2) to circle (0,cy,r)
    D=math.hypot(w,-h/2-cy);b0=math.atan2(-h/2-cy,w);g=math.acos(r/D);an=b0+g
    tx,ty=r*math.cos(an),cy+r*math.sin(an)
    d=f'M{-w} {-h/2}H{w}L{tx:.3f} {ty:.3f}A{r} {r} 0 0 1 {-tx:.3f} {ty:.3f}Z'
    i=len(S)
    return f'<clipPath id="k{i}"><path d="{d}" transform="translate(50 50) rotate({t})"/></clipPath><g clip-path="url(#k{i})"><path fill="{cu}" d="M-20 -20H120V{lev-gap/2}H-20Z"/><path fill="{co}" d="M-20 {lev+gap/2}H120V120H-20Z"/></g>'
v='-4 -4 108 108'
add('l1',cup2(18,P,PL),v)
add('l2 low coffee',cup2(18,P,PL,lev=52),v)
add('l3 wider',cup2(20,P,PL,46,36,78,48),v)
add('l4 wide taper',cup2(16,R,C,46,31,82,46),v)
add('l5 lean 24',cup2(24,R,PL,43,34,80,48),v)
add('l6 green coffee',cup2(20,G,C,46,36,78,48),v)
add('l7 yellow',cup2(20,Y,C,46,36,78,48),v)
add('l8 cobalt/ink',cup2(20,'#8fb6ff',K,46,36,78,48),v)
add('l9 ink gap',cup2(20,K,K,46,36,78,48,5),v)
V='-3 -14 156 156'
add('s1 swing red',swing(14,R,cx=84,bar=28),V)
def swing2(t,col,dc,cx=84,bar=32,rw=52,cy=70,h=22,tip=36,w=150):
    hole=f'M{cx} {tip}C{cx+11} {tip+12} {cx+h} {cy-14} {cx+h} {cy}A{h} {h} 0 0 1 {cx-h} {cy}C{cx-h} {cy-14} {cx-11} {tip+12} {cx} {tip}Z'
    return p(f'M0 0H{w}V{bar}H0Z',col)+f'<g transform="rotate({t} {cx} {bar/2})">'+c(cx,cy,rw,col)+p(hole,dc)+'</g>'
add('s2 swing 20 bigger drop',swing2(20,R,W,cx=92,h=25),V)
add('s3 coffee',swing2(20,C,W,cx=92,h=25),V)
add('s4 yellow/coffee',swing2(20,Y,C,cx=92,h=25),V)
add('s5 green/pink',swing2(20,G,W,cx=92,h=25),V)
add('s6 red/coffee',swing2(20,R,C,cx=92,h=25),V)
add('s7 thin bar',swing2(20,G,W,cx=92,h=26,bar=26),V)
def loopx(col,dc=W):
    d='M4 45C44 33 84 31 114 41L187 10L197 34L146.8 59.4A72.5 72.5 0 1 1 57.3 71.1C42 69 27 71.5 12 75Z'
    return p(d,col)+p('M96 81C78 91 68 103 68 118A31 31 0 0 0 130 118C130 102 118 90 96 81Z',dc)
add('loop orig green',loopx(G),'0 1 201 201')
add('loop orig red',loopx(R),'0 1 201 201')
def st(a,b,r=20,x=77,y=31): return p('M4 12L29 10L31 34L53 32L55 56L96 52.5C96 79 77 96 52 96C21 96 4 62 4 12Z',a)+c(x,y,r,b)
add('st1',st(PL,R)); 
add('st2 smoother',p('M3 11L29 9L31 33L54 31L56 55L97 51.5C98 78 79 96.5 53 96.5C22 96.5 3 64 3 11Z',PL)+c(78.5,30,20.5,R))
add('st3 rounder bowl',p('M3 12L29 10L31 34L54 32L56 56L97 52.5C96 78 77 97 50 97C22 97 4 74 3 46Z',PL)+c(78.5,31,20.5,R))
add('st4 green/yellow',p('M3 11L29 9L31 33L54 31L56 55L97 51.5C98 78 79 96.5 53 96.5C22 96.5 3 64 3 11Z',G)+c(78.5,30,20.5,Y))
def sl(a,b): return p('M33 52a52 52 0 0 1 104 0h-33a19 19 0 0 0 -38 0Z',a)+p('M0 52a52 52 0 0 0 104 0Z',b)
z='-3 -19 143 143'
add('sl1',sl(K,R),z);add('sl2 yellow',sl(K,Y),z);add('sl3 green/red',sl(G,R),z);add('sl4 coffee/pink',sl(C,P),z);add('sl5 blue/yel',sl(B,Y),z)
def tl(dx,r,a,b,gap=0): return tile(dx,dx,a,b,r).replace('<circle',(c(50+dx,50+dx,r+gap,W) if gap else '')+'<circle')
w='-6 -6 124 124'
add('t1',tl(24,36,Y,K),w);add('t2 fatter',tl(30,34,Y,K),w);add('t3 r38',tl(26,38,Y,K),w);add('t4 kiss',tl(34,32,Y,K),w);add('t5 ink',tl(28,35,K,K,4),w);add('t6 grn/coffee',tl(28,35,'#4fc3a1',C),w);add('t7 pink',tl(28,35,P,K),w)
wm=open('../../../final/wordmark.svg').read()
h='<body style="margin:0;background:#fff;font:11px Helvetica;display:grid;grid-template-columns:repeat(7,220px);gap:26px;padding:20px">'
for n,b,v in S:
    sv=lambda z:f'<svg width="{z}" height="{z}" viewBox="{v}">{b}</svg>'
    h+=f'<div>{sv(200)}<div style="display:flex;gap:10px;align-items:center;margin-top:8px">{sv(32)}{sv(16)}{n}</div></div>'
shoot(h,'s3.png',1760,900)
