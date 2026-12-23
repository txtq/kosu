from mark import *
def B(**k):
    d=dict(px=5,uw=93,h=21.5,pd=21.5,sw=38,waist=76,a1=40,a2=59,ub=60,ms=-3.5,sp1=28,sp2=29,sw_=74,g=11); d.update(k)
    d.setdefault('w1',d['a1']*t); d.setdefault('w2',(100-d['a2'])*t); return word(**d)
ms=[('a b again',mk(r=40,waist=56,sw=36,a1=38,a2=62)),
('b on baseline 36',mk2(r=36,cy=65,ax=100)),
('c 32',mk2(r=32,cy=69,ax=100,waist=64,sw=40,a2=57)),
('d 32 arm out',mk2(r=32,cy=69,ax=112,waist=64,sw=40,a2=57)),
('e 28',mk2(r=28,cy=73,ax=98,waist=70,sw=42,a2=54,a1=38)),
('f 34 wide',mk2(r=34,cy=67,ax=110,waist=72,sw=44,a2=60,a1=40,g=12)),
('g 38 low waist',mk2(r=38,cy=63,ax=96,waist=62,sw=42,a2=62,a1=38,g=12)),
('h b fat',mk(r=40,waist=64,sw=42,a1=38,a2=62,g=12))]
cells=''.join(f'<figure>{tile(P,150)}<svg width=130 height=150 viewBox="{f(P["box"][0])} -46 {f(P["box"][2])} 148"><path fill="#14181b" d="{P["k"]+P["o"]}"/></svg>{tile(P,32,.14)}{tile(P,16,.1)}<br>{n}</figure>' for n,P in ms)
w=B(); v=B(sw_=78,uw=97,ms=-3.5,sw=40,waist=79,sp1=30,sp2=31)
open('r5.html','w').write(f'<!doctype html><meta charset=utf-8><style>body{{margin:24px;font:14px Helvetica}}main{{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}}figure{{margin:0}}figure svg{{margin-right:8px}}</style>{svg(w,attr="height=230")}&nbsp;&nbsp;&nbsp;{svg(v,attr="height=230")}<br><br>'+''.join(f'{svg(q,attr=f"height={z}")} &nbsp; ' for q in (w,v) for z in (48,22,16))+f'<br><br><main>{cells}</main>')
