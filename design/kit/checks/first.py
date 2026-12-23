import sys,time
from playwright.sync_api import sync_playwright
O=sys.argv[1]; U='http://localhost:8771/site/'; who=sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(); ph=who=='phone'
    c=b.new_context(viewport={'width':390,'height':844} if ph else {'width':1440,'height':900},device_scale_factor=2 if ph else 1.5,is_mobile=ph,has_touch=ph)
    g=c.new_page(); errs=[]
    g.on('pageerror',lambda e:errs.append('ERR '+str(e)[:200])); g.on('console',lambda m:m.type=='error' and errs.append(m.text[:200]))
    snap=lambda n:(g.wait_for_timeout(3000),g.screenshot(path=f'{O}/{who}-{n}.png'))
    t=time.time(); g.goto(U,wait_until='load'); g.wait_for_selector('#rows li',timeout=30000); print('list after',round(time.time()-t,1)); g.wait_for_timeout(3000); snap('1-list')
    print('title',g.inner_text('#title'),'| rows',g.locator('#rows li').count(),'| types',g.locator('#types button').all_inner_texts())
    g.locator('#types button').nth(1).click(); snap('2-type'); print('after type:',g.inner_text('#title'))
    g.locator('#types button').nth(1).click(); g.wait_for_timeout(1200)
    r=g.locator('#rows li').first; print('open',r.inner_text().split('\n')[:3]); (r.locator('a,button').first).click(); snap('3-cafe'); print('url',g.url)
    g.go_back(); g.wait_for_timeout(1500)
    if ph: g.locator('#t-view').click(); snap('4-map'); g.locator('#t-view').click(); g.wait_for_timeout(800)
    g.locator('#t-quiz').click(); snap('5-quiz'); g.go_back(); g.wait_for_timeout(1500)
    g.locator('#t-luck').click(); snap('6-surprise'); print('surprise',g.url); print('errors',errs[:8]); b.close()
