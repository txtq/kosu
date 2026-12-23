from lib import *
def st(polys,sw,dot,W,n):
    b=''.join(f'<path d="M{"L".join("%.0f %.0f"%p for p in q[0])}{"Z" if q[1] else ""}" fill="none" stroke="{INK}" stroke-width="{sw}" stroke-linejoin="miter" stroke-miterlimit="9"/>' for q in polys)
    v=f'viewBox="-10 -830 {W} 900"'
    x,y,r=dot; g=b+f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'
    return f'<div style="padding:20px 30px"><svg {v} height=230>{g}</svg><div style="display:flex;gap:30px;align-items:end"><svg {v} height=48>{g}</svg><svg {v} height=24>{g}</svg>{n}</div></div>'
def sh(p,dx): return [(x+dx,y) for x,y in p]
T=T29; out=[]
S=126;h=S/2
def poly(p,f=1): return f'<path fill="{INK}" d="'+''.join('M'+'L'.join('%.0f %.0f'%q for q in c)+'Z' for c in p)+'" fill-rule="evenodd"/>'
def show(cs,dot,W,n):
    g=''.join(poly([[(x+dx,y) for x,y in q] for q in c]) for c,dx in cs)+f'<circle cx="{dot[0]}" cy="{dot[1]}" r="{dot[2]}" fill="{INK}"/>'
    v=f'viewBox="-10 -830 {W} 900"'
    return f'<div style="padding:20px 30px"><svg {v} height=230>{g}</svg><div style="display:flex;gap:30px;align-items:end;margin-top:8px"><svg {v} height=48>{g}</svg><svg {v} height=24>{g}</svg><svg {v} height=17>{g}</svg>{n}</div></div>'
X=560;A=800
K=[[(0,-A+S*T),(S,-A),(S,-370),(240,-X),(390,-X),(238,-296),(400,0),(250,0),(S,-226),(S,0),(0,0)]]
def bx(W,c,S,Sh,ci,both=0):
    # box with upper-left and lower-right taken off on the slant; ci same for the counter
    o=[(0,-X+c*T),(c,-X),(W,-X),(W,-c*T),(W-c,0),(0,0)]
    if both: o=[(0,-X+c*T),(c,-X),(W-c,-X),(W,-X+c*T),(W,-c*T),(W-c,0),(c,0),(0,-c*T)]
    i=[(S,-X+Sh+ci*T),(S+ci,-X+Sh),(W-S,-X+Sh),(W-S,-Sh-ci*T),(W-S-ci,-Sh),(S,-Sh)]
    if both: i=[(S,-X+Sh+ci*T),(S+ci,-X+Sh),(W-S-ci,-X+Sh),(W-S,-X+Sh+ci*T),(W-S,-Sh-ci*T),(W-S-ci,-Sh),(S+ci,-Sh),(S,-Sh-ci*T)]
    return [o,i]
# a: one direction of cut only
def word(W,c,ci,n,Sh=112,R=92,both=0,mode=0):
    O=bx(W,c,S,Sh,ci,both)
    b=(X-3*Sh)/2
    y1=-X+Sh; y2=y1+b; y3=y2+Sh; y4=y3+b
    if mode==0: s=[[(0,-X+c*T),(c,-X),(W-10,-X),(W-10,y1),(S+ci,y1),(S,y1+ci*T),(S,y2),(W,y2),(W,-c*T),(W-c,0),(0,0),(0,y4),(W-S-ci,y4),(W-S,y4-ci*T),(W-S,y3),(0,y3)]]
    else: # straight falling spine
        s=[[(0,-X+c*T),(c,-X),(W-10,-X),(W-10,-X+150-S*T*0),(W-10-S,-X+150+S*T),(W-10-S,y1),(S+ci,y1),(S,y1+ci*T),(S,-X+215),(W,-X+215+(W-S)*T*1.0),(W,-c*T),(W-c,0),(0,0),(0,-150),(S,-150-S*T),(S,y4),(W-S-ci,y4),(W-S,y4-ci*T),(W-S,-215+0),(0,-215-(W-S)*T)]]
    u=[[(0,-X+S*T*.5),(S,-X-S*T*.5),(S,-Sh),(W-S-ci,-Sh),(W-S,-Sh-ci*T),(W-S,-X+S*T*.5),(W,-X-S*T*.5),(W,-c*T),(W-c,0),(0,0)]]
    if both: u=[[(0,-X+S*T*.5),(S,-X-S*T*.5),(S,-Sh-ci*T),(S+ci,-Sh),(W-S-ci,-Sh),(W-S,-Sh-ci*T),(W-S,-X+S*T*.5),(W,-X-S*T*.5),(W,-c*T),(W-c,0),(c,0),(0,-c*T)]]
    g=50; x1=400+34; x2=x1+W+g; x3=x2+W+g+6
    q=40+R; # dot against the slanted corner
    cx=x3+W+R+10
    return show([(K,0),(O,x1),(s,x2),(u,x3)],(cx,-R,R),cx+R+20,n)
h=''.join([word(370,120,40,'A one-way cuts, small'),word(370,200,90,'B one-way cuts, deep'),word(370,244,118,'C one-way, full'),word(370,120,40,'D all corners',both=1),word(370,185,59,'E all corners, roofs',both=1),word(370,170,70,'F one-way, falling spine',mode=1)])
# G: parallelograms: every bar on the slant
W=360;Sh=122; r=W*T
def par(W): 
    lo=70
    o=[(0,-X+r-lo),(W,-X-lo),(W,-r+lo),(0,lo)]; i=[(S,-X+r-lo-S*T+Sh),(W-S,-X-lo+S*T+Sh),(W-S,-r+lo+S*T-Sh),(S,lo-S*T-Sh)]
    return [o,i]
lo=70
u=[[(0,-X+r-lo-20),(S,-X+r-lo-20-S*T),(S,lo-S*T-Sh),(W-S,-r+lo+S*T-Sh),(W-S,-X-lo+S*T),(W,-X-lo),(W,-r+lo),(0,lo)]]
t0=-X+r-lo; bt=lo; H=bt-t0; q=(H-3*Sh)/2
f=lambda y,x:(x,y-x*T)
s=[[f(t0,0),f(t0,W),f(t0+Sh+10,W),f(t0+Sh+10,W-S+0),f(t0+Sh,W-S),f(t0+Sh,S),f(t0+Sh+q,S),f(t0+Sh+q,W),f(bt,W),f(bt,0),f(bt-Sh-10,0),f(bt-Sh,S),f(bt-Sh,W-S),f(bt-Sh-q,W-S),f(bt-Sh-q,0)]]
K2=[[(0,-A+S*T),(S,-A),(S,-370),(240,-X+30),(390,-X-55),(240,-296),(400,-50),(260,30),(S,-206),(S,-S*T+lo*.5),(0,lo*.5)]]
h+=show([(K2,0),(par(W),424),(s,424+W+46),(u,424+2*W+96)],(424+3*W+96+100,-92,92),424+3*W+96+220,'G every bar on the slant')
shoot(f'<div style="display:grid;grid-template-columns:1fr 1fr">{h}</div>','rough1.png',1500,500)
