from brush import *; from r1 import show, dab, setw, st
def path(nodes, soft=6, inner=None):
    """an outline as drawn: (x, y, dir) smooth, (x, y, in, out) corner, None = straight"""
    n = len(nodes); c = []
    for i in range(n):
        a, b = nodes[i], nodes[(i+1) % n]; p, q = complex(a[0], a[1]), complex(b[0], b[1]); o = a[3] if len(a) > 3 else a[2]; e = b[2]
        ch = cmath.phase(q-p)/D; c.append(line(p, q) if o is None and e is None else seg(p, ch if o is None else o, q, ch if e is None else e))
    return [soften(orient(c), soft, inner=inner)]
def ell(cx, cy, a, b, rot): # round, by its four extremes along its own axes
    return xf([[seg(1, 90, 1j, 180), seg(1j, 180, -1, 270), seg(-1, 270, -1j, 0), seg(-1j, 0, 1, 90)]], lambda p: complex(p.real*a, p.imag*b)*u(rot)+complex(cx, cy))
TOP = 30.6; Q = 119
def T(a): return math.tan(a*D)
def stem(x, top, foot, w0, w1, w2, xc=0):
    """top and foot heights are at the middle of the stroke"""
    m = top*.45
    return path([(x-w0/2, top-w0/2*T(TOP), None, -89), (x-w1/2+xc, m, -90), (x-w2/2, -w2/2*T(foot), -91, None), (x+w2/2, w2/2*T(foot), None, 91), (x+w1/2+xc, m, 90), (x+w0/2, top+w0/2*T(TOP), 89, None)])
def S():
    return path([(400, 402, None, 138), (236, 512, 180), (24, 362, -90), (150, 208, -27), (284, 122, -90), (196, 60, 180), (98, 126, 132, None), (0, 68, None, -42), (188, -14, 0), (428, 152, 90), (272, 312, 153), (164, 386, 90), (240, 438, 0), (318, 354, -48, None)])
def O(tilt=8, w=240): 
    return ell(240, 250, w, 264, 0)+xf(ell(240, 250, 80, 170, tilt), lambda p: p)[:1] and [ell(240, 250, w, 264, 0)[0], rev(ell(240, 250, 80, 172, tilt)[0])]
def U_(foot):
    a = path([(0, 454, None, -89), (4, 200, -90), (196, -14, 0), (420, 190, 60, None), (420, 330, None, 238), (226, 74, 180), (154, 200, 90), (158, 547, 89, None)])
    return a+stem(415, 500, foot, 158, 146, 154)
def K(foot, leg):
    a = path([(60, 190, None, 45), (352, 512, 44, None), (424, 382, None, 208), (150, 200, 226, None)])
    return stem(79, 712, foot, 160, 146, 154)+a+leg
lf = path([(150, 330, None, -36), (300, 150, -52), (404, -14, None, None), (536, 16, None, 141), (398, 180, 124), (240, 352, 146, None)])
lk = path([(150, 330, None, -36), (312, 120, -50), (470, -50, -40, None), (640, -40, None, 158), (420, 160, 126), (240, 352, 146, None)])
def word(foot, leg, gaps=(-16, 18, 20, 26), dy=0, lean=6, D_=(200, 176)):
    dd = move(dab(*D_), 0, D_[1]/2-12)
    return slant(setw([K(foot, leg), move(O(), 0, dy), S(), U_(foot), dd], list(gaps)), lean)
if __name__ == '__main__': show([('2a foot 14', word(14, lf)), ('2b foot 29', word(TOP, lf)), ('2c leg under', word(14, lk, (-110, 18, 20, 26), 22))], 'r2.png')
