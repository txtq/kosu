#!/usr/bin/env python3
"""Draws the final symbol set and writes set.json beside itself. Edit this file, never set.json.
One field of 24 x 24, solid shapes, corners .7, cuts 1.6 to 2. The group with stroke="none" keeps any outline set around a symbol from fattening it. P: polygon with rounded corners, R: rectangle, O: disc, L: open line."""
import json, math, sys
from pathlib import Path
n = lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')
def P(pts, r=.7, f=''):
    """Rounded polygon; a point may carry its own radius as a third number."""
    d = ''; m = len(pts)
    for i in range(m):
        x, y = pts[i][:2]; q = pts[i][2] if len(pts[i]) > 2 else r
        a, b = pts[i - 1], pts[(i + 1) % m]
        ua = (a[0] - x, a[1] - y); ub = (b[0] - x, b[1] - y); la, lb = math.hypot(*ua), math.hypot(*ub)
        cos = max(-1, min(1, (ua[0] * ub[0] + ua[1] * ub[1]) / la / lb)); half = math.acos(cos) / 2
        if q <= 0 or half > 1.56: d += ('L' if d else 'M') + f'{n(x)} {n(y)}'; continue
        t = min(q / math.tan(half), la * .5, lb * .5); q = t * math.tan(half)
        s = 1 if ua[0] * ub[1] - ua[1] * ub[0] < 0 else 0
        d += ('L' if d else 'M') + f'{n(x + ua[0] / la * t)} {n(y + ua[1] / la * t)}A{n(q)} {n(q)} 0 0 {s} {n(x + ub[0] / lb * t)} {n(y + ub[1] / lb * t)}'
    return f'<path{f} d="{d}z"/>'
def R(x, y, w, h, r=.7, f=''): return f'<rect{f} x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(r)}"/>'
def O(x, y, r, f=''): return f'<circle{f} cx="{n(x)}" cy="{n(y)}" r="{n(r)}"/>'
def D(d, f=''): return f'<path{f} d="{d}"/>'
def L(d, w=1.6, c='F', cap='butt'): return f'<path fill="none" stroke="{c}" stroke-width="{n(w)}" stroke-linecap="{cap}" stroke-linejoin="round" d="{d}"/>'
K = ' fill="K"'; F = ' fill="F"'
def T(inner, t): return f'<g transform="{t}">{inner}</g>'
def cup(x, y, w, h, f='', c='F', hw=1.6, k=.42):
    """A plain straight-sided cup, round at the foot, handle on the right. x y: top left, w: bowl only."""
    r = h * .55; hy = y + h * .12; hh = h * .52
    return P([(x, y, .3), (x + w, y, .3), (x + w, y + h, r), (x, y + h, r)], 1, f) + L(f'M{n(x + w - .4)} {n(hy + hw / 2)}h{n(w * k * .45)}a{n(hh / 2)} {n(hh / 2)} 0 0 1 0 {n(hh)}h-{n(w * k * .45 + w * .3)}', hw, c)
def bean(x, y, rx, ry, a, f=K, c='F', w=1.5):
    return T(f'<ellipse{f} rx="{n(rx)}" ry="{n(ry)}"/>' + L(f'M{n(-rx - .3)} {n(ry * .12)}C{n(-rx * .35)} {n(-ry * .75)} {n(rx * .35)} {n(ry * .75)} {n(rx + .3)} {n(-ry * .12)}', w, c), f'translate({n(x)} {n(y)}) rotate({a})')
def scallops(y, x0, x1, k, up=0):
    w = (x1 - x0) / k; return ''.join(f'a{n(w / 2)} {n(w / 2)} 0 0 {up} {n(w if not up else -w)} 0' for _ in range(k))
