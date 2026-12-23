from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':1440,'height':900}); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200])); g.goto('http://localhost:8771/site/'); g.wait_for_selector('#rows li'); g.wait_for_timeout(1500); print(' '.join(g.inner_text('#title').split()))
    ids=['devocion-williamsburg','clockface-coffee','porto-rico-importing-co','coffee-spot-cafe']; print([g.locator(f'#rows [data-id="{i}"]').count() for i in ids])
    for n,i in enumerate(ids): g.goto('about:blank'); g.goto('http://localhost:8771/site/#'+i); g.wait_for_timeout(3000); g.screenshot(path=f'{sys.argv[1]}/four{n}.png')
    print(er); b.close()
