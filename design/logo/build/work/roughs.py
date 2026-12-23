import math
K='#14181b'; W='#fff'
def P(d,f=K): return f'<path d="{d}" fill="{f}"/>'
def R(x,y,w,h,f=K,r=0): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}"/>'
def C(x,y,r,f=K): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{f}"/>'
def S(d,w,c=K,cap='butt',join='miter'): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="{join}"/>'
def T(x,y,inner,extra=''): return f'<g transform="translate({x} {y}) {extra}">{inner}</g>'
R_=[]
def add(name,vb,inner): R_.append((name,vb,inner))
# 1 blocks and streets, square
k=P('M0-44H44V0H100V20L62 50 100 80V100H0Z')+S('M44-2V34M44 102V66',11,W)
o=R(0,0,100,100)+C(50,50,17); o=R(0,0,100,100)+C(50,50,17,W)
s=R(0,0,96,100)+S('M34 33H97M-1 67H62',11,W)
u=R(0,0,100,100)+S('M50-1V64',11,W)
add('1 Blocks and streets','-10 -54 480 170',k+T(111,0,o)+T(222,0,s)+T(329,0,u)+C(457-4,83,17))
# 2 same, corners rounded by letter logic
k=P('M0-44H44V0H100V20L62 50 100 80V100H0Z')+S('M44-2V34M44 102V66',11,W)
o=C(52,50,52)+C(52,50,17,W)
s=P('M50 0H96V100H46C-8 100 0 50 0 50 0 20 18 0 50 0Z')
s=P('M50 0H92V44C100 54 100 100 50 100H4V56C-6 40-2 0 50 0Z')+S('M36 33H100M-6 67H60',11,W)
u=P('M0 0H100V50C100 82 80 100 50 100S0 82 0 50Z')+S('M50-1V58',11,W)
add('2 Round where the letter is','-10 -54 490 170',k+T(108,0,o)+T(222,0,s)+T(329,0,u)+C(457-4,83,17))
# 3 k and s cup the o
k=P('M0-44H40V0H92V100H0Z')+C(116,50,63,W)
o=C(116,50,52)+C(116,50,17,W)
s=R(140,0,130,100)+C(116,50,63,W)+S('M196 33H272M130 67H232',11,W)
u=P('M281 0H381V50A50 50 0 0 1 281 50Z')+S('M331-1V56',11,W)
add('3 Nested','-10 -54 460 170',k+s+o+u+C(404,83,17))
# 4 mosaic
def mosaic(rows,x0,y0,p,q):
    return ''.join(R(x0+i*p,y0+j*p,q,q) for j,r in enumerate(rows) for i,c in enumerate(r) if c=='#')
M=['##..................','##..................','##.##..###...###.##.##','####..##.##.##...##.##','###...##.##.####.##.##','####..##.##...##.##.##','##.##..###..###...####']
add('4 Subway mosaic','-6 -6 330 96',mosaic(M,0,0,12,10.6)+C(12*22+12,78,9))
# 5 stencil
d=S('M22-44V100',44)+P('M50 50 78 0H128L92 50 128 100H78Z')
o=C(184,50,54)+R(178,-6,12,112,W)+R(172,28,24,44,W,12)
s=P('M300 0V30H278C268 30 268 38 278 38H284C312 40 312 100 272 100H244V70H268C278 70 278 62 268 62H262C236 60 236 0 276 0Z')+R(267,-6,11,112,W)
u=S('M334 0V56C334 86 386 86 386 56V0',40)+R(355,60,11,46,W)
add('5 Stencil','-10 -54 460 170',d+o+s+u+C(432,82,18))
# 6 corner, two faces
a=P('M0-44H40V0H92V100H0Z')+P('M94 20 60 50 94 80Z',W)+S('M40-2V34M40 102V66',9,W)+T(100,0,R(0,0,92,100)+C(46,50,16,W))
b=R(0,0,92,100)+S('M32 33H93M-1 67H60',10,W)+T(100,0,R(0,0,92,100)+S('M46-1V64',10,W))
add('6 Round the corner','-10 -30 470 230',f'<g transform="matrix(.98 .28 0 1 0 0)">{a}</g><g transform="matrix(.98 -.28 0 1 196 110)" >{T(0,0,b)}</g>'+C(402,142,17).replace('142','150'))
# 7 two by two city block
k=R(0,0,100,100)+P('M102 22 66 50 102 78Z',W)+S('M44-2V34M44 102V66',11,W)
o=C(50,50,50)+C(50,50,17,W)
s=R(0,0,100,100)+S('M34 33H101M-1 67H66',11,W)
u=R(0,0,100,100)+S('M50-1V64',11,W)
add('7 Two up, two down','-60 -10 380 240',k+T(111,0,o)+T(0,111,s)+T(111,111,u)+C(239,194,17))
# 8 broadway cuts the word
word=S('M20-44V100',40)+P('M44 50 78 0H126L88 48 128 100H80Z')+S('M184 50m-34 0a34 32 0 1 0 68 0a34 32 0 1 0-68 0',38)+S('M330 18H284C258 18 258 50 284 50H300C328 50 328 82 300 82H250',36)+S('M366 0V52C366 90 422 90 422 52V0',38)
add('8 Broadway runs through','-10 -60 500 176',word+S('M-20 106 470-20',11,W)+C(468,82,18))
# 9 fire escape bars
b=''
for i in range(3):
    y=i*14
    b+=S(f'M{5+i*0} -44V100' if i==0 else f'M{5+i*14} -44V100',8)
