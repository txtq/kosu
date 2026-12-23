import sys, os
os.environ['PLAYWRIGHT_BROWSERS_PATH'] = '$WORK/browsers'
from playwright.sync_api import sync_playwright
def shoot(html, out, w, h, scale=1):
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale); pg.goto('http://localhost:8771/site/SPEC.md'); pg.set_content(html); pg.wait_for_timeout(300); pg.screenshot(path=out); b.close()
