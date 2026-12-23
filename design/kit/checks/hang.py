import time,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); 
    for path in ('first-look','site','site'):
        g=b.new_page(viewport={'width':1440,'height':900}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:150])); t=time.time(); g.goto(f'http://localhost:8771/{path}/')
        try: g.wait_for_selector('#rows li',timeout=20000); a=time.time()-t
        except Exception as e: a='stuck'
        g.evaluate('''()=>{window.L=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>L.push(Math.round(e.duration)))).observe({type:'longtask',buffered:true})}'''); g.wait_for_timeout(5000)
        f=g.evaluate('''()=>new Promise(r=>{let n=0,t=performance.now();const s=()=>{n++;performance.now()-t<2000?requestAnimationFrame(s):r(n/2)};requestAnimationFrame(s)})''')
        print(path,a,'fps',f,'long',g.evaluate('L.slice(0,20)'),er); g.close()
    b.close()
