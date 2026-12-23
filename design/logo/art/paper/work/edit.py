s=open('final.py').read()
a=s.index("S=[\n"); b=s.index("def conv")
new='''S=[
('Down the stairs','stair-cup',[('M4 12L30 10L32 35L54 33L56 58L96 55C95 81 77 96 53 96C22 96 5 63 4 12Z','#43183b'),('DISC 77.4 32.6 19.8','#ee4e2b')],'#f4a6b5'),
('Pigeon','pigeon',[('M2 35L54 34C56 59 52 79 41 95C15 97 3 75 2 35Z','#2a47c4'),('M46.6 94.4C56 78 60.6 58 59.4 32C60.4 14 68.6 5 79 5C90.6 5 97.6 15 98.4 34L81 35.6C83 65 71 86 46.6 94.4Z','#ea4c89')],'#f0b429'),
('Same piece, turned','turned-piece',[('M5 4L59 2.5C60 28 49 41 32 41C15 41 5 29 5 4Z','#ee4e2b'),('M4 46L96 43.5L97 96L88 96.25C88 71.25 78 59.25 61 59.25C44 59.25 33 72.25 34 97.75L5 98.55Z','#0c6663')],'#c3b1ea'),
('The bend','bend-cup',[('M4 7L34 5C34 45 42 63 56.6 63C70 63 75.6 57 76.4 47L97 45C95.6 77 81 96 54 96C22 96 5 66 4 7Z','#ee4e2b'),('DISC 61.8 28 20.5','#5b2716')],'#a9d8c6'),
]
# painted bounds: x0,y0,x1,y1
BB={'stair-cup':(4,10,97.2,96),'pigeon':(2,5,98.4,95.3),'turned-piece':(4,2.5,97,98.55),'bend-cup':(4,5,97,96)}
F={id(p):f for _,f,p,_ in S}
def box(f,tight=False):
    x0,y0,x1,y1=BB[f]
    if tight: return f'{x0} {y0} {x1-x0:g} {y1-y0:g}'
    s=max(x1-x0,y1-y0)+2; return f'{(x0+x1-s)/2:g} {(y0+y1-s)/2:g} {s:g} {s:g}'
'''
s=s[:a]+new+s[b:]
i=s.index("def svg("); j=s.index("if __name__")
s=s[:i]+'''def svg(ps,w,ink=None): return f'<svg viewBox="{box(F[id(ps)])}" width="{w}" height="{w}" style="display:block">{body(ps,ink)}</svg>'
def lock(ps,h): return f'<svg viewBox="{box(F[id(ps)],1)}" height="{h}" style="display:block">{body(ps)}</svg>'
'''+s[j:]
s=s.replace('viewBox="0 0 100 100" role','viewBox="{box(f)}" role').replace('{svg(ps,142)}{w}','{lock(ps,136)}{w}')
open('final.py','w').write(s)
