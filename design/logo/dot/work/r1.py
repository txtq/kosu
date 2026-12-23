from gen import *
H='<!doctype html><meta charset=utf-8><style>body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.g{display:grid;grid-template-columns:1fr 1fr;gap:20px}.r{display:flex;gap:30px;align-items:end;margin:6px 0 20px}</style><div class=g>'
for n,k,q in [('round u',"round",{}),('foot',"foot",{}),('flat',"flat",{}),('round, deeper, bigger','round',dict(R=145,cx=60,ring=50)),('round uncut','round',{}),('round, dot off','round',dict(cx=110,ring=48))]:
    p={**P,**q}; c=n!='round uncut'
    H+=f'<div>{n}{svg(p,k,c,style="width:100%")}<div class=r>{svg(p,k,c,pad=0,h=48)}{svg(p,k,c,pad=0,h=22)}{svg(p,k,c,pad=0,h=16)}</div></div>'
open('r1.html','w').write(H)
