from playwright.sync_api import sync_playwright
import base64
fs=['stair-cup','pigeon','turned-piece','bend-cup']
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':100,'height':44})
    pg.set_content('<body style="margin:4px;display:flex;gap:6px;align-items:center">'+''.join(f'<img width={s} height={s} src="data:image/svg+xml;base64,{base64.b64encode(open(f"../{f}.svg","rb").read()).decode()}">' for s in (16,) for f in fs))
    d=base64.b64encode(pg.screenshot()).decode()
    pg.set_viewport_size({'width':1440,'height':640}); pg.set_content(f'<body style="margin:0"><img style="width:1440px;image-rendering:pixelated" src="data:image/png;base64,{d}">')
    pg.screenshot(path='zoom.png'); b.close()
