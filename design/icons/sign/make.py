#!/usr/bin/env python3
"""The trade sign set: writes set.json. Then: sheet.py set.json . 13
Shapes: R box, O disc, P solid path, A free line, k* the same cut out of the solid."""
import json
from pathlib import Path
def R(x, y, x2, y2, r=.7, c=''): return f'<rect x="{x}" y="{y}" width="{round(x2-x,2)}" height="{round(y2-y,2)}" rx="{r}"{c}/>'
def O(x, y, r, c=''): return f'<circle cx="{x}" cy="{y}" r="{r}"{c}/>'
def P(d, c=''): return f'<path d="{d}"{c}/>'
def A(d, w=2.2, col='F', cap='butt'): return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'
K = ' fill="K"'
kR = lambda *a: R(*a, c=K) if len(a) == 5 else R(*a, .4, K)
kO = lambda *a: O(*a, K)
kP = lambda d: P(d, K)
kA = lambda d, w=1.6, cap='butt': A(d, w, 'K', cap)
def T(s, dx, dy, sc=1, rot=''): return f'<g transform="translate({dx} {dy}) scale({sc}){rot}">{s}</g>'
def cup(x, y, w, h, f=''):  # straight sided cup, no handle, rounded foot
    r = min(w*.32, h*.6); return P(f'M{x} {y}h{w}v{round(h-r,2)}a{r} {r} 0 0 1-{r} {r}h-{round(w-2*r,2)}a{r} {r} 0 0 1-{r}-{r}z', f)

D = {}
bean = lambda x, y, s: f'<g transform="translate({x} {y}) rotate(35) scale({s})"><ellipse rx="3.200" ry="4.500" fill="K"/><path d="M.3-5C-1.500-2 1.700-1 0 1.200S-.8 4 0 5" fill="none" stroke="F" stroke-width="1.500"/></g>'
# espresso machine from the side: tank, head, portafilter with its handle out front, a cup on the tray
D['espresso'] = D['type-coffee'] = (P('M1.500 1H18.500a1 1 0 0 1 1 1V6a1 1 0 0 1-1 1H17.800V8H10.800V7H5.800V20H22.700a1 1 0 0 1 1 1V23.300H.5V2a1 1 0 0 1 1-1z')
  + R(9.900, 9.600, 24, 12) + R(12.800, 11.500, 15.800, 13.200, .3) + cup(10, 14.700, 8.600, 5.600) + A('M18.400 15.900h.8a1.300 1.300 0 0 1 0 2.600h-1.200', 1.300))
# sack of beans with its top tied off
D['roastery'] = (P('M4.500 .8 7.600 2.200 12 .8 16.400 2.200 19.500 .8 21 6.500H3z') + P('M4.300 8.100H19.700C21.200 11.500 22.300 15 22.300 18.500c0 3.300-1.600 5-4.500 5H6.200c-2.900 0-4.500-1.700-4.500-5 0-3.500 1.100-7 2.600-10.400z') + bean(12, 15.800, 1.300))
# blade sign on its bracket, a cup and saucer cut out of it
D['cafe'] = (R(0, 0, 2.400, 11) + R(0, 1.300, 24, 3.600) + R(7, 3, 9.200, 7, 0) + R(18.800, 3, 21, 7, 0) + R(4, 6, 24, 23.800, 1.200)
  + kP('M7.700 9.300h9.800v4.600a3.600 3.600 0 0 1-3.600 3.600h-2.600a3.600 3.600 0 0 1-3.600-3.600z') + kA('M17.400 10.800h1.200a1.900 1.900 0 0 1 0 3.800h-1.200', 1.600) + kR(6.800, 19, 20.200, 20.900))
# fork, plate, knife
D['kitchen'] = (R(0, 1, 1.500, 9, .5) + R(2.200, 1, 3.700, 9, .5) + R(4.400, 1, 5.900, 9, .5) + P('M0 7.500h5.900v1a3 3 0 0 1-1.700 2.700V22a1 1 0 0 1-1 1h-.5a1 1 0 0 1-1-1V11.200A3 3 0 0 1 0 8.500z')
  + O(13.050, 12, 5.700) + '<circle cx="13.050" cy="12" r="3.900" fill="none" stroke="K" stroke-width="1.300"/>' + P('M20.200 2.200c0-.8.600-1.200 1.300-1.200 1.500 0 2.500 3 2.500 7v5.500h-1.300V22a1 1 0 0 1-1 1h-.5a1 1 0 0 1-1-1z'))
pot = (P('M7.800 8.600H17c2 1.200 3.100 3.300 3.100 5.600 0 3-1.700 5.600-4.300 7H9c-2.200-1.200-3.700-3.200-4.100-5.600L.6 9.900 2.700 8.300l3 2.400c.5-.8 1.200-1.600 2.100-2.100z')
  + P('M7.900 7c.8-1.600 2.400-2.400 4.500-2.400S16.100 5.400 16.900 7z') + O(12.400, 3.200, 1.800) + A('M18.600 10.400h1.700a2.600 2.600 0 0 1 2.600 2.600v.7a3.500 3.500 0 0 1-3.500 3.500h-.8', 2.200))
