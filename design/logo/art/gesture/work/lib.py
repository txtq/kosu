from math import *
K,R,Y,B,P,G,W,C='#14181b','#e4231b','#ffc20e','#1f4fd8','#f364a2','#0b8a43','#ffffff','#7a3b12'
def brush(f,w,c=K,n=90,cap='butt'):
    """f(t)->(x,y), w(t)->width; one filled outline"""
    L=[];Rr=[];pts=[f(i/n) for i in range(n+1)]
    for i in range(n+1):
        a=pts[max(0,i-1)];b=pts[min(n,i+1)];dx,dy=b[0]-a[0],b[1]-a[1];d=hypot(dx,dy) or 1
        ww=w(i/n)/2 if callable(w) else w/2
        L.append((pts[i][0]-dy/d*ww,pts[i][1]+dx/d*ww));Rr.append((pts[i][0]+dy/d*ww,pts[i][1]-dx/d*ww))
    s='<path fill="%s" d="M%sZ"/>'%(c,'L'.join('%.1f %.1f'%q for q in L+Rr[::-1]))
    if cap!='butt':
        for i in ((0,n) if cap=='round' else (0,) if cap=='start' else (n,)):
            ww=w(i/n)/2 if callable(w) else w/2
            s+=dot(*pts[i],ww,c)
    return s
def nib(f,v,c=K,n=90,j=1.2):
    """flat marker: a line of vector v dragged along f"""
    pts=[f(i/n) for i in range(n+1)];s=''
    for a,b in zip(pts,pts[1:]):
        q=[(a[0]-v[0],a[1]-v[1]),(a[0]+v[0],a[1]+v[1]),(b[0]+v[0],b[1]+v[1]),(b[0]-v[0],b[1]-v[1])]
        s+='M'+'L'.join('%.1f %.1f'%z for z in q)+'Z'
    return f'<path fill="{c}" stroke="{c}" stroke-width="{j}" stroke-linejoin="round" d="{s}"/>'
def arc(cx,cy,r,a0,a1,ry=None,rot=0):
    ry=ry or r;q=radians(rot)
    def f(t):
        a=radians(a0+(a1-a0)*t);x,y=r*cos(a),ry*sin(a)
        return cx+x*cos(q)-y*sin(q),cy+x*sin(q)+y*cos(q)
    return f
def line(*p):
    d=[hypot(b[0]-a[0],b[1]-a[1]) for a,b in zip(p,p[1:])];T=sum(d)
    def f(t):
        s=t*T
        for a,b,l in zip(p,p[1:],d):
            if s<=l+1e-9: return a[0]+(b[0]-a[0])*s/l,a[1]+(b[1]-a[1])*s/l
            s-=l
        return p[-1]
    return f
def join(*fw):
    """(f,weight) pieces end to end"""
    T=sum(w for _,w in fw)
    def g(t):
        s=t*T
        for f,w in fw:
            if s<=w+1e-9:return f(min(1,s/w))
            s-=w
        return fw[-1][0](1)
    return g
def bez(*p):
    segs=[(p[i],p[i+1],p[i+2],p[i+3]) for i in range(0,len(p)-1,3)]
    def f(t):
        k=min(int(t*len(segs)),len(segs)-1);u=t*len(segs)-k;a,b,c,d=segs[k];v=1-u
        return tuple(v**3*a[i]+3*v*v*u*b[i]+3*v*u*u*c[i]+u**3*d[i] for i in(0,1))
    return f
def dot(x,y,r,c=K): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{c}"/>'
def ring(x,y,r,w,c=K): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="none" stroke="{c}" stroke-width="{w}"/>'
def P_(d,c=K): return f'<path d="{d}" fill="{c}"/>'
def g(s,t): return f'<g transform="{t}">{s}</g>'
def sheet(items,path,cols=6,s=210,bg='#fff'):
    h='';
    for i,it in enumerate(items):
        n,sv=it[0],it[1];gr=it[2] if len(it)>2 else '#fff'
        inner=f'<svg viewBox="0 0 200 200" width="{s}" height="{s}" style="background:{gr}">{sv}</svg>'
        sm=f'<svg viewBox="0 0 200 200" width="20" height="20" style="background:{gr}">{sv}</svg>'
        h+=f'<div>{inner}<p>{i+1} {n} {sm}</p></div>'
    open(path,'w').write(f'<body style="margin:20px;background:{bg};font:13px Helvetica;display:grid;grid-template-columns:repeat({cols},{s}px);gap:14px 26px"><style>p{{margin:4px 0;display:flex;justify-content:space-between;align-items:center}}</style>{h}')
