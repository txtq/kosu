from final import *
from PIL import Image
from playwright.sync_api import sync_playwright
S=Image.new('RGB',(1600,640),'white')
with sync_playwright() as p:
    try:
        b=p.webkit.launch(); g=b.new_context(viewport=dict(width=700,height=400)).new_page()
        for i in ID:
            g.goto(f'http://localhost:8771/logo/final/{ID[i]}-motion.html')
            for n,t in enumerate([0,120,240,360,480,600,680,800]):
                g.evaluate("t=>document.getAnimations().forEach(a=>{a.pause();a.currentTime=t})",t); g.screenshot(path='f.png'); S.paste(Image.open('f.png').resize((200,114),1),(n*200,(i-1)*120))
        # last frame against the still drawing
        for i in ID:
            g.goto(f'http://localhost:8771/logo/final/{ID[i]}-motion.html'); g.wait_for_timeout(1100); g.screenshot(path='e1.png'); g.evaluate("document.querySelector('svg').classList.remove('go')"); 
            g.evaluate("s=>{document.querySelector('svg').innerHTML=s}",SVG[i][SVG[i].index('>')+1:-6]); g.screenshot(path='e2.png')
            from PIL import ImageChops; print(ID[i],'end differs from still at',ImageChops.difference(Image.open('e1.png').convert('L'),Image.open('e2.png').convert('L')).getextrema())
        b.close()
    except Exception as e: print('webkit',str(e)[:200])
    b=p.chromium.launch(); g=b.new_context(viewport=dict(width=390,height=800),device_scale_factor=2).new_page(); g.goto('http://localhost:8771/site/'); g.wait_for_timeout(2500)
    g.evaluate("s=>{const t=document.querySelector('.topline'),a=document.createElement('a');a.innerHTML=s;a.firstChild.style.display='block';a.style.cssText='flex:none;align-self:center;margin-right:8px';t.prepend(a)}",SVG[3].replace('<svg ','<svg height=22 ',1)); g.wait_for_timeout(300); g.screenshot(path='ph.png',clip=dict(x=0,y=0,width=390,height=130)); S.paste(Image.open('ph.png').convert('RGB'),(0,370))
    print('widths at 22px',{i:round(22*W[i]['box'][2]/W[i]['box'][3]) for i in W}); b.close()
S.save('check.png')
