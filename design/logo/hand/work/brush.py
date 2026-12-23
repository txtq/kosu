"""A flat brush in numbers. y runs up, baseline 0, directions in degrees (0 right, 90 up).
A stroke is a few points with a direction; its width comes from the brush (W wide, T thick, held at ANGLE), so one hand draws all of it.
Curves between points use Hobby's rule, so edges stay clean with very few points. Contours are lists of cubics (p0,c1,c2,p3), complex numbers."""
import cmath, math
D = math.pi/180
def u(a): return cmath.exp(1j*a*D)
def seg(p, a, q, b, t1=1, t2=1):
    """cubic from p leaving in direction a to q arriving in direction b (Hobby)"""
    c = q-p; L = abs(c); 
    if L < 1e-9: return (p, p, q, q)
    th = cmath.phase(u(a)/c); ph = -cmath.phase(u(b)/c)
    def r(x, y): return (2+math.sqrt(2)*(math.sin(x)-math.sin(y)/16)*(math.sin(y)-math.sin(x)/16)*(math.cos(x)-math.cos(y)))/(1+.5*(math.sqrt(5)-1)*math.cos(x)+.5*(3-math.sqrt(5))*math.cos(y))
    return (p, p+u(a)*L*max(.05, min(r(th, ph)/3, 1))*t1, q-u(b)*L*max(.05, min(r(ph, th)/3, 1))*t2, q)
def line(p, q): return (p, p+(q-p)/3, q-(q-p)/3, q)
def at(s, t):
    a, b, c, d = s; m = 1-t
    return a*m**3+3*b*m*m*t+3*c*m*t*t+d*t**3
def split(s, t):
    a, b, c, d = s; ab = a+(b-a)*t; bc = b+(c-b)*t; cd = c+(d-c)*t; x = ab+(bc-ab)*t; y = bc+(cd-bc)*t; z = x+(y-x)*t
    return (a, ab, x, z), (z, y, cd, d)
def length(s, n=40): 
    P = [at(s, i/n) for i in range(n+1)]; return sum(abs(P[i+1]-P[i]) for i in range(n))
def t_at(s, d, n=200):
    tot = 0; p = s[0]
    for i in range(1, n+1):
        q = at(s, i/n); tot += abs(q-p); p = q
        if tot >= d: return i/n
    return 1
def tan0(s): 
    for q in s[1:]: 
        if abs(q-s[0]) > 1e-6: return (q-s[0])/abs(q-s[0])
def tan1(s):
    for q in s[2::-1]:
        if abs(s[3]-q) > 1e-6: return (s[3]-q)/abs(s[3]-q)
def rev(c): return [s[::-1] for s in c[::-1]]
def soften(c, r, lim=18, inner=None):
    """round every corner by r, as wet paint does. inner: radius for corners that turn inwards"""
    n = len(c); area = sum((s[0].conjugate()*s[3]).imag for s in c); cs = list(c); cut0 = [0]*n; cut1 = [0]*n
    for i in range(n):
        turn = cmath.phase(tan0(c[(i+1) % n])/tan1(c[i]))/D
        if abs(turn) > lim:
            k = r if turn*area > 0 or inner is None else inner
            k = k(c[i][3]) if callable(k) else k
            cut1[i] = min(k, length(c[i])*.46); cut0[(i+1) % n] = min(k, length(c[(i+1) % n])*.46)
    out = []
    for i, s in enumerate(c):
        L = length(s); a = t_at(s, cut0[i]) if cut0[i] else 0; b = t_at(s, L-cut1[i]) if cut1[i] else 1
        if b < 1: s = split(s, b)[0]
        if a > 0: s = split(s, a/b)[1]
        cs[i] = s
    for i in range(n):
        out.append(cs[i]); nx = cs[(i+1) % n]
        if cut1[i]:
            p, q, k = cs[i][3], nx[0], c[i][3]; out.append((p, p+(k-p)*.62, q+(k-q)*.62, q))
    return out
class Brush:
    def __init__(s, W=130, T=100, angle=29, soft=9): s.W, s.T, s.a, s.soft = W, T, angle, soft
    def w(s, d): x = (d-s.a)*D; return math.hypot(s.W*math.sin(x), s.T*math.cos(x))
    def edges(s, pts):
        L, R = [], []
        n = len(pts)
        for i, p in enumerate(pts):
            x, y, d = p[:3]; pr = p[3] if len(p) > 3 and p[3] else 1; cut = p[4] if len(p) > 4 else None
            w = s.w(d)*pr; v = u(d+90)
            if cut is None and i in (0, n-1) and s.a is not None: cut = s.a
            if cut is not None:
                v2 = u(cut); 
                if (v2*v.conjugate()).real < 0: v2 = -v2
                c = (v2*v.conjugate()).real
                if c > .42: v = v2/c
            L.append(complex(x, y)+v*w/2); R.append(complex(x, y)-v*w/2)
        return L, R
    def stroke(s, pts, soft=None):
        L, R = s.edges(pts); d = [p[2] for p in pts]; n = len(pts)
        a = [seg(L[i], d[i], L[i+1], d[i+1]) for i in range(n-1)]; b = [seg(R[i], d[i], R[i+1], d[i+1]) for i in range(n-1)]
        return [soften(a+[line(L[-1], R[-1])]+rev(b)+[line(R[0], L[0])], s.soft if soft is None else soft)]
    def ring(s, pts):
        L, R = [], []; n = len(pts); d = [p[2] for p in pts]
        for p in pts:
            v = u(p[2]+90); w = s.w(p[2])*(p[3] if len(p) > 3 else 1); L.append(complex(*p[:2])+v*w/2); R.append(complex(*p[:2])-v*w/2)
        return [[seg(L[i], d[i], L[(i+1) % n], d[(i+1) % n]) for i in range(n)], rev([seg(R[i], d[i], R[(i+1) % n], d[(i+1) % n]) for i in range(n)])]
def orient(c):
    return c if sum((s[0].conjugate()*s[3]).imag for s in c) > 0 else rev(c)
def xf(cs, f): return [[tuple(f(p) for p in s) for s in c] for c in cs]
def move(cs, x=0, y=0): return xf(cs, lambda p: p+complex(x, y))
def slant(cs, deg): k = math.tan(deg*D); return xf(cs, lambda p: complex(p.real+p.imag*k, p.imag))
def d(cs, dec=1):
    f = lambda p: f'{round(p.real, dec):g} {round(-p.imag, dec):g}'; o = ''
    for c in cs:
        o += 'M'+f(c[0][0])
        for s in c:
            a, b, e, g = s; ch = g-a
            straight = abs(ch) > 1e-6 and abs(((b-a)*ch.conjugate()).imag) < abs(ch)*.003 and abs(((e-a)*ch.conjugate()).imag) < abs(ch)*.003
            o += 'L'+f(g) if straight else 'C'+f(b)+' '+f(e)+' '+f(g)
        o += 'Z'
    return o
def bbox(cs):
    P = [at(s, i/16) for c in cs for s in c for i in range(17)]
    return min(p.real for p in P), min(p.imag for p in P), max(p.real for p in P), max(p.imag for p in P)
