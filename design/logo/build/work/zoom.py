# render each at true size, then blow the pixels up to see what a 1x screen shows
from playwright.sync_api import sync_playwright
from PIL import Image
w=open('../wordmark.svg').read(); m=open('../mark.svg').read()
html=f'<body style="margin:0;background:#fff">'+''.join(f'<img src="../{n}.svg" height="{h}" style="position:absolute;left:{x}px;top:{y}px">' for n,h,x,y in [('wordmark',16,8,8),('wordmark',22,8,32),('wordmark',48,80,8),('mark',16,230,8),('mark',32,254,8),('mark',22,230,34)])
open('zoom.html','w').write(html)
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport={'width':300,'height':64}); g.goto('http://localhost:8771/logo/build/work/zoom.html'); g.wait_for_timeout(300); g.screenshot(path='z.png'); b.close()
Image.open('z.png').resize((1500,320),0).save('zoom.png')
