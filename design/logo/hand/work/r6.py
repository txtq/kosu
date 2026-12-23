from brush import *; from r1 import setw; from r2 import path, ell, stem, T; from union import join; from pic import shoot
import r4; from r5 import svg, CSS, tile, U_, K, O
def S():
    return path([(410, 402, None, 114), (244, 514, 180), (26, 366, -90), (222, 182, -24), (290, 118, -90), (200, 60, 180), (88, 138, 118, None), (-6, 86, None, -60), (188, -14, 0), (436, 152, 90), (216, 342, 155), (162, 396, 90), (228, 441, 0), (322, 354, -70, None)])
def dot(L=106, W=184, H=184):
    p = path([(0, L/2, None, 66), (W*.5, H/2, 0), (W, 0, -90), (W*.5, -H/2, 180), (0, -L/2, 114, None)], 20)
    return move(xf(p, lambda z: z*u(29)), 0, 36)
def word(gaps=(-128, 17, 20, 26), lean=7): return slant(setw([K(), move(O(), 0, 18), S(), U_(), dot()], list(gaps)), lean)
def KM(arm=0, tip=(640, -30), w=0):
    """the k for the square: sturdier, more open, its leg long enough to carry the period"""
    a = stem(79, 700, 14, 172+w, 152+w, 166+w)
    b = path([(70, 220, None, 45), (330-arm, 516-arm, 47, None), (412-arm, 388-arm, None, 210), (258, 252, 224, -38), (400, 104, -46), (tip[0], tip[1], -16, None), (480, -84, None, 150), (276, 58, 132), (196, 206, 120, 224), (70, 88, None, None)], inner=2)
    return [join(a[0], b[0])]
if __name__ == '__main__':
    w = word()
    shoot(CSS+svg(w, 440)+'<br>'+'<div style="display:flex;gap:50px;align-items:end">'+''.join(svg(w, h) for h in (200, 66, 31, 22, 16))+'</div>', 'r6.png', 1300, 760)
    L = lambda c: slant(c, 7); big = lambda s: xf(dot(), lambda p: p*s)
    c = {'a k alone': L(KM()), 'b lap': L(KM()+move(big(1.0), 440, 140)), 'c lap, short arm': L(KM(40)+move(big(1.12), 400, 130)), 'd lap, bigger dot, wide': L(KM(60, (690, -30))+move(big(1.25), 390, 112)), 'e k.': L(K()+move(dot(), 590, 0)), 'f high dot': L(KM(30)+move(big(1.1), 440, 420))}
    cells = ''
    for n, cs in c.items():
        P = d(tile(cs, fill=.76)); cells += '<div>'+''.join(f'<svg viewBox="0 0 1000 1000" style="width:{z}px;height:{z}px;background:{bg};color:{fg};border-radius:{z*.1}px"><path d="{P}"/></svg>' for z, bg, fg in ((180, '#14181b', '#fff'), (64, '#dc1f1a', '#fff'), (32, '#14181b', '#fff'), (16, '#14181b', '#fff'), (16, '#fff', '#14181b')))+f'<p>{n}</p></div>'
    shoot(CSS+'<style>body{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}div{display:flex;gap:14px;align-items:end;flex-wrap:wrap}p{width:100%;margin:0}</style>'+cells, 'm6.png', 1260, 510)
