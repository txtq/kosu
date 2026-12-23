#!/usr/bin/env python3
"""Smoke test of dist/. Needs: pip install playwright && playwright install chromium

  python3 build.py && python3 tests/smoke.py                                  the built site, served from here
  python3 tests/smoke.py https://txtq.github.io/kosu/                         the published one
"""
import functools, http.server, json, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'tests' / 'shots'
PICKS = json.loads((ROOT / 'data/cafes.json').read_text(encoding='utf-8'))
# what a visitor of the first version may have on their device: a pick, a city shop that has become a pick since, one that is gone
OLD = ['te-company', 'nyc-50186933', 'nyc-1']


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def visit(b, url, name, w, h):
    errors, missing = [], []
    pg = b.new_page(viewport={'width': w, 'height': h}, has_touch=name == 'phone', is_mobile=name == 'phone')
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('response', lambda r: missing.append(f'{r.status} {r.url}') if r.status >= 400 and (r.url.startswith(url) or 'jsdelivr' in r.url) else None)
    pg.goto(url)
    pg.evaluate("ids => { localStorage.setItem('nycCafes.saved.v1', JSON.stringify(ids)); }", OLD)
    pg.reload()
    pg.wait_for_selector('#rows li', timeout=30000)
    count = lambda: int(pg.locator('#title .n .sr').inner_text().split()[0].replace(',', ''))
    assert pg.evaluate('CAFES.length') == len(PICKS), 'picks missing'
    everything = count()
    assert everything > 1500, f'only {everything} cafes in the list'

    assert pg.locator('#saved-n').inner_text() == '2', 'saved cafes of the first version did not carry over'
    pg.locator('#rows [data-save]').nth(3).click()
    kept = json.loads(pg.evaluate("localStorage.getItem('nycCafes.saved.v1')"))
    assert len(kept) == 4 and {'te-company', 'hancock-cafe', 'nyc-1'} <= set(kept), kept

    pg.fill('#q', 'starbucks')
    pg.wait_for_timeout(500)
    assert not pg.locator('#rows li', has_text='Starbucks').count(), 'corporate chains are left out'
    pg.fill('#q', 'mee sum')
    pg.wait_for_timeout(700)
    assert 'Mee Sum' in pg.locator('#rows li').first.inner_text(), 'search does not find a pick'
    pg.fill('#q', '')
    pg.wait_for_timeout(500)
    assert count() == everything, 'clearing the search does not bring every cafe back'

    pg.goto(url + '#villabate-alba')
    pg.wait_for_timeout(2500)
    text = pg.locator('#pages').inner_text()
    assert 'cannol' in text.lower() and 'null' not in text and 'undefined' not in text, text[:300]
    pg.wait_for_function("[...document.querySelectorAll('#pages img')].some(i => i.naturalWidth > 0)", timeout=30000)
    assert pg.evaluate("document.fonts.check('16px Overpass')"), 'the font did not load'
    SHOTS.mkdir(exist_ok=True)
    pg.screenshot(path=str(SHOTS / f'{name}-cafe.png'))

    pg.goto('about:blank')
    pg.goto(url + '#nyc-50186933')  # a link from before it was a pick
    pg.wait_for_timeout(2000)
    assert 'Hancock' in pg.locator('#pages').inner_text(), 'an old link no longer opens its cafe'
    pg.goto('about:blank')
    pg.goto(url)
    if name == 'phone':
        pg.locator('#t-view').click()
    pg.wait_for_selector('#map canvas', timeout=30000)
    pg.wait_for_timeout(6000)
    pg.screenshot(path=str(SHOTS / f'{name}-map.png'))
    assert not errors, errors
    assert not missing, missing
    print(name, everything, 'cafes, ok')


def main():
    given = [a for a in sys.argv[1:] if a.startswith('http')]
    if given:
        url = given[0]
    else:
        srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT / 'dist')))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f'http://localhost:{srv.server_port}/'
    with sync_playwright() as p:
        exe = pathlib.Path('/opt/pw-browsers/chromium')  # the cloud machine brings its own browser
        b = p.chromium.launch(executable_path=str(exe) if exe.exists() else None,
                              args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        for name, w, h in (('desktop', 1360, 860), ('phone', 390, 820)):
            visit(b, url, name, w, h)
        b.close()
    print('ok')


main()