def awning(y0, y1, slope=3, x0=1, x1=23, k=4, q=.22):
    """Shop awning with a scalloped edge, one piece."""
    a, b = x0 + slope, x1 - slope; m = n(y0 + (y1 - y0) * q)
    return D(f'M{n(x0)} {n(y1)}L{n(x0 + slope * (1 - q))} {m}Q{n(a)} {n(y0)} {n(a + .9)} {n(y0)}H{n(b - .9)}Q{n(b)} {n(y0)} {n(x1 - slope * (1 - q))} {m}L{n(x1)} {n(y1)}' + scallops(y1, x0, x1, k, 1) + 'z')
def globe(x, y, r, w=1.6): return O(x, y, r) + L(f'M{n(x - r - 1)} {n(y)}h{n(2 * r + 2)}', w, 'K') + f'<ellipse fill="none" stroke="K" stroke-width="{n(w)}" cx="{n(x)}" cy="{n(y)}" rx="{n(r * .46)}" ry="{n(r + .8)}"/>'
def stool(x, y, w, b=23):
    """Luncheonette stool: thick cushion, post, flared foot."""
    return R(x - w / 2, y, w, 3.6, 1.6) + R(x - 1.4, y + 2, 2.8, b - y - 3) + P([(x - 1.4, b - 3.2, .8), (x + 1.4, b - 3.2, .8), (x + w * .37, b - 1.6, .6), (x + w * .37, b, .5), (x - w * .37, b, .5), (x - w * .37, b - 1.6, .6)], .5)
