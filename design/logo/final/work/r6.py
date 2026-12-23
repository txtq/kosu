from pick import *
from PIL import Image
W=words()
h=''.join(f'<div class=r style="padding:40px">{svg(W[i]).replace("<svg ","<svg width=900 ",1)}</div>' for i in W)
shoot(h,'big.png',980,500)
h='<div class=r style="gap:30px;padding:10px">'+''.join(svg(W[i],s) for i in W for s in (22,16))+'</div>'
shoot(h,'sm.png',420,50,full=False); a=Image.open('sm.png'); a.resize((a.width*4,a.height*4),0).save('sm.png')
