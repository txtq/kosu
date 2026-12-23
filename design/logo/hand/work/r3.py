from brush import *; from r1 import show, dab, setw
from r2 import path, ell, stem, TOP, T, lf
def S():
    return path([(404, 404, None, 124), (240, 512, 180), (26, 360, -90), (150, 210, -28), (280, 124, -90), (194, 60, 180), (84, 134, 124, None), (-6, 82, None, -52), (184, -14, 0), (428, 154, 90), (280, 310, 152), (168, 386, 90), (246, 438, 0), (322, 356, -58, None)])
def O(tilt=6, a=86, b=174, w=240): return ell(w, 250, w, 264, 0)+[rev(ell(w-2, 250, a, b, tilt)[0])]
def U_(foot=14):
    a = path([(0, 454, None, -89), (4, 196, -90), (196, -14, 0), (420, 190, 58, None), (420, 330, None, 238), (230, 76, 180), (156, 206, 90), (158, 547, 89, None)])
    return a+stem(415, 500, foot, 158, 146, 154)
def K(foot=14):
    return stem(79, 712, foot, 160, 146, 154)+path([(70, 232, None, 43), (346, 516, 45, None), (420, 388, None, 208), (262, 268, 222, -32), (392, 130, -54), (600, -40, -24, None), (440, -66, None, 142), (268, 74, 126), (206, 224, 112, 224), (70, 110, None, None)], inner=2)
def dA(): return move(dab(204, 178), 0, 78)
def dB(L=118, W=196):  # laid down on its chisel, drawn along 29 degrees, lifted round
    p = path([(0, L/2, None, 28), (W*.5, 88, 0), (W, 0, -90), (W*.5, -88, 180), (0, -L/2, 152, None)], 26)
    return move(xf(p, lambda z: z*u(29)), 0, 38)
def dC(): # a flat dab, both ends cut
    p = path([(0, 62, None, 30), (100, 86, 0), (190, 60, -32, None), (190, -62, None, 210), (92, -86, 180), (0, -60, 148, None)], 22)
    return move(xf(p, lambda z: z*u(29)), 0, 30)
def word(dot, dy=16, gaps=(-128, 18, 18, 24), lean=6): return slant(setw([K(), move(O(), 0, dy), S(), U_(), dot], list(gaps)), lean)
if __name__ == '__main__': show([('3a', word(dA())), ('3b', word(dB())), ('3c', word(dC()))], 'r3.png')
