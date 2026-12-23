#!/usr/bin/env python3
"""Writes the place symbols into ../types.js, between "/* set */" and "/* end of set */". Run it after changing a drawing here; never edit those lines by hand.
The hand and most drawings come from design/icons/final/make.py. This file redraws three of them and says which part of each one moves:
G(gesture, x, y, inner) turns about x y. Gestures are in ../gestures.css. "F" is the drawing's colour, "K" the colour it is cut from."""
import re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; sys.path.insert(0, str(HERE.parents[1] / 'icons/final')); sys.dont_write_bytecode = True
from make import P, R, O, D, L, T, K, D_, cup, bean, awning, scallops, stool, n

def G(move, x, y, inner, **v):
    hidden = v.get('rest') == 0; css = ''.join(f';--{k}:{a}' for k, a in v.items())
    return f'<g class="g-{move}" style="transform-origin:{n(x)}px {n(y)}px{css}"{" opacity=" + chr(34) + "0" + chr(34) if hidden else ""}>{inner}</g>'
def drop(x, y, r=1.1): return D(f'M{n(x)} {n(y)}c{n(r * .65)} {n(r * .85)} {n(r)} {n(r * 1.4)} {n(r)} {n(r * 1.9)}a{n(r)} {n(r)} 0 0 1-{n(2 * r)} 0c0-{n(r * .5)} {n(r * .35)}-{n(r * 1.05)} {n(r)}-{n(r * 1.9)}z')
def puff(x, y, i): return G('steam', x, y, O(x, y, 1.3), i=i, rest=0)
def cut(name, *at):
    """The drawing's own elements, so a part of it can be picked out."""
    parts = re.findall(r'<g transform[^>]*>.*?</g>|<[^>]+/>', D_[name]); return parts if not at else ''.join(parts[i] for i in at)

S = {}
# --- the same drawings, each with the part that moves
S['espresso'] = G('pour', 14.5, 10.6, drop(14.5, 10.6), rest=0) + G('pour', 14.5, 10.6, drop(14.5, 10.6), rest=0, i=6) + G('sway', 14.6, 3, cut('espresso', 0, 1), by=.5) + cut('espresso', 2, 3)
S['roastery'] = puff(19, -.6, 0) + puff(19.4, -.4, 5) + cut('roastery', 0) + G('roll', 11.6, 16.2, cut('roastery', 1), u='0px')
S['cafe'] = cut('cafe', 0, 1) + G('open', 12, 1.2, cut('cafe', 2), sx=1, sy=.4) + cut('cafe', 3, 4)
S['kitchen'] = G('tip', 6.3, 22.6, cut('kitchen', 0), lean='8deg') + G('tip', 17.6, 22.6, cut('kitchen', 1), lean='-8deg')
S['tearoom'] = G('tip', 13, 14, D_['tearoom'], lean='-20deg') + G('pour', .9, 13.6, drop(.9, 13.6), rest=0)
S['bakery'] = G('squash', 12, 20.3, D_['bakery'], deep=.78)
S['pastry'] = G('squash', 12, 15, cut('pastry', 0, 1), deep=.8) + cut('pastry', 2, 3, 4)
S['doughnut'] = G('roll', 12, 12, D_['doughnut'])
lc = cut('luncheonette'); half = (len(lc) - 3) // 2
S['luncheonette'] = G('slide', 12, 3, ''.join(lc[:2]), far='-7') + lc[2] + G('open', 6, 12.6, ''.join(lc[3:3 + half]), sx=.55, sy=1) + G('open', 18, 12.6, ''.join(lc[3 + half:]), sx=.55, sy=1, i=3)
S['backyard'] = cut('backyard', 2, 3, 4, 5) + G('open', 12, .6, cut('backyard', 0, 1), sx=.3, sy=1.12)
S['takeout'] = G('sway', 6.8, 3.2, cut('takeout', 0, 1), by=.55) + G('squash', 19.3, 22.8, cut('takeout', 2, 3), deep=.84, i=3)
S['bookshop'] = cut('bookshop', 0, 1, 2) + G('tip', 22.2, 18.1, cut('bookshop', 3), lean='14deg') + cut('bookshop', 4)
S['gamecafe'] = G('roll', 7.4, 15.8, cut('gamecafe', 0, 1, 2, 3, 4, 5)) + G('tip', 19.7, 22.6, cut('gamecafe', 6, 7), lean='9deg', i=5)
S['musicspot'] = cut('musicspot', 0, 1, 2, 3) + G('tip', 20, 6, cut('musicspot', 4, 5), lean='-24deg')

