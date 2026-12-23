from gen import *
H='<!doctype html><meta charset=utf-8><style>body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.r{display:flex;gap:24px;align-items:end;margin:6px 0 20px}</style><div class=r style="flex-wrap:wrap">'
B=dict(S=190,A=704,X=500,R=150,ring=62,mdy=4,mcx=610,ms=.987,at=(125,812.5),top=300,aw=205,foot=530,lw=212)
L=[B,{**B,'R':165,'mcx':600},{**B,'top':270,'foot':505,'X':510},{**B,'R':170,'mcx':592,'ring':66,'foot':540,'lw':225},{**B,'S':176,'top':280,'aw':190,'foot':500,'lw':196,'R':158,'mcx':605},{**B,'S':176,'A':740,'top':270,'aw':190,'foot':500,'lw':200,'R':150,'mcx':575,'at':(145,830)}]
for i,q in enumerate(L):
    p={**P,**q}; H+=f'<div>{i+1}<div class=r>{mark(p,px=180)}{mark(p,px=48)}{mark(p,px=32)}{mark(p,px=16)}{mark(p,px=16,fg="#14181b",bg="")}</div></div>'
open('r5.html','w').write(H)
