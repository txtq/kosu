#!/usr/bin/env python3
"""Smoke test. Needs: pip install playwright && playwright install chromium

  python3 build.py && python3 tests/smoke.py          city data and photos are faked, so failures are ours
  python3 build.py && python3 tests/smoke.py --live   nothing is faked: checks the real services too
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = ROOT / 'tests' / 'shots'
LIVE = '--live' in sys.argv
CITY = [{'camis': '1', 'dba': 'MEE SUM CAFE', 'boro': 'Manhattan', 'building': '26', 'street': 'PELL STREET', 'zipcode': '10013',
         'latitude': '40.714860', 'longitude': '-73.998199', 'last': '2026-07-13T00:00:00.000'},
        {'camis': '2', 'dba': 'STARBUCKS COFFEE #14090', 'boro': 'Manhattan', 'building': '1', 'street': 'BROADWAY', 'zipcode': '10004', 'latitude': '40.7050', 'longitude': '-74.0140'},
        {'camis': '3', 'dba': "DUNKIN' / BASKIN ROBBINS", 'boro': 'Manhattan', 'building': '1', 'street': 'BROADWAY', 'zipcode': '10004', 'latitude': '40.7050', 'longitude': '-74.0140'},
        {'camis': '4', 'dba': 'KUNG FU TEA', 'boro': 'Manhattan', 'building': '1', 'street': 'BROADWAY', 'zipcode': '10004', 'latitude': '40.7050', 'longitude': '-74.0140'}] + [
        {'camis': str(100 + i), 'dba': f'TEST CAFE {i}', 'boro': 'Brooklyn', 'building': str(i), 'street': 'BEDFORD AVENUE', 'zipcode': '11211',
         'latitude': str(40.70 + i * 4e-5), 'longitude': str(-73.96 + i * 3e-5), 'last': '2026-03-02T00:00:00.000'} for i in range(700)]
GRADES = [{'camis': '1', 'grade': 'A', 'grade_date': '2026-07-13T00:00:00.000'}]


def fake(route):
    u = route.request.url
    if 'data.cityofnewyork' in u:
        return route.fulfill(content_type='application/json', body=json.dumps(GRADES if 'grade_date' in u else CITY))
    if 'commons.wikimedia' in u:
        return route.fulfill(content_type='application/json', body='{"batchcomplete":""}')
    if 'jsdelivr' in u and os.environ.get('LEAFLET_DIR'):  # for machines that cannot reach the CDN
        lib = os.path.join(os.environ['LEAFLET_DIR'], u.rsplit('/', 1)[-1])
        return route.fulfill(path=lib, headers={'access-control-allow-origin': '*'}) if os.path.exists(lib) else route.abort()
    if 'localhost' in u or 'jsdelivr' in u:
        return route.continue_()
    return route.abort()


def check_live(pg):
    # a map service can answer 200 with a blank or watermarked picture, so ask the map what it is really showing
    pg.wait_for_function("document.getElementById('map').dataset.base", timeout=30000)
    base = pg.evaluate("document.getElementById('map').dataset.base")
    assert base == 'streets', f'street map did not load, showing "{base}" tiles instead'
    pg.evaluate("location.hash = 'caffe-reggio'")
    pg.wait_for_function("(document.querySelector('.shot img') || {}).naturalWidth > 0", timeout=30000)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def main():
    handler = functools.partial(Quiet, directory=str(ROOT / 'dist'))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    total = len(json.loads((ROOT / 'data/cafes.json').read_text(encoding='utf-8')))
    with sync_playwright() as p:
        b = p.chromium.launch(channel=os.environ.get('PW_CHANNEL') or None)
        for name, w, h in (('desktop', 1360, 860), ('phone', 390, 820)):
            errors = []
            pg = b.new_page(viewport={'width': w, 'height': h})
            pg.on('pageerror', lambda e: errors.append(str(e)))
            if not LIVE:
                pg.route('**/*', fake)
            pg.goto(f'http://localhost:{srv.server_port}/index.html')
            pg.wait_for_selector('.cityrow', state='attached', timeout=60000)
            assert pg.locator('.row:not(.cityrow)').count() == total, 'hand-picked cafes missing from the list'
            assert pg.locator('.star').count() == total, 'pins missing from the map'
            print(name, pg.locator('#count').inner_text())
            for q, some in (('starbucks', False), ('dunkin', False), ('kung fu tea', True)):
                pg.fill('#q', q)
                assert (pg.locator('.cityrow').count() > 0) == some, f'{q}: corporate chains are left out, smaller chains stay'
            pg.fill('#q', 'mee sum')
            assert pg.locator('.row').count() == 1, 'a hand-picked cafe should absorb its own city record'
            pg.locator('.row h2 button').first.click()
            text = pg.locator('#detail').inner_text()
            assert 'Mee Sum' in text and 'You will like it if'.lower() in text.lower() and '\nnull' not in text, text[:300]
            hidden = pg.evaluate("document.getElementById('detail-title').getBoundingClientRect().top < document.querySelector('.panel').getBoundingClientRect().top")
            assert not hidden, 'the cafe name is scrolled out of view when a cafe is opened'
            pg.locator('.btn.save').click()
            assert pg.locator('#n-saved').inner_text() == '1', 'saving did not work'
            pg.locator('.back').click()
            pg.fill('#q', '')
            pg.locator('.mood').first.click()
            assert pg.locator('.match').count() > 0, 'vibe matching did not work'
            if LIVE:
                check_live(pg)
            assert not errors, errors
            SHOTS.mkdir(exist_ok=True)
            pg.screenshot(path=str(SHOTS / f"{name}{'-live' if LIVE else ''}.png"))
        b.close()
    print('ok')


main()
