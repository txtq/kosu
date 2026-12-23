from brush import *; from pic import shoot
SC = 'design/logo/hand/'
def word(parts, gaps, dot):
    """parts: list of contour lists; set by bounding box with the given gaps"""
    x = 0; out = []
    for i, p in enumerate(parts):
        b = bbox(p); out += move(p, x-b[0]); x += b[2]-b[0]+(gaps[i] if i < len(gaps) else 0)
    b = bbox(dot); out += move(dot, x-b[0]); return out
def base(B, wd=1.0, x=500, asc=740, legx=430):
    k = B.stroke([(60, asc, -90), (55, 0, -90)])+B.stroke([(375*wd, x-10, 222), (105, 235, 212)])+B.stroke([(175, 285, -28), (legx*wd, 5, -58)])
    o = B.ring([(255*wd, x+8, 180), (70*wd, x*.48, -90), (250*wd, -8, 0), (440*wd, x*.52, 90)])
    s = B.stroke([(380*wd, x*.80, 125), (230*wd, x+5, 180), (92*wd, x*.755, -90), (235*wd, x*.51, -20), (385*wd, x*.24, -90), (225*wd, -5, 180), (55*wd, x*.17, 128)])
    U = B.stroke([(75, x-5, -90), (75, x*.34, -90), (210*wd, 0, 5), (360*wd, x*.4, 80)])+B.stroke([(385*wd, x-5, -90), (390*wd, 0, -90)])
    return k, o, s, U