D['tearoom'] = T(pot, -.3, -.3, 1.040)
D['type-tea'] = T(pot, -.2, .3, .8) + cup(18, 13.300, 6, 4) + R(0, 18.800, 24, 21.200) + R(2.500, 20, 5, 23.500, .4) + R(19, 20, 21.500, 23.500, .4)
# loaf with three cuts
D['bakery'] = (P('M7.500 4H16.500C21.500 4 24 8 24 12.700c0 4.300-2.200 6.800-5.500 6.800H5.500C2.200 19.500 0 17 0 12.700 0 8 2.500 4 7.500 4z') + kA('M4.700 13 8.200 3.500M10.700 13 14.200 3.500M16.700 13 20.200 3.500', 1.700))
# iced cake on a stand; the same cake under glass for the button
def cake(x, y, w, h, n, ice, gap):
    r = w/n/2; d = f'M{x+1.200} {y}H{x+w-1.200}a1.200 1.200 0 0 1 1.200 1.200V{y+ice}' + f'a{r:.3f} {r:.3f} 0 0 1-{2*r:.3f} 0'*n + f'V{y+1.200}a1.200 1.200 0 0 1 1.200-1.200z'
    return R(x, y+1.500, x+w, y+h, 0) + P(d, f' fill="K" stroke="K" stroke-width="{2*gap}"') + P(d)
D['pastry'] = (cake(3, 5, 18, 11, 4, 3.300, 1.500) + O(12, 2.100, 1.900) + R(0, 15.500, 24, 17.900) + P('M10.700 17h2.600v3.700h4a1 1 0 0 1 1 1V23.500H5.700V21.700a1 1 0 0 1 1-1h4z'))
D['type-sweet'] = (cake(5.400, 6.700, 13.200, 11, 3, 2.700, 1.400) + O(12, 1.500, 1.500) + A('M2 18V12.300a10 10 0 0 1 20 0V18', 1.900) + R(0, 17.300, 24, 19.500) + P('M10.700 18.500h2.600v2.700h4a1 1 0 0 1 1 1V23.500H5.700V22.200a1 1 0 0 1 1-1h4z'))
# one ring, one bite
D['doughnut'] = P('M12 .7A11.300 11.300 0 1 0 23.300 12 3 3 0 0 1 19.600 8.800 3 3 0 0 1 16.200 5 3.200 3.200 0 0 1 12 .7z') + kO(12, 12, 4)
# cup on the counter, three swivel stools
st = lambda x: R(x-3.200, 11, x+3.200, 14.200, 1.500) + R(x-.95, 13.500, x+.95, 21.500, 0) + P(f'M{x-2.400} 23.300c0-1.500 1-2.500 2.400-2.500s2.400 1 2.400 2.500z')
D['luncheonette'] = D['type-old'] = cup(8.300, .4, 6.400, 4.800) + A('M14.500 1.500h.9a1.300 1.300 0 0 1 0 2.600h-1', 1.300) + R(0, 6.200, 24, 9.200, .7) + st(3.200) + st(12) + st(20.800)
# bentwood chair at a pedestal table
D['coffeehouse'] = (A('M1.300.8C1.500 6 3.900 8.500 3.900 13.500c0 4-1 6.500-2.300 9.700M10.500 14.500c0 3.500.7 6 1.500 8.700', 2.200) + A('M2.700 7.600c4 .2 5.700 2 5.900 5.900', 1.700) + R(2.300, 13, 12.200, 15.500, 1.200)
  + cup(15.700, 4, 5.600, 4.300) + R(13.200, 9.500, 24, 11.900, 1) + R(17.500, 11, 19.700, 21.500, 0) + P('M14.300 23.200c0-1.800 1.700-2.800 4.300-2.800s4.300 1 4.300 2.800z'))
# table umbrella behind a picket fence
pk = lambda x: P(f'M{x} 14.200l1.750-2.200 1.750 2.200V23.200h-3.500z')
D['backyard'] = (P('M12 .2C18 .2 23 4 24 9.700c-2.200-1.500-5.600-1.500-8 0-2.400-1.500-5.600-1.500-8 0-2.400-1.500-5.800-1.500-8 0C1 4 6 .2 12 .2z') + kA('M11.300-.5C9 2.500 8 6 8 10.500M12.700-.5C15 2.500 16 6 16 10.500', 1.300)
  + ''.join(pk(round(i*5.125, 2)) for i in range(5)) + R(0, 16.300, 24, 18.700, 0) + R(10.900, 8, 13.100, 15, 0))
