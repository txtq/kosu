from brush import *; from r1 import show, setw
from r2 import path, ell, stem, TOP, T
def S():
    return path([(412, 398, None, 118), (244, 514, 180), (26, 366, -90), (222, 182, -24), (288, 118, -90), (200, 60, 180), (86, 140, 124, None), (-8, 90, None, -58), (188, -14, 0), (434, 152, 90), (216, 342, 155), (166, 394, 90), (246, 440, 0), (326, 350, -62, None)])
def O(tilt=3, a=90, b=172, w=242): return ell(w, 250, w, 264, 0)+[rev(ell(w-2, 252, a, b, tilt)[0])]
def U_(foot=14):
    a = path([(0, 454, None, -89), (4, 190, -90), (190, -14, 0), (420, 200, 56, None), (420, 330, None, 236), (232, 80, 180), (156, 206, 90), (158, 547, 89, None)])
    return a+stem(420, 506, foot, 162, 144, 156)
def K(foot=14, long=0):
    if long: leg = [(262, 268, 222, -34), (400, 120, -50), (820, -76, -10, None), (806, -104, None, 176), (452, -40, 146), (270, 90, 128), (200, 222, 122, 222)]
    else: leg = [(262, 268, 222, -34), (396, 124, -52), (610, -44, -26, None), (446, -72, None, 142), (276, 78, 128), (200, 222, 122, 222)]
    return stem(79, 716, foot, 164, 142, 156)+path([(70, 232, None, 43), (346, 516, 45, None), (420, 388, None, 208)]+leg+[(70, 104, None, None)], inner=2)
def dot(L=96, W=190, H=182):
    p = path([(0, L/2, None, 50), (W*.52, H/2, 0), (W, 0, -90), (W*.52, -H/2, 180), (0, -L/2, 130, None)], 16)
    return move(xf(p, lambda z: z*u(29)), 0, 32)
def word(long=0, dy=18, gaps=(-126, 16, 18, 26), lean=6, sy=0): return slant(setw([K(long=long), move(O(), 0, dy), move(S(), 0, sy), U_(), dot()], list(gaps)), lean)
if __name__ == '__main__': show([('4a', word()), ('4b long leg', word(1, 34, (-346, 16, 18, 26))), ('4c bounce, lean 10', word(0, 34, (-126, 10, 16, 24), 10, -14))], 'r4.png')
