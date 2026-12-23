import sys
from playwright.sync_api import sync_playwright
# shoot.py name.html out.png width height [scale]
src,out,w,h=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); s=float(sys.argv[5]) if len(sys.argv)>5 else 1
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':w,'height':h},device_scale_factor=s).new_page()
    pg.on('pageerror',lambda e:print('ERR',e)); pg.goto('http://localhost:8771/logo/build/work/'+src); pg.wait_for_timeout(400); pg.screenshot(path=out); b.close()
