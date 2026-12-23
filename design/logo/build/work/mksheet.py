import re
w=open('../wordmark.svg').read(); m=open('../mark.svg').read()
wi=re.sub(r' color="#14181b"','',w); inner=re.search(r'>\n(.*)\n</svg>',w,re.S).group(1)
fr=[0,140,200,300,400,470,560,720]
film=''.join(f'<div class="f" style="--t:-{t}ms">{wi.replace("<svg","<svg class=go")}<small>{t} ms</small></div>' for t in fr)
html=f'''<!doctype html><meta charset=utf-8><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Overpass:wght@400;700&display=swap"><link rel=stylesheet href="../motion.css">
<script src="/site/types.js"></script>
<style>*{{box-sizing:border-box;margin:0}}body{{width:1600px;background:#fff;color:#14181b;font:400 16px/1.4 Overpass,Arial,sans-serif;-webkit-font-smoothing:antialiased}}
svg{{display:block}}.big{{height:620px;display:grid;place-items:center}}.big svg{{width:900px}}
.two,.seven{{display:grid;grid-template-columns:1fr 1fr}}.two>div{{height:260px;display:grid;place-items:center}}.two svg{{height:120px}}
.seven{{grid-template-columns:repeat(7,1fr)}}.seven>div{{height:180px;display:grid;place-items:center}}.seven svg{{height:54px}}
.row{{padding:64px 80px 0;display:flex;align-items:flex-end;gap:64px}}.row .sp{{flex:1}}small{{display:block;font-size:14px;color:#56616a;margin-top:12px}}
.film{{display:grid;grid-template-columns:repeat(8,1fr);gap:36px;padding:64px 80px 70px}}.film svg{{width:100%}}.film .kosu-dot{{animation-delay:var(--t)!important;animation-play-state:paused!important}}
.site{{margin:64px 80px 0;border:1px solid #dde3e7;border-width:1px 0;height:81px;display:flex;align-items:center;gap:8px;width:760px}}.site .ic{{width:20px;height:20px;flex:none}}
.logo{{margin-right:18px}}.logo svg{{height:22px}}.s{{flex:1;height:48px;background:#eef2f4;border-radius:4px;display:flex;align-items:center;gap:10px;padding:0 14px;color:#56616a}}.s .ic{{color:#14181b}}.s span,.b span{{padding-top:3px}}
.b{{height:48px;background:#eef2f4;border-radius:4px;display:flex;align-items:center;gap:9px;padding:0 18px;font-weight:700}}.t{{display:grid;justify-items:center;gap:3px;font:700 14px/1 Overpass;white-space:nowrap;padding:0 5px}}.t .ic{{width:24px;height:24px}}
.pair{{display:flex;gap:80px;align-items:center}}</style>
<div class=big>{wi}</div>
<div class=two><div>{wi}</div><div style="background:#14181b;color:#fff">{wi}</div></div>
<div class=seven></div>
<div class=row><div><img src="../mark.svg" width=180 height=180><small>180</small></div><div><img src="../mark.svg" width=32 height=32><small>32</small></div><div><img src="../mark.svg" width=16 height=16><small>16</small></div><div class=sp></div>
{''.join(f'<div><img src="../wordmark.svg" height={h}><small>{h}</small></div>' for h in (200,48,22,16))}</div>
<div class=site><div class=logo>{wi}</div><div class=s><i data-i=search></i><span>Name, street or craving</span></div><div class=b><i data-i=filter></i><span>Filter</span></div><div class=t><i data-i=near></i>Near me</div><div class=t><i data-i=surprise></i>Surprise me</div><div class=t><i data-i=saved></i>Saved</div></div>
<div class=film>{film}</div>
<script>document.querySelector('.seven').innerHTML=Site.TYPES.map(t=>`<div style="background:${{t.color}};color:${{t.on}}">{wi.replace(chr(10),'')}</div>`).join('');document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=Site.icon(e.dataset.i))</script>'''
open('sheet.html','w').write(html)
