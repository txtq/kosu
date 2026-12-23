from draw import *
t=math.tan(math.radians(29))
def mk(sw=38,waist=60,r=36,g=11,A=-44,a1=40,a2=60,ax=None,cy=50,joint=0):
    """the k holding the dot. returns path strings, box"""
    rb=r+g; ox=waist+rb; 
    if rb>50: e=sq(rb*rb-2500); tip=ox-e; tipb=tip; arc=f"H{f(tip)}A{f(rb)} {f(rb)} 0 0 0 {f(tip)} 100"
    else:
        ax=ax if ax is not None else ox; ya=cy-sq(max(0,rb*rb-(ax-ox)**2)); yb=2*cy-ya
        arc=f"H{f(ax)}V{f(ya)}A{f(rb)} {f(rb)} 0 0 0 {f(ax)} {f(yb)}V100"
    k=f"M0 {f(A)}H{f(sw)}V{f(a1)}L{f(sw+a1*t)} 0{arc}H{f(sw+(100-a2)*t)}L{f(sw)} {f(a2)}V100H0Z"
    return dict(k=k,o=disc(ox,cy,r),s='',u='',**{'.':''},box=(0,A,ox+r,100),dot=(ox,cy,r))
def corner(sw=38,g=11,pd=26,W=104,A=-44):
    """k as a block with the period in its lower corner"""
    cx,cy=W+2,100-pd; R=pd+g
    a1,a2=40,60
    xa=W; notch=66
    ya=cy-sq(R*R-(xa-cx)**2); xb=cx-sq(R*R-(100-cy)**2)
    # arm runs up to the right, leg is cut by the period's street
    y0=50; 
    k=f"M0 {A}H{sw}V{a1}L{f(sw+a1*t)} 0H{f(sw+a1*t+44)}L{f(sw+44)} {f(a1+0)}"
    return k
def tile(P,size,m=.17,bg='#14181b',fg='#fff',rx=0,dx=0,dy=0):
    x0,y0,x1,y1=P['box']; w,h=x1-x0,y1-y0; S=max(w,h)/(1-2*m); cx,cy=(x0+x1)/2-dx,(y0+y1)/2-dy
    return f'<svg width="{size}" height="{size}" viewBox="{f(cx-S/2)} {f(cy-S/2)} {f(S)} {f(S)}"><rect x="{f(cx-S/2)}" y="{f(cy-S/2)}" width="{f(S)}" height="{f(S)}" rx="{f(S*rx)}" fill="{bg}"/><path fill="{fg}" d="{P["k"]+P["o"]+P["s"]+P["u"]+P["."]}"/></svg>'
def mk2(sw=38,waist=60,r=36,g=11,A=-44,a1=40,a2=60,ax=108,cy=64):
    """the k with the period on the baseline under its arm"""
    rb=r+g; ox=waist+rb; ya=cy-sq(rb*rb-(ax-ox)**2); xb=ox-sq(rb*rb-(100-cy)**2)
    k=f"M0 {f(A)}H{f(sw)}V{f(a1)}L{f(sw+a1*t)} 0H{f(ax)}V{f(ya)}A{f(rb)} {f(rb)} 0 0 0 {f(xb)} 100H{f(sw+(100-a2)*t)}L{f(sw)} {f(a2)}V100H0Z"
    return dict(k=k,o=disc(ox,cy,r),s='',u='',**{'.':''},box=(0,A,ox+r,100),dot=(ox,cy,r))
