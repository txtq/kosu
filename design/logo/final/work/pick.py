import w1,w2,w3; from marks import *
o1=dict(S=120,v=118,W=392,gap=62,kw=384,R=104)
o3=dict(A=-36,a=16,ua=24,uW=92,so=8.5,h=19,pr=19,sw=35)
def words(): return {1:w1.word(**o1),2:w2.word(),3:w3.word(**o3)}
def place(d,dot,s,x,y): return tile(d+dot,round(s,4),x,y)
def marks(v=0):
    # every tile is thought of as 16 px = 1000: 62.5 to the pixel
    P=62.5
    a=w1.word(S=172,v=150,kw=474,k=2,kn=86); s=P*12/830; R=2*P/s; g=62; x=474+g+R
    m1=place(a['k'],disc(x,-R,R),s,2*P,14*P)
    b=w2.word(dw=26); rx,ry=122,106; x=662; s=.915; wdt=x+rx+6
    m2=place(b['k'],outline(oval(x,-ry+4,rx,ry,-29),w2.SK),s,(1000-wdt*s)/2-6,500+784*s/2-6)
    c=None; wst=24
    for _ in range(30):
        c=w3.word(sw=33.33,A=-33.33,waist=wst,g=11.1); wst+=77.78-c['tx']
    s=P/11.111; pr=22.22; x=77.78+11.11+pr
    m3=place(c['k'],disc(x,100-pr,pr),s,2*P,14*P-100*s)
    return {1:m1,2:m2,3:m3}