def person(x, y, b, h=2.5, w=6.2): return O(x, y, h) + P([(x - w / 2, y + h + 1.6, 2.4), (x + w / 2, y + h + 1.6, 2.4), (x + w / 2, b, .5), (x - w / 2, b, .5)])
D_ = {}
# --- coffee
D_['espresso'] = P([(8.6, 1.6), (20.6, 1.6), (20.6, 4.4), (19.6, 4.4, 0), (18.6, 8.6, 1.4), (16.2, 8.6, .2), (16.2, 11.4), (12.8, 11.4), (12.8, 8.6, .2), (10.6, 8.6, 1.4), (9.6, 4.4, 0), (8.6, 4.4)], .6) + P([(.6, 2.2, 1.7), (9, 2.6, 0), (9, 5.4, 0), (.6, 5.8, 1.7)]) + cup(5.6, 13.4, 12.6, 9.2, hw=2)
D_['roastery'] = P([(1.2, 22.8), (1.2, 6), (8, 10.2), (8, 6), (14.8, 10.2), (16.6, 10.2), (17, 1.6), (21, 1.6), (22.4, 22.8)], .6) + bean(11.6, 16.2, 5.6, 4.3, -35, w=1.7)
D_['backyard'] = R(10.8, .6, 2.4, 3, .6) + D('M.6 9.600C1 4.900 5.600 2 12 2s11 2.900 11.400 7.600c0 .7-.6.900-1.100.5-1.800-1.300-4.200-1.300-5.800.1a.9.9 0 0 1-1.200 0c-1.900-1.500-4.700-1.500-6.600 0a.9.9 0 0 1-1.200 0c-1.600-1.400-4-1.400-5.800-.1-.5.4-1.100.2-1.100-.5z') + R(10.8, 7, 2.4, 8) + R(4.8, 13, 14.4, 2.6) + R(.6, 17.6, 22.8, 2.4) + L('M8.400 15L5.400 23M15.600 15L18.600 23', 2.4)
# --- shops and rooms
D_['cafe'] = P([(3.2, 6.8, 0), (20.8, 6.8, 0), (20.8, 22.8), (3.2, 22.8)]) + L('M1 5.800' + scallops(5.8, 1, 23, 4), 3.6, 'K') + awning(1.2, 5.8) + cup(6.4, 12.8, 8, 7, K, 'K', 1.8)
D_['kitchen'] = P([(2, 1.4, .5), (3.8, 1.4, .5), (3.8, 7.4), (5.4, 7.4), (5.4, 1.4, .5), (7.2, 1.4, .5), (7.2, 7.4), (8.8, 7.4), (8.8, 1.4, .5), (10.6, 1.4, .5), (10.6, 9.6, 1.8), (8.1, 12.2, .5), (8.1, 22.6, 1.1), (4.5, 22.6, 1.1), (4.5, 12.2, .5), (2, 9.6, 1.8)], .1) + D('M15.800 21.200V2a.6.6 0 0 1 .7-.6c3.600.6 5.400 4 5.400 8.600v4a.7.7 0 0 1-.7.7h-1.700v6.500a1.400 1.400 0 0 1-1.400 1.400h-.9a1.400 1.400 0 0 1-1.400-1.400z')
D_['takeout'] = P([(1.2, 8.6), (12.4, 8.6), (13.2, 22.8), (.4, 22.8)], .8) + L('M3.600 9.200V6.200a3 3 0 0 1 3-3h.4a3 3 0 0 1 3 3V9.200', 1.9) + P([(16.6, 5.4), (21.8, 5.4), (22.2, 7.4, 0), (23.8, 7.4), (23.8, 10), (14.8, 10), (14.8, 7.4), (16.2, 7.4, 0)], .6) + P([(15.4, 11.8), (23.2, 11.8), (22.2, 22.8), (16.4, 22.8)], .8)
D_['commons'] = L('M.9 8.800L12 1.900L23.100 8.800', 2.5) + person(3.9, 12.8, 22.8) + person(12, 8.8, 22.8) + person(20.1, 12.8, 22.8)
# --- tea
D_['tearoom'] = O(12.2, 3, 1.9) + D('M6.900 8.200a5.300 3.700 0 0 1 10.600 0z') + D('M5.900 10h12.800c.7 1.300 1 2.500 1 3.800 0 3-1.300 5.500-3.200 7.200-.3 1.300-.9 1.800-1.900 1.800H9.800c-1 0-1.600-.5-1.900-1.800-1.200-1.100-2.100-2.500-2.700-4.100C2.700 15.500 2.200 12.200.7 9.600 1.400 8.200 3.600 7.900 4.600 9.400c.4.500.7.900 1.300.6z') + L('M18.600 11.900c5.600-1.400 5.200 6.900-.8 6', 2)
# --- baked
D_['bakery'] = D('M.6 14.600C.6 8 5.400 3.800 12 3.800s11.400 4.200 11.400 10.800v1.800c0 2.600-1.300 3.900-3.900 3.900h-15C1.900 20.300.6 19 .6 16.400z') + ''.join(L(f'M{x + 1.5} 8L{x - 1.5} 14.400', 2, 'K', 'round') for x in (7, 12, 17))
D_['pastry'] = P([(4.6, 2.6, 1.8), (19.4, 2.6, 1.8), (19.4, 15, 0), (4.6, 15, 0)]) + L('M4.600 6.800' + 'c1.850 0 1.850 2.800 3.700 2.800s1.850-2.800 3.700-2.800' * 2, 1.9, 'K', 'square') + R(1, 14.8, 22, 2.6) + R(10.4, 17, 3.2, 4) + R(6, 20.4, 12, 2.6)
D_['doughnut'] = O(12, 12, 11) + O(12, 12, 4.1, K) + O(19.2, 2.6, 3.9, K) + O(23.2, 8.2, 3.3, K)
# --- old
D_['luncheonette'] = cup(8.2, .4, 6.4, 5, hw=1.6) + R(.6, 7, 22.8, 2.8) + stool(6, 12.6, 9.8) + stool(18, 12.6, 9.8)
D_['coffeehouse'] = L('M2 1.800C2.200 7.500 4.200 9.400 4.200 14.200', 2.6, cap='round') + R(2.6, 13, 9.2, 2.8, 1.3) + L('M4.200 15C4 18.500 3.200 20.800 1.600 22.700M10.200 15C10.200 18.500 10.600 20.800 11.600 22.800', 2.4) + cup(15.2, 2.2, 5.4, 5, hw=1.5, k=.5) + R(13.7, 9, 10, 2.5) + R(17.5, 10, 2.4, 10) + P([(17.5, 18.2), (19.9, 18.2), (22.7, 21.2, .6), (22.7, 22.8, .5), (14.7, 22.8, .5), (14.7, 21.2, .6)], .6)
# --- things to do
D_['bookshop'] = R(.8, 4, 5, 14.4) + R(7.6, 1.4, 5.4, 17) + R(7.2, 4.8, 6.2, 2, 0, K) + T(R(-5, -15.4, 5, 15.4), 'translate(22.200 18.100) rotate(-15)') + R(.6, 20.2, 22.8, 2.6)
D_['gamecafe'] = R(.6, 9, 13.6, 13.6, 1.8) + ''.join(O(x, y, 1.55, K) for x, y in ((3.9, 12.3), (10.9, 12.3), (7.4, 15.8), (3.9, 19.3), (10.9, 19.3))) + O(19.4, 5, 3.5) + P([(16.2, 8), (22.6, 8), (22.6, 10.4), (20.9, 10.4, .2), (21.7, 17.6), (23.6, 19.8), (23.6, 22.6), (15.8, 22.6), (15.8, 19.8), (17.1, 17.6), (17.9, 10.4, .2), (16.2, 10.4)], .5)
D_['musicspot'] = R(.8, 2, 22.4, 20, 1.4) + O(9.8, 12, 7.8, K) + O(9.8, 12, 5.8) + O(9.8, 12, 2.1, K) + L('M20 6.400V13.200L15.200 16.300', 2.2, 'K') + O(20, 6, 2, K)
# --- buttons. A button wears the symbol of its most typical place, so one drawing always means one thing. Only "Around the world" has no single place
for b, k in (('coffee', 'espresso'), ('tea', 'tearoom'), ('sweet', 'pastry'), ('old', 'luncheonette'), ('todo', 'gamecafe'), ('cause', 'commons')): D_['type-' + b] = D_[k]
D_['type-world'] = awning(.8, 5, 2.6) + globe(12, 16, 7.4)

