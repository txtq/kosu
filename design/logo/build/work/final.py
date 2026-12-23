import re,json
from draw import *
t=math.tan(math.radians(29))
INK='#14181b'
W=word(px=6,uw=91,ms=-2.5,dg=1,h=21.5,pd=21.5,sw=38,waist=76,a1=40,a2=59,w1=40*t,w2=41*t,ub=59,sp1=28,sp2=29,sw_=74,g=11,A=-47)
def shift(d,dx,dy):
    out=[]
    for c,a in re.findall(r'([A-Za-z])([^A-Za-z]*)',d):
        n=[float(x) for x in re.findall(r'-?[\d.]+',a)]
        if c in 'ML': n=[v+(dy if i%2 else dx) for i,v in enumerate(n)]
        elif c=='H': n=[v+dx for v in n]
        elif c=='V': n=[v+dy for v in n]
        elif c=='A': n=n[:5]+[n[5]+dx,n[6]+dy]
        out.append(c+' '.join(('%.1f'%v).rstrip('0').rstrip('.') if '.' in '%.1f'%v else str(v) for v in n))
    return ''.join(out)
def mark(sw=36,g=12,r=30,X=96,A=-48,ax=108,ox=114,a1=38,a2=54):
    """on a 16 px grid: 12 units are 1 px"""
    rb=r+g; cy=X-r; ya=cy-sq(rb*rb-(ax-ox)**2); xb=ox-sq(rb*rb-r*r)
    k=f"M0 {A}H{sw}V{a1}L{f(sw+a1*t)} 0H{ax}V{f(ya)}A{rb} {rb} 0 0 0 {f(xb)} {X}H{f(sw+(X-a2)*t)}L{sw} {a2}V{X}H0Z"
    return k,disc(ox,cy,r)
NAMES=dict(zip('kosu.',['k','o','s','u','dot']))
x1=W['box'][2]; VW,VH=round(x1+.05,1),149
paths={NAMES[c]:shift(W[c],0,47) for c in 'kosu.'}
dot=(W['dot'][0],W['dot'][1]+47,W['dot'][2]); hol=(W['oh'][0],W['oh'][1]+47)
mk,md=mark(); mk,md=shift(mk,24,72),shift(md,24,72)
if __name__=='__main__':
    body='\n'.join(f'  <path class="kosu-{n}" d="{d}"/>' for n,d in paths.items())
    open('../wordmark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {VW:g} {VH}" role="img" aria-label="kosu." color="{INK}" fill="currentColor">\n{body}\n</svg>\n')
    open('../mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" role="img" aria-label="kosu.">\n  <path fill="{INK}" d="M0 0H192V192H0Z"/>\n  <path class="kosu-k" fill="#fff" d="{mk}"/>\n  <path class="kosu-dot" fill="#fff" d="{md}"/>\n</svg>\n')
    # the period's jump: out of the o, over s and u, into the corner. x slows a little as if in air, y is a thrown arc, then a squash and a settle
    DX,DY=hol[0]-dot[0],hol[1]-dot[1]; top=4-dot[1]   # top: high enough to clear s and u
    T0,T1,END=90,520,720; over=17
    h1,h2=DY-top,-top; r1=sq(h1)/(sq(h1)+sq(h2))             # share of the flight spent rising
    K=[(0,DX,DY+.5,1.03,1.03),(T0,DX,DY+4,1.09,.95)]
    n=14
    for i in range(1,n+1):
        q=i/n; y=top+h1*((r1-q)/r1)**2 if q<r1 else top+h2*((q-r1)/(1-r1))**2
        x=DX+(over-DX)*(1-(1-q)**1.7); v=abs(q-r1)/(1-r1); K.append((T0+(T1-T0)*q,x,y,1-.07*v,1+.1*v))
    K+=[(560,over*.72,0,1.13,.85),(620,over*.22,-5,.97,1.04),(670,over*.02,0,1.04,.96),(END,0,0,1,1)]
    fr=' '.join(f"{ms/END*100:.4g}% {{ transform: translate({x:.4g}px, {y:.4g}px) scale({a:.3g}, {b:.3g}) }}" for ms,x,y,a,b in K)
    open('../motion.css','w').write(f'''/* kosu. The period sits in the o, jumps out over s and u and lands on its corner. {END} ms, once.
   Put wordmark.svg in the page as markup, then add the class "go" to the svg to play it. Without the class, or with reduced motion, it stands still. */
svg:has(> .kosu-dot) {{ overflow: visible }}
.kosu-dot {{ transform-box: fill-box; transform-origin: 50% 100% }}
@media (prefers-reduced-motion: no-preference) {{ .go > .kosu-dot {{ animation: kosu-land {END}ms linear both }} }}
@keyframes kosu-land {{ {fr} }}
''')
    print(VW,VH,'dot',dot,'hole',hol); print(open('../wordmark.svg').read(),open('../mark.svg').read())