R = []
def add(n, cs): R.append((n, cs))
B = Brush(130, 96, 29); dab = B.stroke([(60, 70, 0), (150, 62, 0)]); rnd = B.ring([(80, 105, 180, .75), (10+60, 60, -90, .75)]) if 0 else None
def dot(r, sx=1.0, rot=0): return xf([[seg(complex(r, 0), 90, complex(0, r), 180), seg(complex(0, r), 180, complex(-r, 0), 270), seg(complex(-r, 0), 270, complex(0, -r), 0), seg(complex(0, -r), 0, complex(r, 0), 90)]], lambda p: complex(p.real*sx, p.imag)*u(rot)+complex(0, r))
g = [22, 45, 45, 45]
add('1 upright casual, one brush at 29 degrees', word(base(B), g, dot(82, 1.12, 29)))
H = Brush(150, 34, 24, 5); add('2 gilder: thick and thin', word(base(H, 1.05), g, H.stroke([(60, 80, -61, 1.05), (110, 0, -61, 1.05)])))
S = Brush(128, 84, 20); add('3 showcard slant', slant(word(base(S, .95), [10, 38, 38, 45], S.stroke([(60, 62, 0, 1.3), (165, 62, 0, 1.3)])), 14))
M = Brush(158, 150, 29, 70); add('4 loaded quill, round ends', word(base(M, 1.08), [5, 25, 25, 40], dot(98)))
# 5 one line
C = Brush(104, 84, 29, 8)
one = C.stroke([(40, 740, -90), (40, 20, -90)])+C.stroke([(60, 260, 45), (250, 480, 40), (300, 400, -110), (130, 260, 200), (250, 180, -40), (400, 0, 5), (520, 160, 75), (690, 480, 20)])+C.ring([(690, 490, 180), (540, 235, -90), (690, 0, 0), (850, 250, 90)])+C.stroke([(720, 485, -20), (900, 380, 10), (1090, 500, 60)])+C.stroke([(1090, 500, -60), (1230, 180, -90), (1080, 0, 180), (960, 70, 130)])+C.stroke([(1080, 0, 0), (1330, 200, 65), (1420, 490, 80)])+C.stroke([(1420, 490, -95), (1400, 170, -88), (1520, 0, 5), (1700, 200, 70), (1750, 490, 85)])+C.stroke([(1750, 490, -93), (1745, 130, -85), (1850, 5, 10)])
add('5 one line, never lifted', one+move(dot(72, 1.1, 29), 2010))
# 6 lifted strokes
L = Brush(138, 118, 29, 6); x = 500
k = L.stroke([(60, 740, -90), (60, 0, -90)])+L.stroke([(395, 495, 225), (175, 290, 222)])+L.stroke([(205, 225, -40), (420, 2, -50)])
o = L.stroke([(262, 500, 195), (75, 235, -90), (262, 0, 12)])+L.stroke([(285, 497, -14), (460, 250, -90), (285, 3, 196)])
s = L.stroke([(395, 440, 160), (240, 495, 185), (100, 375, -85), (245, 255, -22), (385, 130, -95), (235, 0, 182), (60, 60, 160)])
U = L.stroke([(75, 495, -90), (75, 180, -90), (225, 2, 0), (275, 22, 25)])+L.stroke([(400, 495, -90), (400, 0, -90)])
add('6 lifted: the brush leaves a sliver of air', word([k, o, s, U], [25, 45, 45, 50], dot(84, 1.12, 29)))
# 7 long leg
k7 = B.stroke([(60, 740, -90), (55, 0, -90)])+B.stroke([(375, 490, 222), (105, 235, 212)])+B.stroke([(175, 290, -40), (420, -60, -40, .95), (900, -165, 0, .85), (1500, -120, 8, .7)])
kk, o, s, U = base(B); add('7 the leg runs under the word', k7+word([o, s, U], [45, 45, 45], dot(80, 1.12, 29))and k7+move(word([o, s, U], [45, 45, 45], dot(80, 1.12, 29)), 440, 40))
add('8 bounce', word([k, move(o, 0, 70), move(s, 0, -30), move(U, 0, 35)], [-5, 25, 30, 40], move(dot(84, 1.12, 29), 0, -30)))
N = Brush(140, 88, 18, 6); add('9 tall and narrow, awning', word(base(N, .74, 640, 900, 440), [15, 32, 32, 34], N.stroke([(60, 68, 0, 1.45), (190, 68, 0, 1.45)])))
W = Brush(120, 86, 29); add('10 wide and low, shopfront', word(base(W, 1.5, 420, 640, 410), [10, 50, 50, 50], dot(70, 1.5, 0)))
V = Brush(150, 74, 100, 8); add('11 heavy across, light down', word(base(V, 1.2), [5, 40, 40, 45], V.stroke([(60, 78, 0), (190, 78, 0)])))
# 12 grocery window
G = Brush(140, 112, 12, 5)
k = G.stroke([(60, 735, -88), (72, 0, -88)])+G.stroke([(400, 480, 218), (120, 240, 222)])+G.stroke([(200, 300, -50), (420, 0, -52)])
o = G.stroke([(280, 500, 205), (75, 290, -100), (110, 60, -60), (250, 2, 0)])+G.stroke([(255, 495, -10), (440, 330, -80), (400, 80, -110), (235, 0, 185)])
s = G.stroke([(390, 440, 168), (215, 490, 190), (105, 370, -70), (250, 262, -25), (380, 150, -80), (270, 10, 195), (50, 40, 172)])
U = G.stroke([(80, 500, -92), (78, 190, -86), (210, 0, 5), (385, 210, 70)])+G.stroke([(400, 505, -86), (425, 0, -87)])
add('12 grocery window', word([k, o, s, U], [15, 34, 34, 42], G.stroke([(60, 72, -6, 1.3), (165, 66, -6, 1.3)])))
add('13 gilder upright, dot turned on the brush', word(base(Brush(150, 62, 29, 5), 1.02), g, dot(86, 1.18, 29)))
P = Brush(150, 122, 29, 5); add('14 heavy, tight, short', word(base(P, .98, 500, 690), [2, 18, 18, 26], dot(94, 1.15, 29)))
if __name__ == '__main__':
    cells = ''
    for n, cs in R:
        b = bbox(cs); vb = f'{b[0]-10} {-b[3]-10} {b[2]-b[0]+20} {b[3]-b[1]+20}'
        cells += f'<div><svg viewBox="{vb}" style="height:150px;width:420px"><path d="{d(cs)}"/></svg><svg viewBox="{vb}" style="height:26px;width:90px"><path d="{d(cs)}"/></svg><p>{n}</p></div>'
    shoot(f'<style>body{{margin:30px;font:14px system-ui;color:#14181b;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);gap:26px 40px}}svg{{fill:#14181b;display:block;margin:0 0 6px}}p{{margin:4px 0}}</style>{cells}', SC+'roughs.png', 1500, 1240)