# --- write
WHITE, INK = '#ffffff', '#14181b'
FAM = {'coffee': ('#6b3412', WHITE), 'tea': ('#a9cf6b', INK), 'sweet': ('#f065a6', INK), 'old': ('#dc1f1a', WHITE), 'world': ('#1d4fd7', WHITE), 'todo': ('#ffc20a', INK), 'cause': ('#4ddad6', INK)}
KINDS = [('espresso', 'Espresso bar', 'coffee'), ('roastery', 'Roastery', 'coffee'), ('cafe', 'Neighborhood cafe', 'world'), ('kitchen', 'Breakfast & lunch', 'world'),
    ('tearoom', 'Tea room', 'tea'), ('bakery', 'Bakery', 'sweet'), ('pastry', 'Cake & pastry shop', 'world'), ('doughnut', 'Doughnut shop', 'old'),
    ('luncheonette', 'Luncheonette', 'old'), ('coffeehouse', 'Old coffeehouse', 'old'), ('backyard', 'Backyard cafe', 'coffee'), ('takeout', 'Takeout spot', 'world'),
    ('bookshop', 'Bookshop cafe', 'todo'), ('gamecafe', 'Game cafe', 'todo'), ('musicspot', 'Music spot', 'todo'), ('commons', 'Community space', 'world'),
    ('type-coffee', 'Serious coffee', 'coffee'), ('type-tea', 'Tea & matcha', 'tea'), ('type-sweet', 'Sweet tooth', 'sweet'), ('type-old', 'Old New York', 'old'),
    ('type-world', 'Around the world', 'world'), ('type-todo', 'Something to do', 'todo'), ('type-cause', 'Good cause', 'cause')]
if __name__ == '__main__':
    out = {k: {'label': l, 'color': FAM[f][0], 'on': FAM[f][1], 'svg': f'<g stroke="none">{D_[k]}</g>'} for k, l, f in KINDS}
    Path(__file__).with_name('set.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
