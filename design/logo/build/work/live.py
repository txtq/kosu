from playwright.sync_api import sync_playwright
from PIL import Image
U='http://localhost:8771/logo/build/motion.html'
S="t=>{const a=document.getAnimations();a.forEach(x=>{x.pause();x.currentTime=t});return a.length}"
with sync_playwright() as p:
    b=p.chromium.launch()
    g=b.new_page(viewport={'width':600,'height':300}); g.goto(U); g.wait_for_timeout(500); ims=[]
    for i,t in enumerate(range(0,721,48)):
        n=g.evaluate(S,t); g.screenshot(path='f.png'); ims.append(Image.open('f.png').convert('RGB').copy())
    o=Image.new('RGB',(2400,1200),'white'); [o.paste(m,(600*(i%4),300*(i//4))) for i,m in enumerate(ims[:16])]; o.resize((1600,800)).save('film.png'); print('animations',n)
    c=b.new_context(reduced_motion='reduce'); r=c.new_page(); r.goto(U); r.wait_for_timeout(500); print('reduced motion animations',r.evaluate("document.getAnimations().length")); b.close()
