from final import *
from playwright.sync_api import sync_playwright
import base64
b64=lambda f:'data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
px=lambda s,**k:s.replace('<svg ','<svg '+' '.join(f'{a}={b}' for a,b in k.items())+' ',1)
HT={1:24,2:25,3:22}
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_context(viewport=dict(width=1500,height=860)).new_page()
    g.goto('http://localhost:8771/site/'); g.wait_for_timeout(2500)
    for i in W:
        g.evaluate("s=>{document.getElementById('lg')?.remove();const t=document.querySelector('.topline'),a=document.createElement('a');a.id='lg';a.innerHTML=s;a.firstChild.style.display='block';a.style.cssText='flex:none;align-self:center;margin-right:14px';t.prepend(a)}",px(SVG[i],height=HT[i]))
        g.wait_for_timeout(200); g.screenshot(path=f'row{i}.png',clip=dict(x=0,y=0,width=740,height=190))
    wd={1:760,2:790,3:800}
    def tab(i): return f'<div class=tab><div class=on>{px(M[i],width=16,height=16)}<span>kosu.</span><svg width=9 height=9 viewBox="0 0 9 9" style="margin-left:auto"><path d="M1 1l7 7M8 1l-7 7" stroke="#5a6670" stroke-width="1.3"/></svg></div><i></i></div>'
    h=''.join(f'<section><b>{i}</b><div class=w>{px(SVG[i],width=wd[i])}</div><div class=m>{px(M[i],width=230,height=230)}</div><img class=r src="{b64(f"row{i}.png")}">{tab(i)}</section>' for i in W)
    c=b.new_context(viewport=dict(width=1600,height=900)).new_page()
    c.goto('http://localhost:8771/site/types.js'); c.set_content(f'''<!doctype html><meta charset=utf-8><style>@font-face{{font-family:O;src:url(/signs/fonts/overpass.woff2);font-weight:100 900}}
body{{margin:0;background:#fff;color:{INK};width:1600px}}section{{display:grid;grid-template-columns:70px 850px 1fr;padding:96px 100px 92px;row-gap:84px;align-items:end;position:relative}}section+section::before{{content:'';position:absolute;top:0;left:100px;right:100px;height:1px;background:#dde3e7}}
b{{font:700 30px/1 O;align-self:start}}svg{{display:block}}.m{{justify-self:end}}.m svg{{border-radius:50px}}.r{{grid-column:2;border:1px solid #dde3e7;margin-left:-1px}}
.tab{{grid-column:3;justify-self:end;align-self:start;width:330px;height:44px;box-sizing:border-box;background:#dfe5e9;border-radius:10px 10px 0 0;padding:8px 8px 0;display:flex;align-items:center}}.on{{align-self:end;width:200px;height:36px;box-sizing:border-box;padding:0 12px;background:#fff;border-radius:8px 8px 0 0;display:flex;align-items:center;gap:9px;font:13px -apple-system,Helvetica;}}.tab i{{width:70px;height:5px;border-radius:3px;background:#b9c4cb;margin:0 0 6px 18px}}.tab{{border-bottom:30px solid #fff;height:74px;box-shadow:inset 0 0 0 0}}</style>{h}''')
    c.wait_for_timeout(700); c.screenshot(path='../choices.png',full_page=True); b.close()
