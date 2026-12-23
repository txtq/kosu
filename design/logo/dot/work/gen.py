"""Draws kosu. from numbers. Baseline y=0, up is minus. Every letter is a list of (cmd, points); the dot keeps a clear ring and whatever stands in the ring gives way."""
import math,json,sys
f=lambda v:(('%.1f'%v).rstrip('0').rstrip('.') or '0').replace('-0','0') if abs(v)<.05 else ('%.1f'%v).rstrip('0').rstrip('.')
def path(segs,dx=0,dy=0,s=1):
    out='';
    for c,*p in segs:
        if c=='A': r,sw,x,y=p; out+=f'A{f(r*s)} {f(r*s)} 0 0 {sw} {f((x+dx)*s)} {f((y+dy)*s)}'
        elif c=='Z': out+='Z'
        else: out+=c+' '.join(f((v+(dx if i%2==0 else dy))*s) for i,v in enumerate(p))
    return out
def disc(cx,cy,r): return [('M',cx-r,cy),('A',r,1,cx+r,cy),('A',r,1,cx-r,cy),('Z',)]
def bez(p,t):
    a,b,c,d=p; m=lambda u,v:(u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t)
    ab,bc,cd=m(a,b),m(b,c),m(c,d); x,y=m(ab,bc),m(bc,cd); z=m(x,y); return (a,ab,x,z),(z,y,cd,d)
def hit(p,cx,cy,r):
    # first t at which the curve enters the circle
    g=lambda t:math.hypot(bez(p,t)[0][3][0]-cx,bez(p,t)[0][3][1]-cy)-r
    n=400
    for i in range(n):
        if g(i/n)*g((i+1)/n)<=0:
            lo,hi=i/n,(i+1)/n
            for _ in range(50):
                m=(lo+hi)/2; lo,hi=(m,hi) if g(lo)*g(m)>0 else (lo,m)
            return lo
P=dict(X=544,A=804,S=158,os=12,R=126,ring=54,cx=76,ow=576,uw=470,hole=248,ok=.575,slant=1)
T=math.tan(math.radians(29))
def K(p):
    S,X,A=p['S'],p['X'],p['A']; aw,lw=p.get('aw',178),p.get('lw',179); top=p.get('top',270); foot=p.get('foot',486); sl=S*T if p['slant'] else 0
    ay=-X+(top-S)/T                       # arm meets stem
    ly=-(foot-lw-S)/T                     # leg meets stem
    # crotch: arm right edge x=top+aw-T*(y+X), leg right edge x=foot+T*y
    y=(top+aw-T*X-foot)/(2*T); x=foot+T*y
    return [('M',0,-A+sl),('L',S,-A),('L',S,ay),('L',top,-X),('L',top+aw,-X),('L',x,y),('L',foot,0),('L',foot-lw,0),('L',S,ly),('L',S,0),('L',0,0),('Z',)],foot
def O(p):
    w,X,o=p['ow'],p['X'],p['os']; k=p.get('ok',.56); a,b=w/2,(X+2*o)/2; cx,cy=a,-X/2; r=p.get('hole',250)/2
    return [('M',cx,cy-b),('C',cx+a*k,cy-b,cx+a,cy-b*k,cx+a,cy),('C',cx+a,cy+b*k,cx+a*k,cy+b,cx,cy+b),('C',cx-a*k,cy+b,cx-a,cy+b*k,cx-a,cy),('C',cx-a,cy-b*k,cx-a*k,cy-b,cx,cy-b),('Z',),
      ('M',cx-r,cy),('A',r,0,cx+r,cy),('A',r,0,cx-r,cy),('Z',)],w
def S_(p):
    pts=p.get('s') or [('M',442,-440),('C',406,-514,340,-552,248,-552),('C',118,-552,30,-486,30,-384),('C',30,-268,130,-234,226,-213),('C',280,-201,302,-192,302,-164),('C',302,-137,278,-122,240,-122),('C',186,-122,142,-148,120,-193),
     ('L',10,-132),('C',50,-40,134,12,242,12),('C',380,12,468,-58,468,-168),('C',468,-284,372,-314,274,-336),('C',216,-349,196,-360,196,-386),('C',196,-410,218,-424,252,-424),('C',292,-424,316,-408,332,-379),('Z',)]
    return pts,p.get('sw',468)
