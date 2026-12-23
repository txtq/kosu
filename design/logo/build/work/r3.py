from draw import *
t=math.tan(math.radians(29))
def B(**k):
    d=dict(px=0,uw=98,h=19,pd=19,sw=40,waist=78,a1=41,a2=58,ub=63,ms=-3,sp1=29,sp2=31,sw_=80); d.update(k)
    d.setdefault('w1',d['a1']*t); d.setdefault('w2',(100-d['a2'])*t); return word(**d)
sheet([('A base, 29 degree cuts',B()),
('B joint 22, streets 11',B(a1=39,a2=61,waist=77,g=11)),
('C u rounded',B(ulr=34,g=11)),
('D period 21 and hole 19',B(pd=21,g=11,px=3)),
('E ascender 36, heavier',B(A=-36,g=9,sw=42,waist=80,h=18,pd=18)),
('F narrow s and u',B(sw_=72,uw=92,g=11,sw=38,waist=76,ms=-2))],'r3.html',h=230)
