from lib import *
import w1,w2,w3
def fit(d,dot,x0,y0,x1,y1,H=.66,dx=0,dy=0,**k):
    s=1000*H/max(y1-y0,x1-x0); return tile(d+dot,round(s,4),500-(x0+x1)/2*s+dx,500-(y0+y1)/2*s+dy,**k)
def m1(H=.66,R=118,g=40,**o):
    W=w1.word(**o); x=W['foot']+g+R; return fit(W['k'],disc(x,-R,R),0,-W['A'],x+R,0,H)
def m3(H=.66,pr=22,g=10,low=1,**o):
    W=w3.word(**o); k=W['k'].replace('Z','Z'); 
    x=W['tx']+g+pr; return fit(k,disc(x,100-pr,pr),0,W['A'],x+pr,100,H)
def m3b(H=.66,pr=24,g=11):
    "the ball held in the k"
    W=w3.word(r=pr,g=g,waist=26,blunt=20); return fit(W['k'],disc(W['o'][0],50,pr),0,W['A'],W['o'][0]+pr,100,H)
def m2(H=.68,x=560,y=-84,rx=104,ry=90,**o):
    W=w2.word(**o); return fit(W['k'],outline(oval(x,y,rx,ry,-29),w2.SK),0,-770,x+rx+10,0,H)
