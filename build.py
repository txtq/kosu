#!/usr/bin/env python3
"""Put the site together in dist/ from design/site/ and design/kit/. Standard library only.

  python3 build.py           build
  python3 build.py --serve   build, then serve dist/ at http://localhost:8770

design/kit/data.js and more.js come from data/: run `bash tools/data.sh` after changing anything there.
"""
import functools, hashlib, http.server, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
SITE, KIT, DIST = ROOT / 'design/site', ROOT / 'design/kit', ROOT / 'dist'
MIN_REVIEWS = 10  # a score from fewer reviews than this is not shown
SOURCES = {'google', 'yelp', 'tripadvisor', 'foursquare', 'opentable', 'facebook', 'restaurant guru', 'the infatuation',
           'infatuation', 'time out', 'happycow', 'wanderlog', 'beli'}


def usable(r):  # tools/design_data.py asks this too
    count, rating = r.get('count'), r.get('rating')
    return (str(r.get('source', '')).strip().lower() in SOURCES
            and isinstance(rating, (int, float))
            and str(r.get('url', '')).startswith('https://')
            and not (isinstance(count, (int, float)) and count < MIN_REVIEWS))


def check():
    load = lambda p: json.loads((ROOT / 'data' / p).read_text(encoding='utf-8'))
    ids = [c['id'] for c in load('cafes.json')]
    known = ids + [c['id'] for c in load('also.json')]
    assert len(known) == len(set(known)), 'duplicate cafe ids'
    assert {r['id'] for r in load('ratings.json')} <= set(known), 'ratings for unknown cafes'
    assert set(load('moved-ids.json').values()) <= set(known), 'an old id points to a cafe that is gone'
    assert 'window.MOVED={' in (KIT / 'data.js').read_text(encoding='utf-8'), 'data.js lost the list of changed ids'
    built = set(re.findall(r'"id":"([^"]+)"', (KIT / 'data.js').read_text(encoding='utf-8')))
    missing = [i for i in ids if i not in built]
    assert not missing, f'design/kit/data.js is older than data/, run tools/data.sh: {missing}'
    return len(ids)


def build():
    picks = check()
    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    page = (SITE / 'index.html').read_text(encoding='utf-8')

    def place(m):  # each file sits beside the page, and its address changes when it does, so nobody is shown a stale mix
        attr, path = m.group(1), m.group(2)
        src = (SITE / path).resolve()
        assert src.is_relative_to(ROOT / 'design'), path
        name = path if path.startswith('fonts/') else src.name
        (DIST / name).parent.mkdir(exist_ok=True)
        shutil.copyfile(src, DIST / name)
        mark = '' if name.startswith('fonts/') else '?v=' + hashlib.sha256(src.read_bytes()).hexdigest()[:10]
        return f'{attr}="{name}{mark}"'

    page = re.sub(r'\b(href|src)="((?!https?:|\./"|#)[^"]+)"', place, page)
    assert '../' not in page, 'a path still points outside the site'
    (DIST / 'fonts').mkdir(exist_ok=True)
    for f in (SITE / 'fonts').iterdir():  # with their licences
        shutil.copyfile(f, DIST / 'fonts' / f.name)
    (DIST / 'index.html').write_text(page, encoding='utf-8')
    (DIST / '.nojekyll').touch()
    files = [f for f in DIST.rglob('*') if f.is_file()]
    print(f'dist/: {picks} picks, {len(files)} files, {sum(f.stat().st_size for f in files) // 1024} KB')


if __name__ == '__main__':
    build()
    if '--serve' in sys.argv:
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(DIST))
        print('http://localhost:8770')
        http.server.ThreadingHTTPServer(('127.0.0.1', 8770), handler).serve_forever()
