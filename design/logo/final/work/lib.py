"""Small drawing kit. A contour is a list of nodes, y down, baseline 0:
(x,y) or (x,y,r) corner, r = how much of the corner is eased; ('C',c1,c2,(x,y[,r])) curve to a node. Closed by itself."""
import math,os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','$WORK/browsers')
INK='#14181b'
T29=math.tan(math.radians(29))
def F(v):
    s=('%.1f'%v).rstrip('0').rstrip('.'); return '0' if s in('-0','') else s
def lerp(a,b,t): return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def cut(p,t):
    a,b,c,d=p; ab,bc,cd=lerp(a,b,t),lerp(b,c,t),lerp(c,d,t); x,y=lerp(ab,bc,t),lerp(bc,cd,t); z=lerp(x,y,t); return (a,ab,x,z),(z,y,cd,d)
def at(p,L,rev=False):
    q=p[::-1] if rev else p; n=300; s=0; o=q[0]
    for i in range(1,n+1):
        z=cut(q,i/n)[0][3]; s+=math.dist(o,z); o=z
        if s>=L: return 1-i/n if rev else i/n
    return .5
def outline(c,skew=0,dx=0,dy=0,sc=1):
    K=lambda p:((p[0]-p[1]*skew+dx)*sc,(p[1]+dy)*sc)
    pts=[]; seg=[]
    for n in c:
        e=n[3] if n[0]=='C' else n; pts.append((K(e),(e[2] if len(e)>2 else 0)*sc)); seg.append((K(n[1]),K(n[2])) if n[0]=='C' else None)
    N=len(pts); S=[]
    for i in range(N):   # segment i ends at node i
        a,b=pts[i-1][0],pts[i][0]
        S.append(('C',a,*seg[i],b) if seg[i] else ('L',a,b))
    trim=[list(s) for s in S]
    ease={}
    for i in range(N):
        r=pts[i][1]
        if not r: continue
        j=(i+1)%N; P=pts[i][0]; h=[]
        for k,rev in((i,True),(j,False)):
            s=trim[k]
            if s[0]=='L':
                L=math.dist(s[1],s[2]) or 1; t=min(r/L,.5)
                if rev: s[2]=lerp(s[2],s[1],t); h.append(s[2])
                else: s[1]=lerp(s[1],s[2],t); h.append(s[1])
            else:
                p=tuple(s[1:]); t=at(p,r,rev); q=cut(p,t)[0 if rev else 1]; s[1:]=list(q); h.append(q[3] if rev else q[0])
        ease[i]=(h[0],P,h[1])
    st=trim[0][1]; o='M%s %s'%(F(st[0]),F(st[1]))
    for i in range(N):
        s=trim[i]
        if s[0]=='L': o+='L%s %s'%(F(s[2][0]),F(s[2][1]))
        else: o+='C'+' '.join(F(v) for p in s[2:] for v in p)
        if i in ease:
            a,P,b=ease[i]; o+='C'+' '.join(F(v) for p in (lerp(a,P,.62),lerp(b,P,.62),b) for v in p)
    return o+'Z'
def oval(cx,cy,rx,ry,rot=0,k=.5523,rev=False):
    c,s=math.cos(math.radians(rot)),math.sin(math.radians(rot)); R=lambda x,y:(cx+x*c-y*s,cy+x*s+y*c)
    q=[(0,-ry),('C',R(rx*k,-ry),R(rx,-ry*k),R(rx,0)),('C',R(rx,ry*k),R(rx*k,ry),R(0,ry)),('C',R(-rx*k,ry),R(-rx,ry*k),R(-rx,0)),('C',R(-rx,-ry*k),R(-rx*k,-ry),R(0,-ry))]
    q[0]=R(0,-ry)
    if rev: q=[(R(0,-ry))]+[('C',R(-rx*k,-ry),R(-rx,-ry*k),R(-rx,0)),('C',R(-rx,ry*k),R(-rx*k,ry),R(0,ry)),('C',R(rx*k,ry),R(rx,ry*k),R(rx,0)),('C',R(rx,-ry*k),R(rx*k,-ry),R(0,-ry))]
    return q[1:]          # first node is the end of the last curve
def disc(x,y,r): return f'M{F(x-r)} {F(y)}a{F(r)} {F(r)} 0 1 1 {F(2*r)} 0a{F(r)} {F(r)} 0 1 1 {F(-2*r)} 0Z'
def hole(x,y,r): return f'M{F(x-r)} {F(y)}a{F(r)} {F(r)} 0 1 0 {F(2*r)} 0a{F(r)} {F(r)} 0 1 0 {F(-2*r)} 0Z'
def svg(W,h=None,fill=INK,pad=0,attr=''):
    x,y,w,H=W['box']; return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{F(x-pad)} {F(y-pad)} {F(w+2*pad)} {F(H+2*pad)}"'+(f' height="{h}"' if h else '')+f' fill="{fill}" {attr}><path d="{W["d"]}"/><path d="{W["dot"]}"/></svg>'
def shoot(html,out,w=1600,h=600,sc=1,full=True,url=None):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_context(viewport=dict(width=w,height=h),device_scale_factor=sc).new_page(); g.on('pageerror',lambda e:print('ERR',e))
        if url: g.goto(url); g.wait_for_timeout(700)
        else: g.set_content('<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff;font:13px Helvetica}svg{display:block}.r{display:flex;align-items:flex-end;gap:50px;padding:24px 30px}</style>'+html)
        g.screenshot(path=out,full_page=full); b.close()
def trial(items,out,big=300,cols=2):
    c=''.join(f'<div style="padding:26px 30px 10px">{svg(W,big)}<div style="display:flex;gap:26px;align-items:flex-end;margin-top:22px">{svg(W,48)}{svg(W,22)}{svg(W,16)}{(m.replace("<svg ","<svg height=90 ",1)+m.replace("<svg ","<svg height=32 ",1)+m.replace("<svg ","<svg height=16 ",1)) if m else ""}<span>{n}</span></div></div>' for n,W,m in items)
    shoot(f'<div style="display:grid;grid-template-columns:repeat({cols},1fr)">{c}</div>',out,1700,500)
def tile(d,s,ox,oy,bg=INK,fg='#fff'):
    "d drawn in letter units, placed on a 1000 square"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><path fill="{bg}" d="M0 0H1000V1000H0Z"/><path fill="{fg}" transform="translate({F(ox)} {F(oy)}) scale({s})" d="{d}"/></svg>'