def U(p,kind='round',cut=True):
    S,X,o,w,R=p['S'],p['X'],p['os'],p['uw'],p['R']; q=R+p['ring']; cx=w+p['cx']; cy=p.get('dy',7)-R
    ib=p.get('ib',-134); m=w/2; h=p.get('uh',232)
    seg=[('M',0,-X),('L',S,-X),('L',S,ib-95),('C',S,ib-38,S+30,ib,m,ib),('C',w-S-30,ib,w-S,ib-38,w-S,ib-95),('L',w-S,-X),('L',w,-X)]
    if kind=='round':
        ytop=cy-math.sqrt(q*q-(cx-w)**2)
        c=((m,o),(m+m*.56,o),(w,-h*.36),(w,-h)); 
        if cut:
            t=hit(c,cx,cy,q); L=bez(c,t)[0]
            seg+=[('L',w,ytop),('A',q,0,*L[3]),('C',*L[2],*L[1],m,o)]
        else: seg+=[('L',w,-h),('C',*c[2],*c[1],m,o)]
    else:
        ytop=cy-math.sqrt(q*q-(cx-w)**2); xb=cx-math.sqrt(q*q-cy*cy)
        jx=w-S+14
        seg+=([('L',w,ytop),('A',q,0,xb,0)] if cut else [('L',w,0)])+([('L',jx,0),('L',jx,-46),('C',jx-40,-8,jx-88,o,190,o)] if kind=='foot' else [('L',m,0)])
    x0=190 if kind=='foot' else m; y0=0 if kind=='flat' else o
    seg+=[('C',x0*.42,y0,0,-h*.40,0,-h),('Z',)]
    return seg,w,(cx,cy)
def bite(poly,cx,cy,q):
    # a straight sided letter with a round piece taken out: keeps what is outside the ring
    pts=[s[1:] for s in poly if s[0]!='Z']; out=[]; n=len(pts); ins=lambda p:math.hypot(p[0]-cx,p[1]-cy)<q
    st=next(i for i in range(n) if not ins(pts[i])); pts=pts[st:]+pts[:st]; out=[('M',*pts[0])]; inside=False
    for i in range(n):
        a,b=pts[i],pts[(i+1)%n]; dx,dy=b[0]-a[0],b[1]-a[1]; fx,fy=a[0]-cx,a[1]-cy
        A,B,C=dx*dx+dy*dy,2*(fx*dx+fy*dy),fx*fx+fy*fy-q*q; D=B*B-4*A*C
        for t in ([] if D<=0 else [(-B-math.sqrt(D))/2/A,(-B+math.sqrt(D))/2/A]):
            if 0<=t<=1:
                h=(a[0]+dx*t,a[1]+dy*t)
                out.append(('L',*h) if not inside else ('A',q,0,*h)); inside=not inside
        if not inside and i<n-1: out.append(('L',*b))
    return out+[('Z',)]
def KD(p):
    # the k of the mark: the dot stands where the leg would, so the leg is only the ring's edge
    S,X,A,R,g=p['S'],p['X'],p['A'],p['R'],p['ring']; aw=p.get('aw',178); top=p.get('top',270); q=R+g
    cx,cy=S+p.get('gap',g)+R,p.get('mdy',7)-R; ay=-X+(top-S)/T
    # arm's right edge x=top+aw-T*(y+X) meets the ring
    lo,hi=-X,cy; F=lambda y:math.hypot(top+aw-T*(y+X)-cx,y-cy)-q
    for _ in range(60):
        m=(lo+hi)/2; lo,hi=(m,hi) if F(m)>0 else (lo,m)
    y=lo; x=top+aw-T*(y+X); ys=cy-math.sqrt(max(0,q*q-(S-cx)**2))
    return [('M',0,-A+S*T),('L',S,-A),('L',S,ay),('L',top,-X),('L',top+aw,-X),('L',x,y),('A',q,0,S,ys),('L',S,0),('L',0,0),('Z',)],cx,cy
def mark(p,tile=1000,fg='#fff',bg='#14181b',px=None,rx=0,style=''):
    # the k and the dot, centred by eye on a square; all numbers in letter units
    R=p['R']
    if 'mcx' in p: k,_=K(p); cx,cy=p['mcx'],p.get('mdy',7)-R; seg=bite(k,cx,cy,R+p['ring'])
    else: seg,cx,cy=KD(p)
    w=cx+R; h=p['A']; s=p.get('ms') or p.get('mh',.62)*tile/h; ox=(tile/s-w)/2+p.get('mox',0); oy=(tile/s+h)/2+p.get('moy',0)
    if 'at' in p: ox,oy=p['at'][0]/s,p['at'][1]/s
    b=f'<rect width="{tile}" height="{tile}" rx="{rx}" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {tile} {tile}"'+(f' width="{px}" height="{px}"' if px else '')+f' style="{style}">{b}<path fill="{fg}" d="{path(seg,ox,oy,s)}{path(disc(cx,cy,R),ox,oy,s)}"/></svg>'
def word(p,kind='round',cut=True):
    sp=p.get('sp',(14,25,42)); x=0; out=[]
    for i,L in enumerate((K(p),O(p),S_(p))):
        out.append((L[0],x)); x+=L[1]+sp[i]
    u,w,(cx,cy)=U(p,kind,cut); out.append((u,x)); out.append((disc(x+cx,cy,p['R']),0))
    return out,x+cx+p['R'],(x+cx,cy)
def svg(p,kind='round',cut=True,pad=40,fill='currentColor',h=None,style=''):
    out,w,_=word(p,kind,cut); H=p['A']+20
    return f'<svg viewBox="{-pad} {-p["A"]-pad} {f(w+2*pad)} {f(H+2*pad)}" fill="{fill}" style="{style}"'+(f' height="{h}"' if h else '')+'>'+''.join(f'<path d="{path(s,dx)}"/>' for s,dx in out)+'</svg>'
