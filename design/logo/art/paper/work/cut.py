import math
R,PL,M,PK,T,C,B,BR,MI,O,L='#ee4e2b','#43183b','#eda71c','#f4a6b5','#0c6663','#f7ead3','#2a47c4','#5b2716','#a9d8c6','#7b7a22','#c3b1ea'
def P(d,f): return f'<path d="{d}" fill="{f}"/>'
def poly(pts,f): return P('M'+'L'.join(f'{x} {y}' for x,y in pts)+'Z',f)
def blob(cx,cy,r,f,ry=None,rot=0,k=(.55,.56,.54,.57),d=False):
    ry=ry or r; a=math.radians(rot)
    def t(x,y): return f'{cx+x*r*math.cos(a)-y*ry*math.sin(a):.1f} {cy+x*r*math.sin(a)+y*ry*math.cos(a):.1f}'
    k1,k2,k3,k4=k
    s=f'M{t(1,0)}C{t(1,k1)} {t(k1,1)} {t(0,1)}S{t(-1,k2)} {t(-1,0)}S{t(-k3,-1)} {t(0,-1)}S{t(1,-k4)} {t(1,0)}Z'
    return s if d else P(s,f)
def E(d,f): return f'<path d="{d}" fill="{f}" fill-rule="evenodd"/>'
