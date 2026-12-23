import sys,os
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH','$WORK/browsers')
from playwright.sync_api import sync_playwright
# shot.py page out w h [scale]
pg,out,w,h=sys.argv[1:5]; sc=float(sys.argv[5]) if len(sys.argv)>5 else 1
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={'width':int(w),'height':int(h)},device_scale_factor=sc); q=c.new_page()
    q.on('pageerror',lambda e:print('ERR',e)); q.goto('http://localhost:8771/logo/dot/work/'+pg); q.wait_for_timeout(600)
    q.screenshot(path=out,full_page=True); b.close()
