"""The final drawing. Everything delivered is written from here by make.py."""
from brush import *; from r1 import setw; from r2 import path, ell, stem; from union import join
from r5 import svg, CSS, tile, O
LEAN = 7
def S():
    return path([(410, 402, None, 114), (244, 514, 180), (26, 366, -90), (236, 178, -26), (290, 114, -90), (200, 60, 180), (88, 138, 118, None), (-6, 86, None, -60), (188, -14, 0), (436, 152, 90), (204, 346, 154), (162, 400, 90), (230, 442, 0), (322, 354, -70, None)])
def K():
    a = stem(79, 716, 14, 164, 142, 156); b = path([(70, 232, None, 43), (346, 516, 45, None), (420, 388, None, 208), (262, 268, 222, -34), (396, 124, -52), (612, -44, -26, None), (448, -72, None, 149), (202, 222, 106, 222), (70, 104, None, None)], inner=2)
    return [join(a[0], b[0])]
def U():
    a = path([(0, 454, None, -89), (2, 222, -90), (194, -14, 0), (420, 200, 56, None), (420, 330, None, 236), (236, 80, 180), (157, 236, 90), (158, 547, 89, None)])
    return [join(stem(421, 506, 14, 162, 146, 156)[0], a[0], 3)]
def dot(s=1, F=58, W=184, H=186):
    """set down flat on the chisel (the straight side), drawn along 29 degrees, lifted round"""
    p = path([(0, F/2, 90), (W*.49, H/2, 0), (W, 0, -90), (W*.49, -H/2, 180), (0, -F/2, 90)], 0)
    return move(xf(p, lambda z: z*u(29)*s), 0, 37*s)
def word(gaps=(-128, 18, 26, 27)):
    w = slant(setw([K(), move(O(), 0, 18), S(), U(), dot()+[[(36j,)*4]]], list(gaps)), LEAN); b = bbox(w); return move(w, -b[0], 0)
def mark(tip=(730, -54, -18), dx=528, dy=94, ds=1.28):
    a = stem(84, 672, 14, 184, 162, 176)
    b = path([(70, 196, None, 46), (322, 480, 47, None), (406, 352, None, 210), (264, 238, 224, -36), (412, 84, -46), (*tip, None), (tip[0]-170, tip[1]-52, None, 158), (204, 190, 104, 226), (70, 62, None, None)], inner=2)
    return slant([join(a[0], b[0])]+move(dot(ds), dx, dy), LEAN)
if __name__ == '__main__':
    from pic import shoot
    w = word(); b = bbox(w); print(b, sum(len(c) for c in w), 'curves')
    shoot(CSS+svg(w, 900*(b[3]-b[1]+20)/(b[2]-b[0]+20)*1.35), 'r8.png', 1290, 640)
    c = {'1': tile(mark(), fill=.82), '2 dot higher': tile(mark(ds=1.34), fill=.82), '3 smaller dot': tile(mark((736, -56, -24), 560, 92, 1.18), fill=.82)}
    cells = ''
    for n, cs in c.items():
        P = d(cs); cells += '<div>'+''.join(f'<svg viewBox="0 0 1000 1000" style="width:{z}px;height:{z}px;background:{bg};color:{fg};border-radius:{z*.1}px"><path d="{P}"/></svg>' for z, bg, fg in ((180, '#14181b', '#fff'), (64, '#1d4fd7', '#fff'), (32, '#14181b', '#fff'), (16, '#14181b', '#fff'), (16, '#fff', '#14181b')))+f'<p>{n}</p></div>'
    shoot(CSS+'<style>body{margin:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}div{display:flex;gap:14px;align-items:end;flex-wrap:wrap}p{width:100%;margin:0}</style>'+cells, 'm8.png', 1260, 250)
    from PIL import Image
    im = Image.open('m8.png'); out = Image.new('RGB', (1260, 460), 'white'); out.paste(im, (0, 0))
    for i in range(3):
        x = 20+i*413; out.paste(im.crop((x+318, 184, x+370, 200)).resize((390, 120), 0), (10+i*413, 300))
    out.save('m8.png')
