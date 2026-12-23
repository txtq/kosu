from cut import *; from shoot import shoot; import os
W='#fff'; HP='#ea4c89'; I=[]
def a(n,g,*s): I.append((n,g,''.join(s)))
a('p1 fat short neck',W,P('M2 31L60 28C62 56 57 78 45 95C17 98 3 73 2 31Z',B),P('M50.5 94C61 78 66 58 65 28C65.6 14 72 7 81 7C90 7 96 14 98 30L83.5 31.5C86 62 74 85 50.5 94Z',R))
a('p2 wide head',W,P('M2 36L55 33C57 58 53 78 42 95C16 97 3 74 2 36Z',B),P('M47.5 94C57 78 61 58 60 32C61 14 69 6 79 6C90 6 97 15 98 33L81 34.5C83 64 71 85 47.5 94Z',HP))
a('p3 wedge tail',W,P('M1 22L57 37C58 60 54 78 44 94C22 95 6 66 1 22Z',B),P('M49.5 93C59 78 63 60 62 34C63 16 70 7 80 7C90 7 96 15 98 32L82 34C84 63 73 84 49.5 93Z',R))
a('p4 round head arch',W,P('M2 37L53 34.6C54.6 58 51 78 41 95C15 97 3 75 2 37Z',PL),P('M46.5 94C55 78 59.5 60 58 34C58 16 66 5 78 5C91 5 98 16 98 35L80 36.4C82 64 70 86 46.5 94Z',HP))
a('p5 chunky',PK,P('M2 40L49 38C50.5 60 48 79 39 95C14 97 3 76 2 40Z',B),P('M44.5 94.6C53 79 56 60 54.4 34C55 15 64 5 76.6 5C90 5 98 17 98 37L79 38.6C80.4 66 68 88 44.5 94.6Z',R))
a('u1',W,P('M4 7L33 5C33 45 42 63 56.6 63C70 63 76.6 55 77.4 43L97 41C95.6 75 81 96 54 96C22 96 5 66 4 7Z',R),blob(56.4,32,18,BR))
a('u2 disc out',W,P('M4 7L34 5C34 45 42 63 56.6 63C70 63 75.6 57 76.4 47L97 45C95.6 77 81 96 54 96C22 96 5 66 4 7Z',R),blob(62,28.5,20.5,BR))
a('u3 fat',W,P('M4 5L36 3C36 47 43 61 56 61C66 61 70 55 70.6 48L97 45.6C95.6 77 81 96 54 96C22 96 5 66 4 5Z',R),blob(65,25.4,20.5,BR))
a('u4 rail level',W,P('M4 5L34 3L35 36C36 54 44 63 56 63L96 60C92 84 76 96 54 96C24 96 6 74 5 38Z',R),blob(65.5,35,20.5,BR))
a('u5 bend',W,P('M4 5L35 3L36 34C37 50 45 58 58 58L97 55.6L96 95L57 96C24 96 6 74 5 38Z',R),blob(67,29,21.5,BR))
def cup(x,y,f): return P(f'M{x} {y+1.6}L{x+56} {y}C{x+57} {y+30} {x+46} {y+45} {x+28} {y+45}C{x+10} {y+45} {x} {y+31} {x} {y+1.6}Z',f)
a('t1',W,cup(4,4,R),P('M4 55.4L96 52.6L97 97L89 97L89 95.4C89 66 79 61 61 52 Z',T))
if __name__=='__main__':
    h='<body style="margin:24px;font:11px Helvetica;display:grid;grid-template-columns:repeat(5,1fr);gap:26px 40px">'
    for i,(n,g,s) in enumerate(I,1):
        h+=f'<div style="display:flex;gap:10px;align-items:end"><div style="flex:1"><svg viewBox="0 0 100 100" style="background:{g};width:100%;display:block">{s}</svg><p style="margin:5px 0">{i} {n}</p></div><svg viewBox="0 0 100 100" width=32>{s}</svg><svg viewBox="0 0 100 100" width=16>{s}</svg></div>'
    open('r5.html','w').write(h); shoot(os.path.abspath('r5.html'),'r5.png',1600)
