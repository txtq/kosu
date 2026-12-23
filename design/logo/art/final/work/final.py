"Builds 1..6.svg, N-ink.svg, N-small.svg (16 px grid) and choices.png"
import math,re
from shoot import shoot
K='#14181b';V='#f0482a';B='#1f4fd8';Y='#ffc20e';HP='#f364a2';S='#7db0ff';G='#0b6b57';C='#5b2716';PL='#43183b'
O='design/logo/art/final/'
n=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
pt=lambda q:f'{n(q[0])} {n(q[1])}'
def path(d,f,e=''): return f'<path fill="{f}"{e} d="{d}"/>'
def disc(x,y,r,f): return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{f}"/>'

def stair(a,b):
    t=math.radians(5);u=(math.cos(t),-math.sin(t));v=(math.sin(t),math.cos(t))
    go=lambda q,d,k:(q[0]+d[0]*k,q[1]+d[1]*k)
    A=(3,11);p1=go(A,u,26);p2=go(p1,v,24);p3=go(p2,u,23.5);p4=go(p3,v,24);p5=go(p4,u,41.5)
    r,g=19.6,3.6;c=go(go(p4,u,r+g),v,-(r+g))
    return path(f'M{pt(A)}L{pt(p1)}L{pt(p2)}L{pt(p3)}L{pt(p4)}L{pt(p5)}C98 78 79 96.5 53 96.5C22 96.5 3 64 3 11Z',a)+disc(*c,r,b)

def cup(a,b,gap=0,t=18,w=40,r=34.5,h=82,lev=47):
    "straight sides tangent to a round bottom, tipped by t degrees; the coffee stays level"
    cy=h/2-r;hy=-h/2-cy;D=math.hypot(w,hy);an=math.atan2(hy,w)+math.acos(r/D)
    T=math.radians(t);R=lambda x,y:(50+x*math.cos(T)-y*math.sin(T),50+x*math.sin(T)+y*math.cos(T))
    TL,TR=R(-w,-h/2),R(w,-h/2);tr=R(r*math.cos(an),cy+r*math.sin(an));tl=R(-r*math.cos(an),cy+r*math.sin(an));cc=R(0,cy)
    def left(y):
        if y<=tl[1]: k=(y-TL[1])/(tl[1]-TL[1]);return (TL[0]+k*(tl[0]-TL[0]),y),False
        return (cc[0]-math.sqrt(r*r-(y-cc[1])**2),y),True
    def right(y): k=(y-TR[1])/(tr[1]-TR[1]);return (TR[0]+k*(tr[0]-TR[0]),y)
    y1,y2=lev-gap/2,lev+gap/2
    l1,on1=left(y1);l2,on2=left(y2)
    top=f'M{pt(TL)}L{pt(TR)}L{pt(right(y1))}H{n(l1[0])}'+(f'A{n(r)} {n(r)} 0 0 1 {pt(tl)}' if on1 else '')+'Z'
    bot=f'M{pt(l2)}H{n(right(y2)[0])}L{pt(tr)}A{n(r)} {n(r)} 0 0 1 '+(pt(l2) if on2 else f'{pt(tl)}L{pt(l2)}')+'Z'
    return path(top,a)+path(bot,b)

def pigeon(a,b,gap=-.6):
    # chest: r40 round (50,46); belly and tail: r48 round (50,38); both level at (50,86)
    ty=24;tx=50-math.sqrt(48**2-(38-ty)**2)
    rim=lambda x:ty+(46-ty)*(x-tx)/(58-tx)
    ex=46;ey=38+math.sqrt(48**2-(ex-50)**2)
    bx=58-gap;fx=ex-gap*1.15;fy=38+math.sqrt(48**2-(fx-50)**2)
    body=f'M{n(tx)} {ty}L{n(bx)} {n(rim(bx))}A28 28 0 0 1 {n(fx)} {n(fy)}A48 48 0 0 1 {n(tx)} {ty}Z'
    neck=f'M58 46V25A19.5 19.5 0 0 1 97 25H90V46A40 40 0 0 1 50 86A48 48 0 0 1 {ex} {n(ey)}A28 28 0 0 0 58 46Z'
    return path(body,a)+path(neck,b)

def loop(a):
    return path('M4 47C42 34 82 31 114 42L187 9L198.5 36L146.8 60.5A72.5 72.5 0 1 1 57.3 71.1C42 69 27 71.5 12.5 76ZM95 76C80 88 65 101 65 121A34 34 0 0 0 133 121C133 101 116 88 95 76Z',a,' fill-rule="evenodd"')

def slide(a,b):
    return path('M33 52a52 52 0 0 1 104 0h-33a19 19 0 0 0 -38 0Z',a)+path('M0 52a52 52 0 0 0 104 0Z',b)

def tile(a,b,gap=0,r=34,s=31,S=100,h=50):
    d=h+s
    if not gap:
        return path(f'M0 0H{S}V{S}H0ZM{h-r} {h}a{r} {r} 0 1 0 {2*r} 0a{r} {r} 0 1 0 {-2*r} 0Z',a,' fill-rule="evenodd"')+disc(d,d,r,b)
    q=r+gap                                   # halo round the disc, cut from the tile
    e=d-math.sqrt(q*q-(S-d)**2)               # halo meets tile edge
    D=s*math.sqrt(2);m=(r*r-q*q+D*D)/(2*D);k=math.sqrt(r*r-m*m);o=math.sqrt(.5)
    i1=(h+m*o+k*o,h+m*o-k*o);i2=(i1[1],i1[0])
    return path(f'M0 0H{S}V{n(e)}A{n(q)} {n(q)} 0 0 0 {pt(i1)}A{r} {r} 0 1 0 {pt(i2)}A{n(q)} {n(q)} 0 0 0 {n(e)} {S}H0Z',a)+disc(d,d,r,b)

