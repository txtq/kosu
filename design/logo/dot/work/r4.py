from gen import *
H='<!doctype html><meta charset=utf-8><style>body{margin:20px;background:#fff;color:#14181b;font:14px sans-serif}svg{display:block}.r{display:flex;gap:24px;align-items:end;margin:6px 0 20px}</style><div class=r style="flex-wrap:wrap">'
L=[dict(R=170,ring=60,mh=.68),dict(R=190,ring=60,mh=.68),dict(R=190,ring=66,mh=.7,S=180,gap=40),dict(R=176,ring=64,mh=.7,S=190,gap=64,X=560,top=300,aw=205),dict(R=205,ring=64,mh=.7,S=180,X=590,top=300,aw=200),dict(R=150,ring=64,mcx=610,mh=.64,S=180,foot=510,lw=200,aw=200)]
for i,q in enumerate(L):
    p={**P,**q}; H+=f'<div>{i+1}<div class=r>{mark(p,px=180)}{mark(p,px=48)}{mark(p,px=32)}{mark(p,px=16)}{mark(p,px=16,fg="#14181b",bg="")}</div></div>'
open('r4.html','w').write(H)
