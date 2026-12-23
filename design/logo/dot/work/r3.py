from gen import *
H='<!doctype html><meta charset=utf-8><style>body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.g{display:grid;grid-template-columns:1fr 1fr;gap:20px}.r{display:flex;gap:24px;align-items:end;margin:6px 0 20px}</style><div class=g>'
for n,q in [('A',{}),('B rounder o, tighter',dict(ok=.56,sp=(6,16,38)))]:
    p={**P,**q}
    H+=f'<div>{n}{svg(p,style="width:100%")}<div class=r>{svg(p,pad=0,h=48)}{svg(p,pad=0,h=22)}{svg(p,pad=0,h=16)}</div></div>'
H+='</div><div class=r style="flex-wrap:wrap">'
for i,q in enumerate([dict(R=150,ring=58,mcx=500),dict(R=165,ring=60,mcx=560),dict(R=185,ring=64,mcx=540),dict(R=150,ring=60,mcx=620),dict(R=170,ring=62,mcx=500,mdy=30,mh=.66),dict(R=200,ring=70,mcx=560,mh=.66)]):
    p={**P,**q}; H+=f'<div>{i+1}<div class=r>{mark(p,px=180)}{mark(p,px=48)}{mark(p,px=32)}{mark(p,px=16)}{mark(p,px=16,fg="#14181b",bg="")}</div></div>'
open('r3.html','w').write(H)