b+=''.join(S(f'M{44+i*16} 50 L{84+i*16} 0M{44+i*16} 50 L{84+i*16} 100',8) for i in range(3))
b+=''.join(f'<circle cx="190" cy="50" r="{46-i*14}" fill="none" stroke="{K}" stroke-width="8"/>' for i in range(3))
b+=''.join(S(f'M336 {4+i*13}H{284}A{23-i*13+ (0)} {23-i*13} 0 0 0 284 {50-i*13 if i<2 else 50-26+0}',8) for i in range(0))
b+=S('M340 4H284A24 24 0 0 0 284 50H306A23 23 0 0 1 306 96H250',8)+S('M340 18H284A9.500 9.500 0 0 0 284 37H306A36 36 0 0 1 342 73',8)+S('M250 82H306A9.500 9.500 0 0 0 306 64H284A36 36 0 0 1 248 28',8)
b+=''.join(S(f'M{364+i*14} 0V{50}A{46-i*14} {46-i*14} 0 0 0 {456-i*14} 50V0',8) for i in range(3))
add('9 Fire escape','-10 -54 530 170',b+C(484,84,16))
# 10 quarter tiles
def Q(x,y,r,c): # quarter disc filling cell size r, centre at corner c 0..3 (tl,tr,br,bl)
    pts=[(x,y),(x+r,y),(x+r,y+r),(x,y+r)]; cx,cy=pts[c]; a=pts[(c+1)%4]; b=pts[(c+3)%4]
    return P(f'M{cx} {cy}L{a[0]} {a[1]}A{r} {r} 0 0 {1 if True else 0} {b[0]} {b[1]}Z')
q=48;g=4;z=q+g
k=R(0,-z,q,q)+R(0,0,q,q)+R(0,z,q,q)+Q(z,0,q,0)+Q(z,z,q,3)
o=Q(0,0,q,2)+Q(z,0,q,3)+Q(0,z,q,1)+Q(z,z,q,0)
s=Q(0,0,q,2)+R(z,0,q,q)+R(0,z,q,q)+Q(z,z,q,0)
s=Q(0,0,q,1)+Q(z,0,q,0)+Q(0,z,q,2)+Q(z,z,q,3) if 0 else s
u=R(0,0,q,q)+R(z,0,q,q)+Q(0,z,q,1)+Q(z,z,q,0)
add('10 Quarter tiles','-10 -62 500 176',k+T(114,0,o)+T(228,0,s)+T(342,0,u)+C(342+130,82,18))
# 11 vault lights: iron plate with glass lenses
rows=['#.....................','#.....................','#..#..##...###.#..#...','#.#..#..#.#....#..#...','##...#..#..##..#..#...','#.#..#..#....#.#..#...','#..#..##..###...##..#.']
b=R(-8,-8,22*14+4,7*14+14,K,4)
for j,r in enumerate(rows):
    for i in range(21):
        c=r[i] if i<len(r) else '.'
        b+=C(6+i*14,6+j*14,5.8 if c=='#' else 1.6,W if c=='#' else '#7b8489')
