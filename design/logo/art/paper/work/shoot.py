import sys
from playwright.sync_api import sync_playwright
def shoot(html,png,w,scale=1):
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':400},device_scale_factor=scale)
        pg.goto('file://'+html); pg.screenshot(path=png,full_page=True); b.close()
