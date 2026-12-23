import math
from shoot import shoot
K='#14181b';R='#f0482a';B='#1f4fd8';Y='#ffc20e';P='#f78fb8';G='#0b6b57';C='#5b2716';W='#fff';PL='#43183b'
def c(x,y,r,f): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>'
def p(d,f,ex=''): return f'<path d="{d}" fill="{f}" {ex}/>'
def s(d,f,w): return f'<path d="{d}" fill="none" stroke="{f}" stroke-width="{w}"/>'
S=[]
def add(n,body,vb='0 0 100 100'): S.append((n,body,vb))
# stair cups
add('stair a: true half-round',p('M4 14H30V36H52V58H96A46 40 0 0 1 4 50Z',PL)+c(76,36,20,R))
add('stair b: tilted cut',p('M4 12L29 10L31 34L53 32L55 56L96 52.5C96 79 77 96 52 96C21 96 4 62 4 12Z',PL)+c(77,31,20,R))
add('stair c: blue/yellow',p('M4 12L29 10L31 34L53 32L55 56L96 52.5C96 79 77 96 52 96C21 96 4 62 4 12Z',B)+c(77,31,20,Y))
# slide
add('slide',p('M33 52a52 52 0 0 1 104 0h-33a19 19 0 0 0 -38 0Z',K)+p('M0 52a52 52 0 0 0 104 0Z',R),'0 -16 137 137')
add('slide steep: arch taller',p('M33 60V52a52 52 0 0 1 104 0V60h-33V52a19 19 0 0 0 -38 0V60Z',K)+p('M0 60a52 52 0 0 0 104 0Z',R),'0 -12 137 137')
# pigeon
bird=lambda a,b:p('M66 46V22A18 18 0 0 1 102 22H90V46A40 40 0 0 1 50 86A47 47 0 0 1 2 34Z',a)+(p('M66 46V22A18 18 0 0 1 102 22H90V46Z',b) if b else '')
add('pigeon 1 exact',bird(B,P),'0 -5 104 104')
add('pigeon 2: neck wedge',p('M2 34L64 46C64 62 60 76 50 86A47 47 0 0 1 2 34Z',B)+p('M68 46V22A18 18 0 0 1 104 22H92V46A42 42 0 0 1 56 87C65 76 68 62 68 46Z',P),'0 -5 106 106')
add('pigeon 3: one piece',bird(K,None),'0 -5 104 104')
add('pigeon 4: head disc in cup',p('M2 40H98A48 48 0 0 1 2 40Z',B)+p('M56 40V26A20 20 0 0 1 96 26H82V40Z',P),'0 -8 100 100')
# loop constant width
def loop(rot,col,w=33,r=35.5,tail=''):
    return f'<g transform="rotate({rot} 100 110)">'+tail+'</g>'
r=36;d=r/math.sin(math.radians(62));Xy=110-d
def loopd(h,ex):
    a=math.radians(h);d=r/math.sin(a);X=(100,110-d)
    # tangent pts
    tx=r*math.cos(a);ty=r*math.sin(a)
    TL=(100-tx,110-ty);TR=(100+tx,110-ty)
    dirL=(-math.sin(a),-math.cos(a))
    e1=(X[0]+dirL[0]*ex,X[1]+dirL[1]*ex);e2=(X[0]-dirL[0]*ex,X[1]+dirL[1]*ex)
    return X,TL,TR,e1,e2
for h,rot in((62,-14),(72,-18)):
    X,TL,TR,e1,e2=loopd(h,30)
    dd=f'M{e1[0]-45} {e1[1]-8}Q{e1[0]} {e1[1]-8} {X[0]} {X[1]}L{TR[0]} {TR[1]}A{r} {r} 0 1 1 {TL[0]} {TL[1]}L{X[0]} {X[1]}L{e2[0]+30} {e2[1]-16}'
    add(f'loop const {h}',f'<g transform="rotate({rot} 100 100)">'+s(dd,B,34)+'</g>','0 10 200 200')
