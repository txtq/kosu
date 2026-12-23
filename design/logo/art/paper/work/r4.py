from cut import *; from shoot import shoot; import os
W='#fff'
I=[]
def a(n,g,*s): I.append((n,g,''.join(s)))
a('stair 1',W,P('M4 17L34 15L36 39L63 37L65 61L96 59C94 82 77 96 53 96C22 96 5 66 4 17Z',PL),blob(82.5,39.5,16.5,R))
a('stair 2 deep',W,P('M4 5L32 3L34 32L61 30L63 59L96 56C95 81 78 96 54 96C20 96 4 60 4 5Z',PL),blob(83,36,16.5,R))
a('stair 3 dot mid',W,P('M4 28L33 26L35 47L64 45L66 66L96 64C93 85 76 97 52 97C23 97 5 72 4 28Z',PL),blob(54,25,18,R))
a('stair 4 big dot',W,P('M4 12L30 10L32 35L54 33L56 58L96 55C95 81 77 96 53 96C22 96 5 63 4 12Z',PL),blob(78,33,20.5,R))
a('stair 5 mirrored',PK,P('M96 14L67 12L65 36L38 34L36 58L4 56C6 81 23 96 47 96C78 96 95 64 96 14Z',PL),blob(18,37,16.5,R))
a('u 1',W,P('M5 4L35 3L36 37C37 56 45 65 57 65C69 65 75 56 76 43L96 42C95 76 80 96 54 96C24 96 6 74 5 38Z',R),blob(58,33,18,BR))
a('u 2 tall',W,P('M7 2L38 4L37 45C37 60 44 67 54 67C65 67 71 59 71 46L93 48C92 79 78 98 53 98C25 98 7 78 7 46Z',R),blob(63,27,18,BR))
a('u 3 flag end',W,P('M4 22L34 20L35 42C36 59 44 67 56 67C68 67 75 58 75 43L74 4L96 3L97 48C96 78 81 97 54 97C24 97 5 77 4 46Z',B),blob(54.5,37,16.5,R))
a('u 4 bowl',W,P('M3 9L30 7C31 45 40 63 57 63C69 63 75 55 76 41L97 39C96 74 81 95 54 95C22 95 4 66 3 9Z',B),blob(55,32,19.5,R))
a('u 5 dot rides rim',W,P('M5 4L35 3L36 37C37 56 45 65 57 65C67 65 73 58 74 48L95 47C94 78 79 96 54 96C24 96 6 74 5 38Z',PL),blob(79.5,24,17,R))
a('stack 1 same piece',W,P('M22 4L78 2C79 32 69 50 50 50C32 50 22 33 22 4Z',R),E('M4 54L95 52L96 97L5 98ZM22 97.6L78 97.2C78 77 68 63 50 63C32 63 22 78 22 97.6Z',T))
a('stack 2 arch outer',W,P('M26 3L77 2C78 27 68 42 51 42C35 42 26 28 26 3Z',R),P('M4 97C4 66 22 46 51 46C79 46 96 65 96 96L77 96.5C78 74 68 59 51 59C35 59 26 74 26 97Z',T))
a('stack 3 slid',W,P('M4 5L58 3C59 32 49 49 31 49C14 49 4 33 4 5Z',R),E('M4 54L95 51L96 96L5 97ZM38 96.6L92 96C92 76 82 62 65 62C48 62 38 76 38 96.6Z',T))
a('stack 4 block tall',W,P('M29 2L71 1C72 24 65 38 50 38C36 38 29 25 29 2Z',R),E('M6 42L93 39L95 97L5 98ZM29 97.7L71 97.3C72 71 65 58 50 58C36 58 29 71 29 97.7Z',PL))
a('stack 5 side by side',W,E('M4 5L55 3L56 96L5 97ZM12 97L48 96C49 52 43 36 30 36C17 36 11 54 12 97Z',PL),P('M61 4L96 3C98 47 92 64 79 64C66 64 60 47 61 4Z',R))
a('pigeon 1',W,P('M3 42L55 40L55 92C51 93 47 94 42 94C18 94 4 74 3 42Z',T),P('M59 90L59 31C60 14 68 5 79 5C90 5 97 13 98 30L82 32C84 60 76 80 59 90Z',R))
a('pigeon 2 tail',W,P('M1 33L54 43L53 93C50 94 46 95 42 95C21 95 7 72 1 33Z',B),P('M57 92L59 29C60 13 68 5 79 5C89 5 95 12 99 32L82 31C85 60 76 82 57 92Z',R))
a('pigeon 3 small head',W,P('M2 40L60 38C62 60 58 78 46 94C20 96 3 74 2 40Z',PL),P('M51 92C61 78 65 60 64 28C65 13 71 7 80 7C89 7 95 13 98 28L82 30C86 60 74 85 51 92Z',R))
a('pigeon 4 head disc',W,P('M2 41L70 38C74 72 60 95 38 95C15 95 3 74 2 41Z',B),P('M54 34C55 14 64 5 76 5C88 5 95 14 97 31Z',R))
a('pigeon 5 arch neck',W,P('M3 47L52 45L52 95C49 96 46 96 42 96C18 96 4 77 3 47Z',PL),P('M56 95L56 32C57 14 66 4 78 4C90 4 97 13 97 33L79 34L79 58C79 78 71 91 56 95Z',M))
if __name__=='__main__':
    h='<body style="margin:24px;font:11px Helvetica;display:grid;grid-template-columns:repeat(5,1fr);gap:26px 40px">'
    for i,(n,g,s) in enumerate(I,1):
        h+=f'<div style="display:flex;gap:10px;align-items:end"><div style="flex:1"><svg viewBox="0 0 100 100" style="background:{g};width:100%;display:block">{s}</svg><p style="margin:5px 0">{i} {n}</p></div><svg viewBox="0 0 100 100" width=32>{s}</svg><svg viewBox="0 0 100 100" width=16>{s}</svg></div>'
    open('r4.html','w').write(h); shoot(os.path.abspath('r4.html'),'r4.png',1600)