# --- redrawn: people along one shared table, who lean in to talk
def sitter(x, i, lean): return G('tip', x, 11.6, O(x, 3.4, 2.6) + P([(x - 3.3, 7.4, 2.6), (x + 3.3, 7.4, 2.6), (x + 3.3, 11.6, .3), (x - 3.3, 11.6, .3)]), lean=lean, i=i)
S['commons'] = sitter(4.1, 0, '9deg') + sitter(12, 4, '-7deg') + sitter(19.9, 2, '-9deg') + R(.2, 13.2, 23.6, 3) + P([(2.8, 15, 0), (5.8, 15, 0), (4.8, 22.8, .5), (1.8, 22.8, .5)]) + P([(18.2, 15, 0), (21.2, 15, 0), (22.2, 22.8, .5), (19.2, 22.8, .5)])
# --- redrawn: an old bentwood chair, hoop within hoop, at a small round table on an iron foot
LEGS = D('M1.800 14.800h2.600c0 3.200-.6 5.700-1.600 8H.4C1.500 20 1.800 17.500 1.800 14.800zM11.800 14.800H9.200c0 3.200.6 5.700 1.600 8h2.400C12.100 20 11.800 17.500 11.800 14.800z')
S['coffeehouse'] = (G('tip', 12, 22.8, L('M2.100 13V6.500a4.700 4.700 0 0 1 9.400 0V13', 2) + L('M5.200 13V7.700a1.600 1.600 0 0 1 3.200 0V13', 1.5) + R(.3, 12.4, 13, 2.9, 1.45) + LEGS, lean='-9deg')
    + cup(16.4, 2.6, 4.8, 4.6, hw=1.5, k=.5) + R(14.8, 9, 9.2, 2.4, 1.2) + R(18.2, 10, 2.4, 9)
    + D('M19.400 17.400c.8 2.600 2 3.500 3.900 3.700a.5.5 0 0 1 .5.5v.7a.5.5 0 0 1-.5.5h-7.800a.5.5 0 0 1-.5-.5v-.7a.5.5 0 0 1 .5-.5c1.900-.2 3.100-1.100 3.900-3.700z'))
# --- redrawn: three shops under one New York cornice, no two fronts the same
B, AW, SH = 22.8, 7.8, 14.5
def scalloped(x0, x1, y0, y1, k, sl=1): return D(f'M{n(x0)} {n(y1)}L{n(x0 + sl)} {n(y0 + .4)}Q{n(x0 + sl)} {n(y0)} {n(x0 + sl + .5)} {n(y0)}H{n(x1 - sl - .5)}Q{n(x1 - sl)} {n(y0)} {n(x1 - sl)} {n(y0 + .4)}L{n(x1)} {n(y1)}' + scallops(y1, x0, x1, k, 1) + 'z')
def front(i, x, awn, hole): return G('open', x + 3.7, AW, awn, sx=1, sy=.3, i=i) + R(x + .8, SH, 5.8, B - SH, .4) + hole
S['type-world'] = (P([(0, 1, .5), (24, 1, .5), (24, 3, .6), (23, 3, 0), (23, 6.2, .3), (1, 6.2, .3), (1, 3, 0), (0, 3, .6)])
    + front(0, 0, P([(1.1, AW, .5), (6.3, AW, .5), (7.4, 13, .4), (0, 13, .4)]), D(f'M3.500 {B + .2}V{n(SH + 2.2)}h2V{B + .2}z', K))
    + front(3, 8.3, scalloped(8.3, 15.7, AW, 11.2, 2), R(10.6, SH + 1.8, 2.8, 2.8, .2, K))
    + front(6, 16.6, D('M16.600 13C16.600 8.800 18.300 7.600 20.300 7.600S24 8.800 24 13z'), D(f'M18.500 {B + .2}V{n(SH + 2.2)}h2V{B + .2}z', K)))
# --- the pigeon of Surprise me: the bird of the logo in one colour (design/logo/chosen/bird-ink.svg), whose head nods along the rim of the cup. And the quiz: someone asks you something
S['surprise'] = ('<g transform="translate(.4 1.2) scale(.2375)">' + D('M4.09 24L53.5 44.16A28 28 0 0 1 40.83 85.11A48 48 0 0 1 4.09 24Z')
    + G('tip', 34.06, 60.5, D('M58 46V25A19.5 19.5 0 0 1 97 25H90V46A40 40 0 0 1 50 86A48 48 0 0 1 46 85.83A28 28 0 0 0 58 46Z'), lean='14deg') + '</g>')
S['quiz'] = G('squash', 7, 22, D('M4.200 2.200h15.600a2.200 2.200 0 0 1 2.200 2.200v11.200a2.200 2.200 0 0 1-2.200 2.200h-7.600l-4.600 4.300c-.5.5-1.100.2-1.100-.5v-3.800H4.200A2.200 2.200 0 0 1 2 15.600V4.400a2.200 2.200 0 0 1 2.200-2.200z')
    + L('M9.100 8.100c0-1.900 1.300-3 3-3s3 1.100 3 2.800c0 2.200-3 2.400-3 4.500', 2.1, 'K') + O(12.1, 14.8, 1.35, K), deep=.84)

if __name__ == '__main__':
    js = HERE.parent / 'types.js'; s = js.read_text(); a, b = s.index('    /* set */\n'), s.index('    /* end of set */')
    key = lambda k: f"'{k}'" if '-' in k else k
    js.write_text(s[:a] + '    /* set */\n' + ''.join(f"    {key(k)}: solid('{v}'),\n" for k, v in S.items()) + s[b:]); print(len(S), 'drawings,', len(''.join(S.values())), 'characters')
