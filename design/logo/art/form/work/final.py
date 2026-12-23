from lib import *
from r4 import slide,stair,stain,S,wm
from r5 import rot
from r6 import rollm
import r1,r2,sys
grid(r1.I+r2.J,"../roughs.png",8,170)
RUN=2*(2500-24**2)**.5/3   # three treads of equal length
def mk(k,c1,c2,mono=False):
    if k=="slide": return slide(c1,c2)
    if k=="roll": return rollm(c2,c1,12)
    if k=="stair":
        if mono: return stair(c2,c1,RUN,24,6)
        b,vb=stair(None,c1,RUN,24) # the light half tucks one unit under the steps: no seam, no fringe on the rim
        return p("M6.137 26A50 50 0 0 1 93.863 74L92 75H63.6V51H34.4V27H8Z",c2)+b,vb
    # stain: ring centred on the lower left corner of the tile, written without a transform
    Q,q_,t=40,16,52;x=Q;y=t;H=t+Q
    b=(p(f"M{x} 0H{x+t}V{y}H{x+Q}A{Q} {Q} 0 0 0 {x} {y-Q}ZM{x} {y-q_}A{q_} {q_} 0 0 1 {x+q_} {y}H{x}Z",c2)
      +p(f"M{x} {y-Q}A{Q} {Q} 0 1 0 {x+Q} {y}H{x+q_}A{q_} {q_} 0 1 1 {x} {y-q_}Z",c1))
    return b,f"0 0 {x+t} {H}"
F=[("slide",K,O,"Change"),("roll",K,Y,"Round the bend"),("stair",K,P,"Downstairs"),("stain",K,R,"Left on the tile")]
ti={"slide":"the o cut in half and slid: a tunnel over a cup","roll":"a disc leaving its hole in a tile","stair":"a round cut by a flight of steps","stain":"a cup ring over the corner of a tile"}
for k,a_,b_,nm in F:
    b,vb=mk(k,a_,b_)
    open(f"../{k}.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="{ti[k]}">{b}</svg>\n'.replace(' fill-rule="evenodd"','' if k!="roll" else ' fill-rule="evenodd"'))
def box(it,s): # fit in a square
    b,vb=it;return f'<svg viewBox="{vb}" style="width:{s}px;height:{s}px;display:block">{b}</svg>'
h="""<style>body{margin:0;background:#fff;color:#14181b;font:600 20px Helvetica}.r{display:grid;grid-template-columns:400px 400px 280px 640px 150px;gap:46px;align-items:center;padding:46px 60px;border-bottom:1px solid #dfe3e6}
.r>div{display:flex;justify-content:center;align-items:center}.c{height:400px}.t{flex-direction:column;gap:26px}.tab{background:#fff;border-radius:8px 8px 0 0;padding:8px 12px;display:flex;gap:8px;font:500 12px Helvetica;align-items:center}.bar{background:#dfe4e8;padding:8px 10px 0;border-radius:8px}</style>"""
for k,a_,b_,nm in F:
    col=mk(k,K,W);lock=mk(k,a_,b_)
    h+=f"""<div class=r><div>{box(lock,340)}</div><div class=c style="background:{b_}">{box(col,250)}</div><div>{box(mk(k,K,K,True),220)}</div>
<div style="gap:34px;align-items:flex-end">{S(lock,136)}<span style="line-height:0">{wm(139.2)}</span></div><div class=t>{box(lock,32)}{box(lock,16)}<div class=bar><div class=tab>{box(lock,16)}kosu.</div></div></div></div>"""
shoot(h,"../sheet.png",2180,1000,1)
shoot(h.replace("139.2","139.2"),"sheet2x.png",2180,1000,2)

z="<style>body{margin:10px;background:#fff}</style>"+"".join(f"<span style='display:inline-block;margin:6px'>{box(mk(k,a_,b_),n_)}</span>" for k,a_,b_,_ in F for n_ in (32,16))
shoot(z,"small.png",330,60,1)
