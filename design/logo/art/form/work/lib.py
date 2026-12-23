import os
os.environ.setdefault("PLAYWRIGHT_BROWSERS_PATH","$WORK/browsers")
from playwright.sync_api import sync_playwright
K="#14181b";R="#e4251b";Y="#ffc400";B="#1f4fe0";G="#0a8f4d";C="#7a3b12";P="#ff7ab8";O="#ff5a1f";T="#3fd0c9";W="#fff"
n=lambda v:("%.3f"%v).rstrip("0").rstrip(".") if v%1 else str(int(v))
def c(x,y,r): return f"M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 1 1 {n(2*r)} 0a{n(r)} {n(r)} 0 1 1 {n(-2*r)} 0Z"
def q(x,y,w,h): return f"M{n(x)} {n(y)}h{n(w)}v{n(h)}h{n(-w)}Z"
def up(x,y,r): return f"M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 0 1 {n(2*r)} 0Z"      # dome, flat side at y
def dn(x,y,r): return f"M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 0 0 {n(2*r)} 0Z"      # bowl
def rt(x,y,r): return f"M{n(x)} {n(y-r)}a{n(r)} {n(r)} 0 0 1 0 {n(2*r)}Z"
def lf(x,y,r): return f"M{n(x)} {n(y-r)}a{n(r)} {n(r)} 0 0 0 0 {n(2*r)}Z"
def uph(x,y,r,i): return f"M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 0 1 {n(2*r)} 0h{n(i-r)}a{n(i)} {n(i)} 0 0 0 {n(-2*i)} 0Z"
def dnh(x,y,r,i): return f"M{n(x-r)} {n(y)}a{n(r)} {n(r)} 0 0 0 {n(2*r)} 0h{n(i-r)}a{n(i)} {n(i)} 0 0 1 {n(-2*i)} 0Z"
def p(d,f=K): return f'<path fill="{f}" fill-rule="evenodd" d="{d}"/>'
def svg(b,vb="0 0 100 100",a=""): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" {a}>{b}</svg>'
def shoot(html,out,w,h,scale=1):
    with sync_playwright() as pw:
        b=pw.chromium.launch();pg=b.new_page(viewport={"width":w,"height":h},device_scale_factor=scale)
        pg.set_content(html);pg.screenshot(path=out,full_page=True);b.close()
def grid(items,out,cols=6,size=190,small=True):
    h="<style>body{margin:24px;font:600 13px Helvetica;background:#fff;color:#14181b}.g{display:grid;grid-template-columns:repeat(%d,1fr);gap:26px 20px}.i{position:relative}.i>svg{width:%dpx;height:%dpx;display:block;overflow:visible}.s{position:absolute;right:0;bottom:0}.s svg{width:22px;height:22px;overflow:visible}</style><div class=g>"%(cols,size,size)
    for k,(nm,b) in enumerate(items): h+=f"<div class=i><div style='margin-bottom:8px'>{k+1} {nm}</div>{svg(b)}<div class=s>{svg(b)}</div></div>"
    shoot(h+"</div>",out,cols*(size+60)+48,800)