add('11 Vault lights','-14 -14 330 128',b)
# 12 cut plate
b=R(0,0,470,144)+T(16,44,P('M0-44H34V26L64 0H104L62 50 104 100H62L34 64V100H0Z',W))+T(120,44,C(50,50,50,W)+C(50,50,17))+T(228,44,R(0,0,96,100,W)+S('M34 33H97M-1 67H62',14,K))+T(332,44,P('M0 0H96V100H0Z',W)+S('M48-1V66',14,K))+C(449,128,12,W)
add('12 Cut from plate','-6 -6 482 156',b)
# 13 one bent beam, letters share walls
b=S('M20-44V100M20 50H52M96 0C70 0 52 24 52 50S70 100 96 100',36)+S('M96 18A32 32 0 0 1 96 82A32 32 0 0 1 96 18',36)
b=S('M18-44V100',36)+P('M36 50 70 0H116V100H70Z')+C(120,50,50)+C(120,50,17,W)+S('M250 18H212A16 16 0 0 0 212 50H232A16 16 0 0 1 232 82H176',34)+S('M232 82H300M317 0V100M263 0V60',34)
add('13 Shared walls','-10 -54 460 170',b+C(364,82,18))
# 14 hex tile floor
def H(x,y,r): return P('M'+'L'.join(f'{x+r*math.sin(math.pi/3*i):.1f} {y-r*math.cos(math.pi/3*i):.1f}' for i in range(6))+'Z')
b='';r=9
rows=['#...................','#...................','#..#..##...###.#..#','#.#..#..#.#....#..#','##...#..#..##..#..#','#.#..#..#...#..#..#','#..#..##..###...##..#']
rows=['##.................','.##................','##.#..##..##.#..#..','.###.#..#.#..#..#..','###..#..#.##.#..#..','.#.#.#..#..#.#..#..','##.#..##..##..##..#']
for j,q in enumerate(rows):
    for i,c in enumerate(q):
        if c=='#': b+=H(i*16+(8 if j%2 else 0),j*14,8.6)
add('14 Hex tile floor','-14 -14 340 116',b)
# 15 tall and narrow, like a street plate
b=R(0,0,60,180)+S('M32-2V74M32 182V108',9,W)+P('M62 72 44 91 62 110Z',W)+T(69,0,R(0,0,60,180,K,30)+R(25,44,10,92,W,5))+T(138,0,R(0,0,60,180)+S('M22 60H61M-1 120H38',9,W))+T(207,0,P('M0 0H60V150A30 30 0 0 1 0 150Z')+S('M30-1V140',9,W))+C(291,165,15)
add('15 Tenements','-60 -10 420 200',b)
# 16 posted at different sizes, one block
b=R(0,0,70,180)+P('M72 60 40 90 72 120Z',W)+S('M34-2V74M34 182V106',9,W)+T(79,0,C(52,52,52)+C(52,52,17,W))+T(79,113,R(0,0,104,67)+S('M36 22H106M-2 45H68',9,W))+T(192,0,P('M0 0H84V138A42 42 0 0 1 0 138Z')+S('M42-1V130',9,W))+C(303,163,17)
add('16 Lots on a block','-50 -10 430 200',b)
cells=''.join(f'<figure><svg viewBox="{vb}">{i}</svg><figcaption><span>{n}</span><svg class="s" viewBox="{vb}">{i}</svg></figcaption></figure>' for n,vb,i in R_)
open('roughs.html','w').write(f'<!doctype html><meta charset=utf-8><style>body{{margin:0;background:#fff;font:15px Overpass,Helvetica,Arial;color:{K};padding:24px;display:grid;grid-template-columns:repeat(4,1fr);gap:26px 34px}}figure{{margin:0;border-top:2px solid {K};padding-top:14px}}figure>svg{{height:170px;width:100%;display:block}}figcaption{{display:flex;justify-content:space-between;align-items:center;height:40px}}.s{{height:26px;width:86px}}</style>{cells}')
