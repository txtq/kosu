from gen import *
H='<!doctype html><meta charset=utf-8><style>@font-face{font-family:O;src:url(../../../signs/fonts/overpass.woff2);font-weight:100 900}body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.g{display:grid;grid-template-columns:1fr 1fr;gap:20px}.r{display:flex;gap:30px;align-items:end;margin:6px 0 20px}</style><div class=g>'
for n,q in [('flat k',{}),('k cut at 29',dict(slant=158*T,A=800)),('taller x, squarer o',dict(X=570,ok=.62,hole=250,ow=574)),('squarer o, wider bite',dict(ok=.6,cx=84,ring=58,R=130))]:
    p={**P,**q}
    H+=f'<div>{n}{svg(p,style="width:100%")}<div class=r>{svg(p,pad=0,h=48)}{svg(p,pad=0,h=22)}{svg(p,pad=0,h=16)}</div></div>'
H+='<div style="font:900 330px/1 O;letter-spacing:-8px">kosu.</div><div style="font:700 330px/1 O;letter-spacing:-8px">klhu.</div>'
open('r2.html','w').write(H)
