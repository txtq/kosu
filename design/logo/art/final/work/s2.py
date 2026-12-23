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
add('pig short',bird(0,28,16,22,B,P),'0 -5 104 104')
add('pig small head',bird(0,26,15,20,'#5b7fd6',R),'0 -5 104 104')
add('pig bigger head',bird(0,28,20,28,B,P),'0 -5 106 106')
add('pig tail up',bird(0,28,17,24,B,P,tail=26,tx=-4),'-5 -8 110 110')
add('pig grey/green',bird(0,28,17,24,'#8f9bb3',G,tail=30),'0 -5 104 104')
add('pig ink/pink',bird(0,28,17,24,K,'#f364a2',tail=30),'0 -5 104 104')
add('pig cut neck diag',p('M2 30L66 46C68 62 60 78 48 86A47 47 0 0 1 2 30Z',B)+p('M66 46V28A17 17 0 0 1 100 28H90V46A40 40 0 0 1 48 86C60 78 68 62 66 46Z','#f364a2'),'0 -5 104 104')
def strap(rot,col,drop='A',bar=33):
    d='M27 0H113V33H113A52 52 0 1 1 27 33Z'
    return f'<path fill="{col}" d="M0 0H140V{bar}H0Z"/>'
# strap swinging: ring centre (70,66)
def swing(t,col,rw=52,h=20,bar=30,tip=34,cx=78,cy=68,drop0=0):
    hole=f'M{cx} {tip}C{cx+12} {tip+12} {cx+h} {cy-14} {cx+h} {cy}A{h} {h} 0 0 1 {cx-h} {cy}C{cx-h} {cy-14} {cx-12} {tip+12} {cx} {tip}Z'
    return p(f'M0 0H150V{bar}H0Z',col)+f'<g transform="rotate({t} {cx} 10)">'+c(cx,cy,rw,col)+p(hole,W,f'transform="rotate({drop0} {cx} {cy})"')+'</g>'
add('strap still',swing(0,B,cx=75),'0 -12 150 150')
add('strap swing 14',swing(14,B,cx=84,bar=28),'0 -12 150 150')
add('strap swing 22, drop plumb',swing(22,B,cx=92,bar=28,drop0=-22,tip=38),'0 -12 150 150')
add('strap short bar',p('M22 0H128V28H22Z',G)+swing(0,G,cx=75,bar=0),'0 -12 150 150')
# lurching cups
def cup(t,cu,co,w=34,bw=24,h=78,r=16,lev=44):
    d=f'M{-w} {-h/2}H{w}L{bw} {h/2-r}A{r} {r} 0 0 1 {bw-r} {h/2}H{-bw+r}A{r} {r} 0 0 1 {-bw} {h/2-r}Z'
    i=len(S)
    return f'<clipPath id="k{i}"><path d="{d}" transform="translate(50 50) rotate({t})"/></clipPath><g clip-path="url(#k{i})"><path fill="{cu}" d="M-9 -9H110V110H-9Z"/><path fill="{co}" d="M-9 {lev}H110V110H-9Z"/></g>'
add('lurch paper cup',cup(16,R,C))
add('lurch round cup',cup(18,P,PL,38,36,80,36,46))
add('lurch round cup Y',cup(-18,Y,K,40,38,84,38,42))
add('lurch bowl deep',lurch(24,P,PL),'-52 -40 104 104')
add('lurch bowl 30',lurch(-26,'#f0482a','#43183b'),'-52 -40 104 104')
# cup from above / train
add('oncoming 1',p(tang(60,60,38,20,20,16),K)+c(60,60,27,Y))
add('oncoming 2 flat',p(tang(56,60,40,28,14,10),R)+c(56,60,29,C))
add('oncoming 3 long',p(tang(66,66,32,12,12,10),K)+c(66,66,22,R))
add('oncoming 4',p(tang(40,62,37,84,16,14),B)+c(40,62,26,Y))
add('oncoming 5 capsule',p(tang(66,66,32,33,33,31.9),R)+c(66,66,22,C))
add('oncoming 6 from top',p(tang(50,60,39,50,12,12),K)+c(50,60,28,R))
# tile and disc
def tile(dx,dy,a,b,r=36,R0=100): return p(f'M0 0H100V100H0ZM{50-r} 50a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z',a,'fill-rule="evenodd"')+c(50+dx,50+dy,r,b)
add('tile roll',tile(26,0,Y,K),'0 -6 112 112')
add('tile roll diag',tile(24,24,Y,K),'0 0 112 112')
add('tile roll down pink/coffee',tile(0,28,P,C),'-7 0 114 114')
add('tile rolls far',tile(44,0,Y,K,32),'0 -15 128 128')
add('nest pink',roto((R,P,C),49,34,18,q(90),q(90)))
add('nest green',roto((G,Y,R),49,34,18,q(90),q(90)))
# same piece turned
add('turned exact',p('M0 48H100V98H72V74A20 20 0 0 0 32 74V98H0Z',G)+p('M32 2H72V26A20 20 0 0 1 32 26Z',R))
add('turned beside',p('M0 20H62V80H51V51A20 20 0 0 0 11 51V80H0Z',K)+p('M66 20H106V49A20 20 0 0 1 66 49Z',R),'0 -2 106 106')
wm=open('../../../final/wordmark.svg').read()
h='<body style="margin:0;background:#fff;font:11px Helvetica;display:grid;grid-template-columns:repeat(7,220px);gap:26px;padding:20px">'
for n,b,v in S:
    sv=lambda z:f'<svg width="{z}" height="{z}" viewBox="{v}">{b}</svg>'
    h+=f'<div>{sv(180)}<div style="display:flex;gap:10px;align-items:center;margin-top:8px">{sv(32)}{sv(16)}{n}</div></div>'
shoot(h,'s2.png',1760,900)
