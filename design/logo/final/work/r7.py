from pick import *
from PIL import Image
M=marks(); sz=lambda m,n:m.replace('<svg ',f'<svg width={n} height={n} ',1)
shoot('<div class=r style="gap:30px">'+''.join(sz(M[i],280) for i in M)+'</div>','mk.png',980,330,full=False)
shoot('<div style="display:flex;gap:10px;padding:8px">'+''.join(sz(M[i],n) for i in M for n in(16,32,48))+'</div>','mks.png',400,64,full=False); a=Image.open('mks.png'); a=a.resize((a.width*4,a.height*4),0)
b=Image.open('mk.png'); c=Image.new('RGB',(1600,330+256),'white'); c.paste(b,(0,0)); c.paste(a,(0,330)); c.save('mk.png')
