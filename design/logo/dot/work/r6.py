from gen import *
M=dict(S=190,A=704,X=500,R=164,ring=66,mdy=5,mcx=588,ms=.987,at=(125,812.5),top=300,aw=215,foot=540,lw=226)
H='<!doctype html><meta charset=utf-8><style>body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.r{display:flex;gap:24px;align-items:end;margin:6px 0 20px}</style>'
p=dict(P); H+=svg(p,pad=30,style="width:1300px")
H+='<div class=r>'+''.join(svg(p,pad=0,h=h) for h in (120,48,22,16))
p={**P,**M}; H+=''.join(mark(p,px=x) for x in (180,48,32,16))+mark(p,px=16,fg="#14181b",bg="")+'</div>'
open('r6.html','w').write(H)
