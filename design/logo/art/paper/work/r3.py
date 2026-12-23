from cut import *; from shoot import shoot; import os
W='#fff'
I=[]
def a(n,g,*s): I.append((n,g,''.join(s)))
a('stair A',W,P('M5 20L36 18L37 40L64 38L65 60L95 58C93 82 76 96 52 96C23 96 6 66 5 20Z',PL),blob(80,40,15.5,R))
a('stair B dot high',W,P('M4 34L35 32L36 49L64 47L65 64L96 62C92 85 75 97 51 97C22 96 5 73 4 34Z',B),blob(51,28,16.5,R))
a('stair C 2 steps',W,P('M5 14L50 11L52 53L96 50C94 79 76 95 53 95C22 95 6 62 5 14Z',T),blob(74,29,19,M))
a('stair D foot',W,P('M5 22L36 20L37 41L65 39L66 60L95 58C94 78 85 88 73 95L32 95C14 80 6 54 5 22Z',PL),blob(81,41,15,R))
a('rubin A',W,P('M8 9L92 7L88 38C74 45 66 64 64 93L36 93C34 64 26 45 11 38Z',R),P('M7 30C26 34 37 58 38 95L6 95Z',PL),P('M94 27C73 31 62 56 62 95L94 95Z',PL))
a('rubin B',W,P('M6 8L94 5L94 60L66 95L36 95L6 60Z',R),P('M6 28C30 28 44 54 43 95L6 95Z',PL),E('M94 34C72 36 60 60 61 95L94 95Z'+blob(80,72,8,0,d=True),PL))
a('rubin C just tunnels',W,P('M5 14C30 14 45 44 45 95L5 95Z',PL),P('M95 14C70 14 56 44 56 95L95 95Z',PL),blob(50,18,14,R))
a('rubin D cup only',W,P('M5 10L95 7L94 28C72 33 62 58 62 94L39 95C38 60 29 35 6 30Z',R))
a('n/u A',W,P('M4 49L5 37C6 17 20 6 35 6C52 6 65 18 65 37L65 47Z',R),P('M35 53L96 51L96 62C95 83 82 95 66 95C49 95 36 83 35 64Z',PL))
a('n/u B big hole',W,P('M4 49L5 37C6 17 20 6 35 6C52 6 65 18 65 37L65 47Z',R),P('M35 53L96 51L96 62C95 83 82 95 66 95C49 95 36 83 35 64Z',PL),blob(83,29,12.5,PL))
a('n/u C thick',W,P('M5 72L6 38C7 17 20 6 36 6C53 6 66 18 66 38L66 46L40 47C40 36 32 36 32 46L31 71Z',R),P('M35 53L61 52C61 66 69 66 69 53L70 28L95 27L96 62C95 83 82 95 66 95C49 95 36 83 35 64Z',PL))
a('pigeon A',W,P('M4 43L66 41C67 74 55 93 35 93C15 92 4 73 4 43Z',T),P('M50 92L51 32C52 14 62 5 74 5C88 5 96 15 96 31L75 33C76 62 68 83 50 92Z',R))
a('pigeon B',W,P('M3 38L70 46L70 60C68 83 57 94 41 94C19 93 6 70 3 38Z',B),P('M55 42L56 30C57 13 66 5 77 5C89 5 96 13 96 28L78 30L77 46Z',M))
a('pigeon C cup handle',W,P('M4 40L72 38C73 74 60 94 38 94C16 94 4 74 4 40Z',PL),P('M59 32C60 14 67 6 78 6C90 6 97 15 96 29L79 31Z',R))
a('bend A',W,P('M5 5L36 5L37 37C38 53 47 62 62 62L96 61L96 95L58 96C25 95 6 74 5 40Z',PL),blob(72,30,23.5,R))
a('bend B cup rim',W,P('M5 8L33 7L34 33C35 53 44 64 57 64C71 64 77 53 78 38L96 37C95 74 81 95 54 95C24 95 5 72 5 38Z',B),blob(56,30,17,R))
a('strap A',W,E('M36 3L58 2L61 30C82 35 95 48 95 65C95 85 76 96 51 96C25 96 6 86 6 66C6 49 18 36 38 31ZM28 57C29 72 38 80 51 80C64 80 73 71 74 55Z',T))
a('strap B filled',W,P('M22 3L45 2L56 27C80 28 95 43 95 62C95 84 77 96 53 96C28 96 9 85 9 65C9 48 18 37 33 31Z',M),P('M28 56L77 55C76 72 66 81 53 81C39 81 29 72 28 56Z',PL))
a('turned piece',W,E('M5 5L48 4L48 95L5 96ZM15 96L39 95L39 48C39 34 34 28 27 28C19 28 15 35 15 48Z',PL),P('M58 5L95 4L95 62C95 84 88 95 76 95C64 95 58 84 58 63Z',R))
a('cup/void stack',W,P('M20 5L81 3C82 32 71 49 51 49C32 49 20 33 20 5Z',R),E('M5 53L95 51L95 95L5 96ZM29 95C29 77 37 67 51 67C65 67 72 77 73 95Z',PL))
if __name__=='__main__':
    h='<body style="margin:24px;font:11px Helvetica;display:grid;grid-template-columns:repeat(5,1fr);gap:26px 40px">'
    for i,(n,g,s) in enumerate(I,1):
        h+=f'<div style="display:flex;gap:10px;align-items:end"><div style="flex:1"><svg viewBox="0 0 100 100" style="background:{g};width:100%;display:block">{s}</svg><p style="margin:5px 0">{i} {n}</p></div><svg viewBox="0 0 100 100" width=32>{s}</svg><svg viewBox="0 0 100 100" width=16>{s}</svg></div>'
    open('r3.html','w').write(h); shoot(os.path.abspath('r3.html'),'r3.png',1600)
