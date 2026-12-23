#!/usr/bin/env python3
"""Watch something move. Needs the server on http://localhost:8771.

  film <slug> <out.png> --js "code that starts the movement" [--before "setup code"] [--ms 1600] [--frames 12] [--phone] [--hash id]
       [--crop x,y,w,h] [--reduced] [--safari]
One sheet of frames, each stamped with milliseconds since the start, and a line on smoothness taken from a second, unfilmed run
(pictures a second, gaps over 34 ms, the longest gap). --safari measures smoothness in Safari's engine (no sheet).
Headless and drawing maps partly in software: use the smoothness line to compare two versions, not as the truth about a real Mac.
"""
import argparse, base64, json
from playwright.sync_api import sync_playwright
a = argparse.ArgumentParser(); a.add_argument('slug'); a.add_argument('out'); a.add_argument('--js', required=True); a.add_argument('--before', default=''); a.add_argument('--ms', type=int, default=1600)
a.add_argument('--frames', type=int, default=12); a.add_argument('--phone', action='store_true'); a.add_argument('--hash', default=''); a.add_argument('--crop', default=''); a.add_argument('--reduced', action='store_true'); a.add_argument('--safari', action='store_true')
o = a.parse_args(); W, H = (390, 844) if o.phone else (1360, 860); URL = f'http://localhost:8771/{o.slug}/' + ('#' + o.hash if o.hash else '')
METER = "()=>{window.__f=[];let l=performance.now();const t=n=>{__f.push(n-l);l=n;window.__m=requestAnimationFrame(t)};requestAnimationFrame(t)}"
def ready(b):
    pg = b.new_context(viewport={'width': W, 'height': H}, has_touch=o.phone, is_mobile=o.phone, reduced_motion='reduce' if o.reduced else 'no-preference').new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)[:200])); pg.goto(URL); pg.wait_for_timeout(3500)
    if o.before: pg.evaluate(f'()=>{{{o.before}}}'); pg.wait_for_timeout(2200)
    return pg
with sync_playwright() as p:
    b = p.webkit.launch() if o.safari else p.chromium.launch(args=['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'])
    pg = ready(b); pg.evaluate(METER); pg.wait_for_timeout(300); pg.evaluate(f'()=>{{__f.length=0;{o.js}}}'); pg.wait_for_timeout(o.ms); f = pg.evaluate('()=>{cancelAnimationFrame(__m);return __f}')
    print(f'smooth: {len(f) * 1000 / max(1, sum(f)):.0f} pictures a second, {sum(x > 34 for x in f)} gaps over 34 ms, longest {max(f or [0]):.0f} ms', pg.errs or ''); pg.close()
    if not o.safari:
        pg = ready(b); c = pg.context.new_cdp_session(pg); got = []
        def frame(e): got.append((e['metadata']['timestamp'], e['data'])); c.send('Page.screencastFrameAck', {'sessionId': e['sessionId']})
        c.on('Page.screencastFrame', frame); c.send('Page.startScreencast', {'format': 'jpeg', 'quality': 80, 'everyNthFrame': 1}); pg.wait_for_timeout(200)
        t0 = pg.evaluate(f'()=>{{const t=Date.now();{o.js};return t}}') / 1000; pg.wait_for_timeout(o.ms); c.send('Page.stopScreencast'); pg.close()
        got = [((t - t0) * 1000, d) for t, d in got]; before = [g for g in got if g[0] <= 0][-1:]; after = [g for g in got if g[0] > 0]
        want = [o.ms * i / (o.frames - 1) for i in range(o.frames)]; pick = []
        for w in want:
            g = min(before + after, key=lambda g: abs(g[0] - w), default=None)
            if g and g not in pick: pick.append(g)
        x, y, w, h = map(int, o.crop.split(',')) if o.crop else (0, 0, W, H); cols = 6 if o.phone else (3 if w > 700 else 4); tw = (1500 - 8 * cols) // cols; s = tw / w
        cells = ''.join(f'<div style="width:{tw}px;height:{h*s:.0f}px;overflow:hidden;position:relative"><img src="data:image/jpeg;base64,{d}" style="position:absolute;width:{W*s:.1f}px;left:{-x*s:.1f}px;top:{-y*s:.1f}px"><b style="position:absolute;left:0;top:0;background:#000;color:#fff;font:14px Arial;padding:2px 6px">{max(0, t):.0f}</b></div>' for t, d in pick)
        pg = b.new_page(viewport={'width': 1500, 'height': 400}); pg.set_content(f'<body style="margin:0;background:#888;display:flex;flex-wrap:wrap;gap:8px">{cells}'); pg.wait_for_timeout(300); pg.screenshot(path=o.out, full_page=True); print(o.out, len(after), 'frames caught,', len(pick), 'shown')
