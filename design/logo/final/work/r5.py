import w1,w2,w3; from marks import *
o=dict(S=120,v=118,W=392,gap=62,kw=384,R=104)
trial([('1a foot',w1.word(foot=1,**o),m1(S=120,kw=384)),('1b foot cut on slant',w1.word(foot=1,ff=1,**o),m1(S=120,kw=384)),
('1c point',w1.word(**o),''),('1d lower slope',w1.word(foot=1,fs=.8,**o),''),('2a',w2.word(),m2()),('2b',w2.word(aw=126,ae=(306,-462)),m2()),('3a',w3.word(A=-36,a=17.5,ua=22,uW=90,so=8),m3(H=.7)),('3b',w3.word(A=-36,a=17.5,ua=24,uW=92,so=8,h=19,pr=19,sw=35),m3(H=.7,pr=24)),],'r5.png',big=330)
