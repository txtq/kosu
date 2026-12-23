import sys
from playwright.sync_api import sync_playwright
def shoot(html,png,w,h,scale=1):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=scale)
        pg.set_content(html); pg.wait_for_timeout(150); pg.screenshot(path=png,full_page=True); b.close()
