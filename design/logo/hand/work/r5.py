from brush import *; from r1 import setw; from r2 import path, ell, stem, T; from union import join; from pic import shoot
import r4
def S():
    return path([(410, 402, None, 116), (246, 514, 180), (26, 366, -90), (222, 182, -24), (290, 118, -90), (200, 60, 180), (88, 138, 118, None), (-6, 86, None, -60), (188, -14, 0), (436, 152, 90), (216, 342, 155), (164, 394, 90), (248, 440, 0), (322, 352, -72, None)])
def K():
    a = stem(79, 716, 14, 164, 142, 156); b = path([(70, 232, None, 43), (346, 516, 45, None), (420, 388, None, 208), (262, 268, 222, -34), (396, 124, -52), (612, -44, -26, None), (448, -72, None, 142), (276, 78, 128), (200, 222, 120, 222), (70, 104, None, None)], inner=2)
    return [join(a[0], b[0])]
def U_():
    a = path([(0, 454, None, -89), (4, 190, -90), (190, -14, 0), (420, 200, 56, None), (420, 330, None, 236), (232, 80, 180), (156, 206, 90), (158, 547, 89, None)])
    return [join(stem(420, 506, 14, 162, 144, 156)[0], a[0], 3)]
O, dot = r4.O, r4.dot
def word(gaps=(-124, 17, 19, 26), lean=7): return slant(setw([K(), move(O(), 0, 18), S(), U_(), dot()], list(gaps)), lean)
def svg(cs, h, vb=None):
    b = bbox(cs); vb = vb or f'{b[0]-10:.0f} {-b[3]-10:.0f} {b[2]-b[0]+20:.0f} {b[3]-b[1]+20:.0f}'; return f'<svg viewBox="{vb}" style="height:{h}px"><path d="{d(cs)}"/></svg>'
CSS = '<style>*{box-sizing:border-box}body{margin:24px;font:14px system-ui;color:#14181b;background:#fff}svg{fill:currentColor;display:block}</style>'
def tile(cs, box=1000, fill=.72, dx=0, dy=0):
    """letters centred in a square"""
    b = bbox(cs); k = box*fill/max(b[2]-b[0], b[3]-b[1]); return xf(cs, lambda p: (p-complex((b[0]+b[2])/2, (b[1]+b[3])/2))*k+complex(box/2+dx, -box/2+dy))
if __name__ == '__main__':
    w = word(); P = d(w)
    shoot(CSS+svg(w, 440)+'<br>'+'<div style="display:flex;gap:50px;align-items:end">'+''.join(svg(w, h) for h in (200, 66, 31, 22, 16))+'</div>', 'r5.png', 1300, 760)
    L = lambda c: slant(c, 7)
    k, o, s, U, dt = K(), O(), S(), U_(), dot()
    c = {'k': L(k), 'k.': L(setw([k, dt], [-30])), 'o.': L(setw([o, dt], [14])), 'dot': L(dt), 'ko/su.': L(move(setw([k, move(O(), 0, 18)], [-124]), 0, 640)+setw([s, U, dt], [19, 26])), 'u.': L(setw([U, dt], [26])), 's.': L(setw([s, dt], [22]))}
    # k whose leg lands on the period
    kd = L(k+move(dt, 400, 330)); c['k, dot in its arm'] = kd
    cells = ''
    for n, cs in c.items():
        P = d(tile(cs, fill=.42 if n == 'dot' else .74)); cells += '<div>'+''.join(f'<svg viewBox="0 0 1000 1000" style="width:{z}px;height:{z}px;background:{bg};color:{fg};border-radius:{z*.14}px"><path d="{P}"/></svg>' for z, bg, fg in ((180, '#14181b', '#fff'), (64, '#dc1f1a', '#fff'), (32, '#14181b', '#fff'), (16, '#14181b', '#fff'), (16, '#fff', '#14181b')))+f'<p>{n}</p></div>'
    shoot(CSS+'<style>body{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}div{display:flex;gap:14px;align-items:end;flex-wrap:wrap}p{width:100%;margin:0}</style>'+cells, 'm5.png', 1260, 760)