add('strap: bar + drop hole',p('M0 0H140V33H113A52 52 0 1 1 27 33H0Z M70 34C82 46 90 54 90 66A20 20 0 0 1 50 66C50 54 58 46 70 34Z',B,'fill-rule="evenodd"'),'0 -10 140 140')
# rotorelief
def roto(cols,R1,R2,R3,a1,a2):
    x,y=50,50;o=c(x,y,R1,cols[0]);x+=(R1-R2)*math.cos(a1);y+=(R1-R2)*math.sin(a1);o+=c(x,y,R2,cols[1])
    x+=(R2-R3)*math.cos(a2);y+=(R2-R3)*math.sin(a2);o+=c(x,y,R3,cols[2]);return o
q=math.radians
add('tunnel all down',roto((K,R,W),49,33,16,q(90),q(90)))
add('tunnel bends 1',roto((K,R,W),49,33,16,q(130),q(-20)))
add('tunnel bends 2',roto((R,K,W),49,34,15,q(60),q(200)))
add('tunnel bends 3, not tangent',roto((K,Y,W),49,34,17,q(140),q(0)))
add('tunnel ink',roto((K,W,K),49,33,17,q(130),q(-20)))
# lurch half-disc
def lurch(t,cu,co,R0=50):
    t=q(t);x1,y1=-R0*math.cos(t),-R0*math.sin(t);x2,y2=-x1,-y1
    # horizontal through P2: other intersection (-x2,y2)
    return p(f'M{x1} {y1}L{x2} {y2}H{-x2}A{R0} {R0} 0 0 1 {x1} {y1}Z',cu)+p(f'M{x2} {y2}H{-x2}A{R0} {R0} 0 0 0 {x2} {y2}Z',co)
add('lurch 16',lurch(16,P,PL),'-52 -40 104 104')
add('lurch 22',lurch(22,Y,C),'-52 -40 104 104')
add('lurch cup',f'<path d="M22 8L92 24L78 74A24 24 0 0 1 50 92A24 24 0 0 1 14 60Z" fill="{R}"/>')
add('window lurch',f'<clipPath id="w"><rect x="14" y="8" width="72" height="84" rx="20" transform="rotate(9 50 50)"/></clipPath><g clip-path="url(#w)"><path fill="{Y}" d="M-9 -9H110V110H-9Z"/><path fill="{K}" d="M-9 48H110V110H-9Z"/></g>')
# platform edge bowl
add('platform edge',p('M0 24H100V42H0Z',Y)+p('M8 42H72A32 32 0 0 1 8 42Z',K),'0 0 100 100')
add('edge + bowl big',p('M0 14H100V34H0Z',Y)+p('M4 34H82A39 39 0 0 1 4 34Z',K))
# tossed u.
add('tossed u.',f'<g transform="rotate(35 50 50)">'+p('M14 14H42V52A9 9 0 0 0 60 52V34H88V52A37 37 0 0 1 14 52Z',R)+c(74,12,14,K)+'</g>','-6 -8 112 112')
# two tunnels one cup
add('tunnels/cup 1',p('M0 0H100V100H0Z',R)+p('M0 100V46A34 46 0 0 1 0 0H0A36 60 0 0 1 36 60V100Z M100 100V60 A36 60 0 0 0 100 0V0 H100A36 60 0 0 0 64 60V100Z',K))
add('tunnels/cup 2 arches',p('M2 96V40A22 22 0 0 1 46 40V96Z',K)+p('M54 96V40A22 22 0 0 1 98 40V96Z',K)+c(24,40,10,Y))
add('arch holds disc',p('M4 96V50A46 46 0 0 1 96 50V96H68V50A18 18 0 0 0 32 50V96Z',G)+c(50,78,18,R))
add('dip',p('M0 26H31V46A19 19 0 0 0 69 46V26H100V54H97A48 48 0 0 1 3 54H0Z',B)+c(50,26,19,R))
add('arrive tidy',p('M2 98V50A48 48 0 1 1 50 98A48 48 0 0 1 30 94V98Z',K)+c(56,54,26,Y))
wm=open('../../../final/wordmark.svg').read()
h='<body style="margin:0;background:#fff;font:11px Helvetica;display:grid;grid-template-columns:repeat(7,220px);gap:26px;padding:20px">'
for n,b,v in S:
    sv=lambda z:f'<svg width="{z}" height="{z}" viewBox="{v}">{b}</svg>'
    h+=f'<div>{sv(180)}<div style="display:flex;gap:10px;align-items:center;margin-top:8px">{sv(32)}{sv(16)}{n}</div></div>'
shoot(h,'s1.png',1760,900)
