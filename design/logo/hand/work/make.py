from logo import *; from pic import shoot
import base64, os
from playwright.sync_api import sync_playwright
OUT = 'design/logo/hand/'
W = word(); start = W[-1][0][0]; let, dt = W[:-2], W[-2:-1]; b = bbox(let+dt); PL, PD = d(let), d(dt)
pad = 0; VB = f'-8 {-b[3]-8:.0f} {b[2]+24:.0f} {b[3]-b[1]+16:.0f}'; ratio = (b[2]+24)/(b[3]-b[1]+16)
M = tile(mark(), fill=.8); PM = d(M)
print('viewBox', VB, 'points:', sum(len(c) for c in let+dt), 'start', start)
WM = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{VB}" fill="currentColor" role="img" aria-label="kosu."><path class="letters" d="{PL}"/><path class="period" d="{PD}"/></svg>'
CSSM = f'''.period{{transform-origin:{start.real:.0f}px {-start.imag:.0f}px;animation:lay 560ms cubic-bezier(.4,0,.2,1) both}}
@keyframes lay{{0%{{transform:rotate(-29deg) scale(.1,.62) rotate(29deg)}}48%{{transform:rotate(-29deg) scale(1.08,.97) rotate(29deg)}}74%{{transform:rotate(-29deg) scale(.98,1.02) rotate(29deg)}}100%{{transform:none}}}}
@media (prefers-reduced-motion:reduce){{.period{{animation:none}}}}'''
open(OUT+'wordmark.svg', 'w').write(WM+'\n')
open(OUT+'wordmark-motion.svg', 'w').write(WM.replace('<path class="letters"', f'<style>{CSSM}</style><path class="letters"')+'\n')
MK = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" role="img" aria-label="kosu."><rect width="1000" height="1000" rx="110" fill="#14181b"/><path fill="#fff" d="{PM}"/></svg>'
open(OUT+'mark.svg', 'w').write(MK+'\n')
def wm(h, col='inherit', extra=''): return WM.replace('<svg ', f'<svg style="height:{h}px;width:{h*ratio:.1f}px;color:{col};{extra}" ', 1)
def mk(z, bg='#14181b', fg='#fff', r=.11): return f'<svg viewBox="0 0 1000 1000" style="width:{z}px;height:{z}px;background:{bg};border-radius:{z*r}px"><path fill="{fg}" d="{PM}"/></svg>'
FAM = [('Serious coffee', '#6b3412', '#fff'), ('Tea &amp; matcha', '#0b7a3b', '#fff'), ('Sweet tooth', '#f065a6', '#14181b'), ('Old New York', '#dc1f1a', '#fff'), ('Around the world', '#1d4fd7', '#fff'), ('Something to do', '#ffc20a', '#14181b'), ('Good cause', '#4ddad6', '#14181b')]
def row(p, phone):
    """the site's own top row, with the wordmark put in it in this browser only"""
    pg = p.new_context(viewport={'width': 390 if phone else 1360, 'height': 700}, device_scale_factor=2, is_mobile=phone, has_touch=phone).new_page()
    pg.goto('http://localhost:8771/site/'); pg.wait_for_timeout(2500)
    pg.evaluate("""([svg,phone])=>{const a=document.createElement('a');a.innerHTML=svg;a.style.cssText='display:flex;align-items:center;flex:none;color:#14181b;padding-right:'+(phone?6:12)+'px';document.querySelector('.topline').prepend(a);document.querySelectorAll('.topline a svg').forEach(s=>s.style.display='block')}""", [wm(22, '#14181b'), phone]); pg.wait_for_timeout(300)
    f = f'row-{"phone" if phone else "desk"}.png'; pg.screenshot(path=f, clip={'x': 0, 'y': 0, 'width': 390 if phone else 680, 'height': 200}); return 'data:image/png;base64,'+base64.b64encode(open(f, 'rb').read()).decode()