# service window, a bag with handles and a lidded paper cup on the ledge
D['takeout'] = (R(0, .8, 24, 5.300) + R(1, 4, 3, 19, 0) + R(21, 4, 23, 19, 0) + R(0, 18.900, 24, 22.700) + R(4.900, 10.700, 12.900, 19.500, .3) + A('M6.500 11V9.200a1.200 1.200 0 0 1 1.200-1.200h2.400a1.200 1.200 0 0 1 1.200 1.200V11', 1.400) + R(14.200, 9.200, 19.600, 11, .5) + P('M14.700 12.500h4.400L18.500 19h-3.200z'))
D['bookshop'] = (R(.3, 4, 4.500, 19) + R(6.100, 1, 11, 19) + kR(6.100, 4.600, 11, 6.200, 0) + f'<g transform="rotate(-18 17.700 19)">{R(17.700, 3, 22, 19)}</g>' + R(0, 20.300, 24, 23))
D['gamecafe'] = (R(0, 9, 13.500, 22.500, 1.800) + ''.join(kO(a, b, 1.450) for a, b in ((3.500, 12.500), (10, 12.500), (6.750, 15.750), (3.500, 19), (10, 19)))
  + O(19.500, 5, 3.400) + R(16.200, 9.200, 22.800, 11.200, .6) + P('M17.700 11h3.600c0 3.500.9 5.800 2.700 7.500v3a1 1 0 0 1-1 1H16a1 1 0 0 1-1-1v-3c1.800-1.700 2.700-4 2.700-7.500z'))
D['musicspot'] = (R(0, 2.500, 24, 21.500, 1.600) + kO(9.700, 12, 7.700) + O(9.700, 12, 5.900) + kO(9.700, 12, 2.200) + kA('M20.500 5v8.500L15.600 17.200', 1.900))
# three people along one table
per = lambda x: O(x, 4.300, 2.500) + P(f'M{x-3.200} 13.300V10.700a2.700 2.700 0 0 1 2.700-2.700h1a2.700 2.700 0 0 1 2.700 2.700v2.600z')
D['commons'] = D['type-cause'] = per(3.500) + per(12) + per(20.500) + R(0, 14.900, 24, 17.500) + R(2.500, 17, 5, 22.500, .4) + R(19, 17, 21.500, 22.500, .4)
# one New York building, two shops on the ground floor, each with its own awning
D['type-world'] = (R(0, .5, 24, 3.200, .6) + R(1, 2, 23, 9.300, 0) + ''.join(kR(x, 4.700, x+2.700, 7.900, 0) for x in (3, 8.100, 13.200, 18.300)) + P('M1 13H10.600V23.500H1zM13.400 13H23V23.500H13.400z')
  + kP('M2.700 13H9V24H6.800V19.300H2.700zM15 13H21.300V19.300H17.200V24H15z') + P('M.8 10.900H10.400L11.200 14.800a1.867 1.900 0 0 1-3.734 0 1.867 1.900 0 0 1-3.733 0A1.867 1.900 0 0 1 0 14.800z') + P('M13.600 10.900H23.200L24 16.700H12.800z'))
# open book and a die on a cafe table
D['type-todo'] = (R(13.500, 4.500, 22, 13, 1.300) + kO(16.100, 7.100, 1.250) + kO(19.400, 10.400, 1.250) + P('M1 3.500c1.900 0 3.700.4 5 1.400V13c-1.300-.6-3.100-.9-5-.9zM12 3.500c-1.900 0-3.200.4-4.400 1.400V13c1.200-.6 2.500-.9 4.400-.9z') + R(0, 14.500, 24, 16.900) + R(10.800, 16, 13.200, 21.500, 0) + R(6.500, 21, 17.500, 23.300))

F = {'coffee': ('#6b3412', '#ffffff'), 'tea': ('#a9cf6b', '#14181b'), 'sweet': ('#f065a6', '#14181b'), 'old': ('#dc1f1a', '#ffffff'), 'world': ('#1d4fd7', '#ffffff'), 'todo': ('#ffc20a', '#14181b'), 'cause': ('#4ddad6', '#14181b')}
N = [l.split('|') for l in '''espresso|Espresso bar|coffee
roastery|Roastery|coffee
cafe|Neighborhood cafe|world
kitchen|Breakfast & lunch|world
tearoom|Tea room|tea
bakery|Bakery|sweet
pastry|Cake & pastry shop|world
doughnut|Doughnut shop|old
luncheonette|Luncheonette|old
coffeehouse|Old coffeehouse|old
backyard|Backyard cafe|coffee
takeout|Takeout spot|world
bookshop|Bookshop cafe|todo
gamecafe|Game cafe|todo
musicspot|Music spot|todo
commons|Community space|world
type-coffee|Serious coffee|coffee
type-tea|Tea & matcha|tea
type-sweet|Sweet tooth|sweet
type-old|Old New York|old
type-world|Around the world|world
type-todo|Something to do|todo
type-cause|Good cause|cause'''.split('\n')]
out = {i: {'label': l, 'color': F[f][0], 'on': F[f][1], 'svg': D[i]} for i, l, f in N}
here = Path(__file__).parent
(here / 'set.json').write_text(json.dumps(out, indent=1, ensure_ascii=False))
