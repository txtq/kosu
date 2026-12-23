import sys
from playwright.sync_api import sync_playwright
O=sys.argv[1]; who=sys.argv[2]; bad=[]
with sync_playwright() as p:
    b=getattr(p,'webkit' if who=='webkit' else 'chromium').launch(); ph=who=='phone'
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True) if ph else b.new_context(viewport={'width':1440,'height':900})
    g=c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://localhost:8771/site/'); g.wait_for_selector('#rows li'); g.wait_for_timeout(2500)
    T=lambda:' '.join(g.inner_text('#title').split())
    if not ph:
        for i in range(7):
            g.locator('#types button').nth(i).click(); g.wait_for_timeout(900); r=g.locator('#title .signed > .ic').bounding_box(); g.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2); g.wait_for_timeout(500)
            if g.locator('#types [aria-pressed=true]').count(): bad.append(f'x {i}')
        g.mouse.move(1430,890); g.wait_for_timeout(700); clip={'x':604,'y':70,'width':700,'height':760}; a=g.evaluate("Atlas.map.getZoom()"); g.mouse.move(300,480); g.mouse.move(303,484); g.wait_for_timeout(500); 
        l0=g.screenshot(clip=clip); g.wait_for_timeout(300); g.mouse.wheel(0,500); g.wait_for_timeout(1200); l1=g.screenshot(clip=clip,path=f'{O}/own2-{who}-scroll.png'); print(who,'map changes back when scrolling starts:',l0!=l1); g.mouse.wheel(0,500); g.wait_for_timeout(1200); l2=g.screenshot(clip=clip); g.mouse.wheel(0,900); g.wait_for_timeout(1200); l3=g.screenshot(clip=clip)
        print('  stays the same while scrolling:',l1==l2==l3); g.mouse.move(1430,890); g.evaluate("document.querySelector('#list').scrollTop=0"); g.wait_for_timeout(500)
    m=g.locator('#title [data-menu=what]'); (m.tap if ph else m.click)(); g.wait_for_timeout(700); g.screenshot(path=f'{O}/own2-{who}-menu.png'); print(who,'menu',g.locator('#choice .opt').all_inner_texts())
    o=g.locator('#choice .opt').nth(1); (o.tap if ph else o.click)(); g.wait_for_timeout(900); print('  picked:',T()); g.screenshot(path=f'{O}/own2-{who}-picked.png')
    m=g.locator('#title [data-menu=what]'); (m.tap if ph else m.click)(); g.wait_for_timeout(400); a=g.locator('[data-all-filters]'); (a.tap if ph else a.click)(); g.wait_for_timeout(900); print('  all filters open:',g.locator('#filter').is_visible()); g.screenshot(path=f'{O}/own2-{who}-filters.png')
    g.keyboard.press('Escape'); g.wait_for_timeout(400); m=g.locator('#title [data-menu=where]'); m.click(); g.wait_for_timeout(300); g.locator('#choice .opt').nth(2).click(); g.wait_for_timeout(800); print('  place:',T()); print('  bad',bad,'errors',er); b.close()