with sync_playwright() as p:
    br = p.chromium.launch(); r1, r2 = row(br, False), row(br, True)
    frames = ''.join(f'<div class="f f{t}">{wm(64)}</div>' for t in (0, 60, 120, 190, 270, 560)); fc = ''.join(f'.f{t} .period{{animation-delay:-{t}ms;animation-play-state:paused}}' for t in (0, 60, 120, 190, 270, 560))
    html = f'''<style>*{{box-sizing:border-box}}body{{margin:0;font:15px/1.3 system-ui;color:#14181b;background:#fff;width:1600px}}svg{{display:block;flex:none;fill:currentColor}}section{{padding:56px 80px 0}}p{{margin:0 0 18px;color:#5c666d}}
.r{{display:flex;gap:56px;align-items:flex-end}}.g{{display:grid;grid-template-columns:repeat(4,1fr)}}.g>div{{height:200px;display:grid;place-items:center}}{CSSM}{fc}.st .period{{animation:none}}</style>
<section class="st" style="padding:110px 80px 90px;display:grid;place-items:center">{wm(900/ratio*1.2)}</section>
<div class="g st"><div style="border-top:1px solid #dfe4e7">{wm(84)}</div><div style="background:#14181b">{wm(84, '#fff')}</div>{''.join(f'<div style="background:{c}">{wm(84, o)}</div>' for n, c, o in FAM[:2])}</div>
<div class="g st" style="grid-template-columns:repeat(5,1fr)">{''.join(f'<div style="background:{c}">{wm(72, o)}</div>' for n, c, o in FAM[2:])}</div>
<section class="st"><p>The word 200, 48, 22 and 16 px wide to tall: 200 and 48 px wide, then 22 and 16 px tall</p><div class="r">{wm(200/ratio)}{wm(48/ratio)}{wm(22)}{wm(16)}</div></section>
<section style="display:grid;grid-template-columns:1fr 1fr;gap:60px"><div><p>Tab and home screen: 180, 32, 16 px</p><div class="r" style="gap:32px">{mk(180, r=.22)}{mk(32)}{mk(16)}{mk(32, '#fff', '#14181b')}{mk(16, '#fff', '#14181b')}</div></div><div><p>On the family colours</p><div class="r" style="gap:12px">{''.join(mk(72, c, o) for n, c, o in FAM)}</div></div></section>
<section style="display:grid;grid-template-columns:680px 390px;gap:80px"><div><p>In the site's top row, 22 px</p><img src="{r1}" width="680"></div><div><p>On a phone</p><img src="{r2}" width="390"></div></section>
<section style="padding-bottom:70px"><p>The period is laid down in one stroke, 0.56 s: chisel touches, draws out along 29 degrees, lifts</p><div class="r" style="gap:48px">{frames}</div></section>'''
    html = html.replace('The word 200, 48, 22 and 16 px wide to tall: 200 and 48 px wide, then 22 and 16 px tall', '200 and 48 px wide, then 22 and 16 px tall')
    pg = br.new_page(viewport={'width': 1600, 'height': 1000}, device_scale_factor=2); pg.goto('http://localhost:8771/site/SPEC.md'); pg.set_content(html); pg.wait_for_timeout(500); pg.screenshot(path=OUT+'sheet.png', full_page=True)
    pg = br.new_page(viewport={'width': 180, 'height': 180}); pg.set_content(f'<body style="margin:0">{mk(180, r=0)}'); pg.screenshot(path=OUT+'icon-180.png'); br.close()
shoot(CSS+wm(900/ratio)+f'<div style="display:flex;gap:40px;align-items:end;margin-top:30px">{mk(400,r=0)}{svg(dot(),300)}</div>', 'final900.png', 960, 860, 2)
from PIL import Image
i = Image.open('final900.png'); i.resize((i.width*3//4, i.height*3//4), 1).save('final900.png')
