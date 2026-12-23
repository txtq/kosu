#!/usr/bin/env python3
"""Build dist/index.html (one self-contained page) from src/ and data/. Standard library only.

  python3 build.py           build
  python3 build.py --serve   build, then serve dist/ at http://localhost:8770
"""
import functools, http.server, json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent
MIN_REVIEWS = 10  # a score from fewer reviews than this is not shown
SOURCES = {'google', 'yelp', 'tripadvisor', 'foursquare', 'opentable', 'facebook', 'restaurant guru', 'the infatuation',
           'infatuation', 'time out', 'happycow', 'wanderlog', 'beli'}


def read(p):
    return (ROOT / p).read_text(encoding='utf-8')


def usable(r):
    count, rating = r.get('count'), r.get('rating')
    return (str(r.get('source', '')).strip().lower() in SOURCES
            and isinstance(rating, (int, float))
            and str(r.get('url', '')).startswith('https://')
            and not (isinstance(count, (int, float)) and count < MIN_REVIEWS))


def build():
    cafes = json.loads(read('data/cafes.json'))
    ids = [c['id'] for c in cafes]
    also = [c['id'] for c in json.loads(read('data/also.json'))]  # written up, but not picks
    assert len(ids + also) == len(set(ids + also)), 'duplicate cafe ids'
    ratings = {r['id']: r['ratings'] for r in json.loads(read('data/ratings.json'))}
    assert set(ratings) <= set(ids + also), 'ratings for unknown cafes'
    for c in cafes:
        c['ratings'] = [{'source': r['source'].strip(), 'rating': r['rating'], 'scale': r.get('scale') or 5,
                         'count': r.get('count'), 'url': r['url']} for r in ratings.get(c['id'], []) if usable(r)]
    photos = json.loads(read('data/photos.json'))
    assert set(photos) <= set(ids + also), 'photos for unknown cafes'
    photos = {i: p for i, p in photos.items() if i in ids}
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    data = f"<script>window.CAFES={js(cafes)};window.STATIONS={js(json.loads(read('data/stations.json')))};window.PHOTOS={js(photos)};window.CORPORATE={js(json.loads(read('data/corporate.json')))};</script>"
    page = read('src/index.html')
    for mark, text in (('CSS', f"<style>\n{read('src/styles.css')}</style>"), ('DATA', data),
                       ('SCRIPTS', f"<script>\n{read('src/map.js')}</script>\n<script>\n{read('src/app.js')}</script>")):
        assert page.count(f'<!--BUILD:{mark}-->') == 1, f'missing placeholder {mark}'
        page = page.replace(f'<!--BUILD:{mark}-->', text)
    out = ROOT / 'dist' / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding='utf-8')
    rated = sum(bool(c['ratings']) for c in cafes)
    print(f'{out.relative_to(ROOT)}: {len(cafes)} cafes, {rated} with a rating, {len(page) // 1024} KB')


if __name__ == '__main__':
    build()
    if '--serve' in sys.argv:
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / 'dist'))
        print('http://localhost:8770')
        http.server.ThreadingHTTPServer(('127.0.0.1', 8770), handler).serve_forever()
