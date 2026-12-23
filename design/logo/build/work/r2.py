from draw import *
B=dict(px=0,uw=104,h=19,pd=19,sw=40)
sheet([('A wedges 24',word(**B,waist=78,w1=24,a1=42,a2=58)),
('B wedges 32',word(**B,waist=84,w1=32,a1=44,a2=56)),
('C top narrow, leg wide',word(**B,waist=80,w1=18,w2=30,a1=40,a2=62)),
('D parallel streets, flat apex 10',word(**B,waist=82,w1=28,a1=38,a2=62,s1=10,s2=10)),
('E lower waist',word(**B,waist=82,w1=26,w2=30,a1=52,a2=66)),
('F shallow',word(**B,waist=72,w1=22,w2=22,a1=48,a2=52)),
('G bite to stem',word(**B,waist=62,w1=16,w2=16,a1=40,a2=60)),
('H fat stem',word(**{**B,'sw':44},waist=86,w1=26,a1=42,a2=58))],'r2.html')
