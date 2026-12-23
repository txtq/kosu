"""3. The block: narrow streets between the letters, wider avenues inside them, and a ball the size of the o's hole."""
from lib import *
sq=math.sqrt
def word(**o):
    p=dict(g=12,a=18,sw=34,A=-38,r=52,h=18,waist=30,sW=88,uW=88,blunt=9,wd=20,cr=44,rs=9,pr=18,uf=26); p.update(o)
    g,a,sw,A,r,h=(p[k] for k in('g','a','sw','A','r','h')); B=r+g; ox=sw+p['waist']+B; f=F
    c=lambda y: sq(max(0,B*B-(y-50)**2))
    b=p['blunt']; tx=ox-c(b)
    y1=p.get('ka',42); 
    k=f"M0 {f(A)}H{f(sw)}V{y1}L{f(sw+p['wd'])} 0H{f(tx)}V{f(b)}A{f(B)} {f(B)} 0 0 0 {f(tx)} {f(100-b)}V100H{f(sw+p['wd'])}L{f(sw)} {100-y1}V100H0Z"
    o_=disc(ox,50,r)+hole(ox,50,h)
    # s: round where the letter turns, its lower end follows the o
    L=ox+r+p.get('so',6); Rr=L+p['sW']; q=p['cr']; bar=(104-2*a)/3; t=-2; y=[t+bar,t+bar+a,t+2*bar+a,t+2*bar+2*a]; e=a/2
    il=L+p.get('sv',36); ir=Rr-p.get('sv',36)
    xl=lambda yy: ox+c(yy)
    q1=p.get('cq',(y[2]-t)/2); 
    s=(f"M{f(L+q1)} {t}H{f(Rr-3)}V{f(y[0])}H{f(il+e)}A{f(e)} {f(e)} 0 0 0 {f(il+e)} {f(y[1])}H{f(Rr-q1)}A{f(q1)} {f(q1)} 0 0 1 {f(Rr)} {f(y[1]+q1)}V{f(102-q1)}A{f(q1)} {f(q1)} 0 0 1 {f(Rr-q1)} 102"
       f"H{f(xl(102-b))}V{f(102-b)}A{f(B)} {f(B)} 0 0 0 {f(xl(y[3]))} {f(y[3])}H{f(ir-e)}A{f(e)} {f(e)} 0 0 0 {f(ir-e)} {f(y[2])}H{f(L+q1)}A{f(q1)} {f(q1)} 0 0 1 {f(L)} {f(y[2]-q1)}V{f(t+q1)}A{f(q1)} {f(q1)} 0 0 1 {f(L+q1)} {t}Z")
    U=Rr+g; V=U+p['uW']; R=p['uW']/2; ua=p.get('ua',20); us=(p['uW']-ua)/2; bt=102-p['uf']-ua/2
    u=f"M{f(U)} 0H{f(U+us)}V{f(bt)}A{f(ua/2)} {f(ua/2)} 0 0 0 {f(V-us)} {f(bt)}V0H{f(V)}V{f(102-R)}A{f(R)} {f(R)} 0 0 1 {f(U)} {f(102-R)}Z"
    pr=p['pr']; cy=101-pr; dd=R+g+pr; cx=U+R+sq(dd*dd-(cy-(102-R))**2)
    return dict(d=k+o_+s+u,dot=disc(cx,cy,pr),box=(0,A,cx+pr,102-A),k=k,o=(ox,50),dotc=(cx,cy),pr=pr,tx=tx,A=A,p=p,parts=(k,o_,s,u))