big={1:(stair(PL,V),'0 1.5 100 100'),2:(cup(S,K),'4.5 -3.5 100 100'),3:(pigeon(B,HP),'-.6 -4.4 100.2 100.2'),
 4:(loop(G),'0 0 202 202'),5:(slide(K,V),'-1 -17.5 139 139'),6:(tile(Y,K),'-1 -1 117 117')}
ink={1:stair(K,K),2:cup(K,K,5),3:pigeon(K,K,4.5),4:loop(K),5:slide(K,K),6:tile(K,K,5)}
# small: redrawn on a 16 px grid
sm={1:path('M1 1H5V5H8V9H15.4C15.4 13 12.4 15.6 8.6 15.6C3.6 15.6 1 10 1 1Z',PL)+disc(12.1,4.9,3.1,V),
 2:f'<g transform="translate(-.7 .5) scale(.158)">{cup(S,K,lev=47.47)}</g>',
 3:path('M.9 4.2L9 7.5A5.6 5.6 0 0 1 6.6 15A8 8 0 0 1 .9 4.2Z',B)+path('M9 7.5V4A3.4 3.4 0 0 1 15.8 4H14V8A7 7 0 0 1 6.6 15A5.6 5.6 0 0 0 9 7.5Z',HP),
 4:path('M0 3.2C3.6 2.1 6.6 2 9.2 2.8L14.8 .2L15.9 2.9L12.3 4.7A6 6 0 1 1 4.6 5.4C3.2 5.2 2 5.4 .8 5.9ZM7.9 6.4C6.3 7.4 5.3 8.4 5.3 9.9A2.7 2.7 0 0 0 10.7 9.9C10.7 8.4 9.6 7.3 7.9 6.4Z',G,' fill-rule="evenodd"'),
 5:path('M4 8a6 6 0 0 1 12 0h-4a2 2 0 0 0 -4 0Z',K)+path('M0 8a6 6 0 0 0 12 0Z',V),
 6:path('M0 0H13V13H0ZM2 6.5a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z',Y,' fill-rule="evenodd"')+disc(11.4,11.4,4.6,K)}
lab={1:'a cup with stairs going down inside',2:'a tipping cup, coffee level',3:'a pigeon made of a cup and an arch',4:'a line loops and leaves a drop',5:'a tunnel over a cup',6:'a round slipping out of a tile'}
def svg(b,v,l): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{v}" role="img" aria-label="{l}">{b}</svg>\n'
for i in big:
    open(f'{O}{i}.svg','w').write(svg(big[i][0],big[i][1],lab[i]))
    open(f'{O}{i}-ink.svg','w').write(svg(ink[i],big[i][1],lab[i]))
    open(f'{O}{i}-small.svg','w').write(svg(sm[i],'0 0 16 16',lab[i]))
rd=lambda f:open(O+f).read()
wm=open('design/logo/final/wordmark.svg').read()
sz=lambda s,w:s.replace('<svg',f'<svg width="{w}" height="{w}"',1)
if __name__=='__main__':
    # working proof
    h='<body style="margin:20px;background:#fff">'
    for i in big:
        row=''.join(sz(rd(f),w) for f,w in((f'{i}.svg',210),(f'{i}-ink.svg',210),(f'{i}.svg',32),(f'{i}-small.svg',32),(f'{i}.svg',16),(f'{i}-small.svg',16),(f'{i}-ink.svg',16)))
        z=f'<span style="display:inline-block;zoom:6;image-rendering:pixelated"></span>'
        h+=f'<div style="display:flex;gap:26px;align-items:center;margin-bottom:22px">{row}</div>'
    shoot(h,'proof.png',820,900,2)
    # owner's sheet, 900 css px at 2x = 1800 px
    wsvg=wm.replace('<svg','<svg width="172"',1)
    h='''<style>body{margin:0;background:#fff;width:900px;padding:44px 0 20px;display:grid;grid-template-columns:1fr 1fr;font:700 15px Helvetica,Arial;color:#14181b}
.c{position:relative;height:446px;padding:0 0 0 88px;box-sizing:border-box}.n{position:absolute;left:48px;top:6px}
.c>svg{height:240px}.k{display:flex;align-items:center;gap:13px;margin-top:44px}.t{position:absolute;right:36px;top:209px;width:58px;height:27px;background:#e3e7ea;border-radius:7px 7px 0 0;padding:5px 6px 0;box-sizing:border-box}
.t div{background:#fff;height:22px;border-radius:5px 5px 0 0;padding:3px 0 0 6px;box-sizing:border-box}svg{display:block}</style>'''
    lk={1:58,2:58,3:60,4:60,5:70,6:54};lg={1:236,2:240,3:246,4:240,5:262,6:220}
    for i in big:
        h+=f'<div class="c"><div class="n">{i}</div>{sz(rd(f"{i}.svg"),lg[i])}<div class="k">{sz(rd(f"{i}.svg"),lk[i])}{wsvg}</div><div class="t"><div>{sz(rd(f"{i}-small.svg"),16)}</div></div></div>'
    shoot(h,O+'choices.png',900,800,2)
