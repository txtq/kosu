from r6 import *
from PIL import Image
L = lambda c: slant(c, 7); big = lambda s: xf(dot(), lambda p: p*s)
def at_(cs, k, x, y): return xf(cs, lambda p: p*k+complex(x, y))
c = {}
c['a k alone, heavier'] = tile(L(KM(0, (640, -30), 24)), fill=.78)
c['e k. bigger dot, on the leg tip'] = tile(L(KM(0, (610, -40), 16)+move(big(1.25), 520, 18)), fill=.8)
c['g dot rolls off the leg'] = tile(L(KM(20, (700, -40), 16)+move(big(1.25), 540, 60)), fill=.82)
c['h cropped k, dot'] = at_(L(KM(0, (640, -30), 10)+move(big(1.3), 555, 30)), 1.32, 20, -935)
c['i cropped k'] = at_(L(KM(0, (640, -30), 10)), 1.45, 60, -960)
c['j ko, cropped, no'] = tile(L(setw([K(), move(O(), 0, 18), dot()], [-128, 20])), fill=.86)
cells = ''
for n, cs in c.items():
    P = d(cs); cells += '<div>'+''.join(f'<svg viewBox="0 0 1000 1000" style="width:{z}px;height:{z}px;background:{bg};color:{fg};border-radius:{z*.1}px"><path d="{P}"/></svg>' for z, bg, fg in ((180, '#14181b', '#fff'), (64, '#ffc20a', '#14181b'), (32, '#14181b', '#fff'), (16, '#14181b', '#fff'), (16, '#fff', '#14181b')))+f'<p>{n}</p></div>'
shoot(CSS+'<style>body{margin:20px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}div{display:flex;gap:14px;align-items:end;flex-wrap:wrap}p{width:100%;margin:0}</style>'+cells, 'm7.png', 1260, 510)
im = Image.open('m7.png'); out = Image.new('RGB', (1260, 830), 'white'); out.paste(im, (0, 0))
for i in range(6):
    x = 20+(i % 3)*413; y = 20+(i//3)*231
    out.paste(im.crop((x+300, y+164, x+380, y+180)).resize((400, 80*1), 0).resize((400, 80), 0), (10+(i % 3)*413, 520+(i//3)*150))
out.save('m7.png')
