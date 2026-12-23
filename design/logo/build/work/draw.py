import math
f=lambda v:('%.2f'%v).rstrip('0').rstrip('.') if '.' in '%.2f'%v else '%.2f'%v
sq=math.sqrt
def pl(*p): return 'M'+'L'.join(f(x)+' '+f(y) for x,y in p)+'Z'
def disc(x,y,r): return f'M{f(x-r)} {f(y)}a{f(r)} {f(r)} 0 1 1 {f(2*r)} 0a{f(r)} {f(r)} 0 1 1 {f(-2*r)} 0Z'
def hole(x,y,r): return f'M{f(x-r)} {f(y)}a{f(r)} {f(r)} 0 1 0 {f(2*r)} 0a{f(r)} {f(r)} 0 1 0 {f(-2*r)} 0Z'
def word(**o):
    """x-height 100, baseline y=100. every gap and cut is a street, g wide."""
    p=dict(g=10,A=-44,sw=42,waist=66,r=52,h=17.5,k1=35,k2=66,sp1=30,sp2=32,sw_=82,uw=98,ub=66,ulr=0,pd=17.5,px=6,bite=1,cup=1,kcut=None,srx=0); p.update(o)
    g,A,sw,r,h=p['g'],p['A'],p['sw'],p['r'],p['h']; rb=r+g; ox=p['waist']+rb; e=sq(rb*rb-2500); tip=ox-e
    P={}
    P['k']=f"M0 {f(A)}H{f(sw)}V{f(p['k1'])}H{f(sw+g)}V0H{f(tip)}A{f(rb)} {f(rb)} 0 0 0 {f(tip)} 100H{f(sw+g)}V{f(p['k2'])}H{f(sw)}V100H0Z"
    if p.get('w1') is not None: # wedge between stem and arm, wedge between stem and leg
        w1,w2,a1,a2=p['w1'],p.get('w2',p['w1']),p.get('a1',40),p.get('a2',60); s1,s2=p.get('s1',0),p.get('s2',0) # s: flat at the apex
        P['k']=f"M0 {f(A)}H{f(sw)}V{f(a1)}{'H'+f(sw+s1) if s1 else ''}L{f(sw+w1)} 0H{f(tip)}A{f(rb)} {f(rb)} 0 0 0 {f(tip)} 100H{f(sw+w2)}L{f(sw+s2)} {f(a2)}{'H'+f(sw) if s2 else ''}V100H0Z"
    P['o']=disc(ox,50,r)+hole(ox,50,h)
    b=(100-2*g)/3; y1,y2,y3,y4=b,b+g,2*b+g,2*b+2*g
    at=lambda y: ox+sq(rb*rb-(y-50)**2)
    L=ox+rb; Rr=L+p['sw_']
    P['s']=f"M{f(ox+e)} 0H{f(Rr)}V{f(y1)}H{f(L+p['sp1'])}V{f(y2)}H{f(Rr)}V100H{f(ox+e)}A{f(rb)} {f(rb)} 0 0 0 {f(at(y4))} {f(y4)}H{f(Rr-p['sp2'])}V{f(y3)}H{f(at(y3))}A{f(rb)} {f(rb)} 0 0 0 {f(ox+e)} 0Z"
    U=Rr+g; V=U+p['uw']; m=(U+V)/2+p.get('ms',0); pr=p['pd']; cx=V+p['px']; cy=100-pr+1; R=pr+g+p.get('dg',0)
    lr=p['ulr']; bl=f"H{f(U+lr)}A{f(lr)} {f(lr)} 0 0 1 {f(U)} {f(100-lr)}" if lr else f"H{f(U)}"
    top=f"M{f(U)} 0H{f(m-g/2)}V{f(p['ub'])}H{f(m+g/2)}V0H{f(V)}"
    if p['bite'] and abs(V-cx)<R:
        ya=cy-sq(R*R-(V-cx)**2); xb=cx-sq(R*R-(100-cy)**2)
        P['u']=top+f"V{f(ya)}A{f(R)} {f(R)} 0 0 0 {f(xb)} 100{bl}Z"
    else: P['u']=top+f"V100{bl}Z"
    P['.']=disc(cx,cy,pr)
    P['box']=(0,A,cx+pr,101); P['dot']=(cx,cy,pr); P['oh']=(ox,50,h)
    return P
def svg(P,fill='#14181b',pad=0,attr=''):
    x0,y0,x1,y1=P['box']; y1=max(y1,102)
    return f'<svg viewBox="{f(x0-pad)} {f(y0-pad)} {f(x1-x0+2*pad)} {f(y1-y0+2*pad)}" fill="{fill}" {attr}><path d="'+P['k']+P['o']+P['s']+P['u']+P['.']+'"/></svg>'
def sheet(items,out,cols=2,h=190):
    c=''.join(f'<figure>{svg(P,attr=chr(34).join(["class=","b",""]))}<figcaption>{n}<span>'+''.join(svg(P,attr=f'height="{q}"') for q in (48,22,16))+'</span></figcaption></figure>' for n,P in items)
    open(out,'w').write(f'<!doctype html><meta charset=utf-8><style>body{{margin:0;padding:24px;background:#fff;font:14px Helvetica;display:grid;grid-template-columns:repeat({cols},1fr);gap:30px 60px}}figure{{margin:0}}.b{{height:{h}px;display:block}}figcaption{{display:flex;justify-content:space-between;align-items:end;margin-top:14px;height:50px}}span{{display:flex;gap:24px;align-items:end}}</style>{c}')
