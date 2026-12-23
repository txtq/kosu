from mark import *
def B(**k):
    d=dict(px=0,uw=92,h=20.5,pd=20.5,sw=38,waist=76,a1=40,a2=59,ub=62,ms=-3,sp1=28,sp2=29,sw_=74,g=11); d.update(k)
    d.setdefault('w1',d['a1']*t); d.setdefault('w2',(100-d['a2'])*t); return word(**d)
w=B()
def full(P,i): return {**P}
o_only=dict(k='',s='',u='',o=w['o'],box=w['box']); 
def ko(solid):
    P=B(waist=66,sw=34); ox=66+63; return dict(k=P['k'],o=disc(ox,50,52)+('' if solid else hole(ox,50,20.5)),s='',u='',**{'.':''},box=(0,-44,ox+52,102))
def u():
    g=11;pd=26;cx=100-pd-0;cy=100-pd
    return None
ms=[('a dot 36',mk()),('b dot 40',mk(r=40,waist=56,sw=36,a1=38,a2=62)),('c arms further',mk(r=36,ax=118)),('d arms shorter',mk(r=36,ax=94)),('e solid o',ko(1)),('f k o',ko(0)),('g thicker, dot 34',mk(r=34,sw=42,waist=64,g=12,a1=38,a2=62,ax=106)),('h dot 30',mk(r=30,sw=44,waist=68,g=13,a1=38,a2=62,ax=104))]
cells=''.join(f'<figure>{tile(P,150)}<svg width=130 height=150 viewBox="{f(P["box"][0])} -46 {f(P["box"][2])} 148"><path fill="#14181b" d="{P["k"]+P["o"]}"/></svg>{tile(P,32,.14)}{tile(P,16,.1)}<br>{n}</figure>' for n,P in ms)
open('r4.html','w').write(f'<!doctype html><meta charset=utf-8><style>body{{margin:24px;font:14px Helvetica}}main{{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}}figure{{margin:0}}figure svg{{margin-right:8px}}</style>{svg(w,attr="height=230")}&nbsp;&nbsp;&nbsp;{svg(B(h=22,pd=22,px=2,r=52),attr="height=230")}<br><br>{svg(w,attr="height=48")} &nbsp; {svg(w,attr="height=22")} &nbsp; {svg(w,attr="height=16")}<br><br><main>{cells}</main>')
