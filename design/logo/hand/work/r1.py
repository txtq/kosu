from brush import *; from pic import shoot
def st(pts, soft=7, inner=None):
    """explicit stroke: (x, y, dir, width[, cut]); ends always need a cut"""
    L, R = [], []
    for p in pts:
        x, y, dr, w = p[:4]; v = u(dr+90)
        if len(p) > 4:
            v2 = u(p[4]); v2 = -v2 if (v2*v.conjugate()).real < 0 else v2; v = v2/max((v2*v.conjugate()).real, .42)
        L.append(complex(x, y)+v*w/2); R.append(complex(x, y)-v*w/2)
    dd = [p[2] for p in pts]; n = len(pts)
    c = [seg(L[i], dd[i], L[i+1], dd[i+1]) for i in range(n-1)]+[line(L[-1], R[-1])]+rev([seg(R[i], dd[i], R[i+1], dd[i+1]) for i in range(n-1)])+[line(R[0], L[0])]
    return [soften(c, soft)]
def loop(pts, soft=0):
    n = len(pts); return [seg(complex(*pts[i][:2]), pts[i][2], complex(*pts[(i+1) % n][:2]), pts[(i+1) % n][2]) for i in range(n)]
def o_(outer, inner): return [loop(outer), rev(loop(inner))]
def dab(w=182, h=160, a=29, flat=.9):
    r = [seg(1, 90, 1j, 180), seg(1j, 180, complex(-flat, 0), 270), seg(complex(-flat, 0), 270, -1j, 0), seg(-1j, 0, 1, 90)]
    return xf([r], lambda p: complex(p.real*w/2, p.imag*h/2)*u(a))
def setw(parts, gaps):
    x = 0; out = []
    for p, g in zip(parts, gaps+[0]):
        b = bbox(p); out += move(p, x-b[0]); x += b[2]-b[0]+g
    return out
# A: gilder's brush
k = st([(72, 752, -90, 146, 29), (68, 380, -90, 128), (70, 0, -90, 142, 14)])+st([(392, 470, 222, 128, 119-90+100), (118, 226, 222, 62, 110)])+st([(170, 300, -38, 84, 60), (300, 158, -50, 140), (452, -4, -46, 146, 10)])
o = o_([(0, 232, -90), (226, -14, 0), (462, 268, 90), (246, 514, 180)], [(146, 226, -90), (238, 74, 14), (318, 276, 90), (228, 426, 194)])
s = st([(385, 398, 128, 112, 29), (238, 468, 180, 84), (80, 366, -90, 136), (222, 254, -24, 142), (345, 136, -90, 134), (196, 32, 180, 88), (36, 100, 128, 112, 29)])
U = st([(72, 500, -90, 146, 29), (70, 200, -90, 138), (190, 42, 0, 96), (356, 200, 62, 58, 150)])+st([(396, 500, -90, 146, 29), (394, 240, -90, 130), (398, 0, -90, 142, 14)])
A = setw([k, o, s, U, dab()], [2, 26, 30, 32])
# B: the same with less contrast, a lean, and a shorter k
f = lambda c: slant(c, 6)
k2 = st([(72, 700, -90, 158, 29), (68, 340, -90, 142), (70, 0, -90, 152, 14)])+st([(400, 470, 222, 146, 125), (118, 226, 222, 84, 110)])+st([(170, 300, -38, 100, 60), (300, 158, -50, 150), (456, -4, -46, 156, 10)])
o2 = o_([(0, 232, -90), (232, -14, 0), (476, 268, 90), (252, 514, 180)], [(158, 226, -90), (246, 92, 14), (320, 276, 90), (232, 408, 194)])
s2 = st([(392, 392, 128, 128, 29), (240, 456, 180, 104), (86, 364, -90, 150), (228, 252, -24, 150), (350, 138, -90, 146), (200, 42, 180, 108), (36, 106, 128, 128, 29)])
U2 = st([(78, 500, -90, 158, 29), (76, 200, -90, 150), (200, 52, 0, 114), (360, 200, 62, 78, 150)])+st([(410, 500, -90, 158, 29), (408, 240, -90, 144), (412, 0, -90, 154, 14)])
Bb = f(setw([k2, o2, s2, U2, dab(196, 172)], [-10, 16, 20, 24]))
# C: air between the strokes, on the brush's angle
k3 = st([(72, 752, -90, 150, 29), (72, 0, -90, 150, 29)])+st([(420, 500, 225, 146, 29), (205, 290, 228, 128, 90)])+st([(232, 232, -46, 138, 90), (452, 0, -46, 150, 29)])
o3 = st([(236, 452, 209, 120, 119), (76, 236, -90, 150), (236, 48, 20, 118, 119)])+st([(262, 462, -2, 118, 119), (420, 262, -90, 150), (262, 56, 209, 120, 119)])
C = setw([k3, o3, s, U, dab()], [2, 26, 30, 32])
cells = ''
def show(items, out, h=300, W=1500):
    c = ''
    for n, cs in items:
        b = bbox(cs); vb = f'{b[0]-10} {-b[3]-10} {b[2]-b[0]+20} {b[3]-b[1]+20}'; P = d(cs); sv = lambda hh: f'<svg viewBox="{vb}" style="height:{hh}px"><path d="{P}"/></svg>'
        c += f'<section>{sv(h)}<div>{sv(66)}{sv(33)}{sv(24)}{sv(16)}<p>{n}</p></div></section>'
    shoot('<style>body{margin:24px;font:14px system-ui;color:#14181b;background:#fff}svg{fill:#14181b;display:block}section{display:flex;gap:50px;margin:0 0 30px}div>*{margin:0 0 18px}</style>'+c, out, W, (h+30)*len(items)+48)
if __name__ == '__main__': show([('A', A), ('B', Bb), ('C', C)], 'r1.png')
