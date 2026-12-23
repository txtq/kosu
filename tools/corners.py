#!/usr/bin/env python3
"""Add the street corner to every cafe, the lines to every station, and the at-a-glance place notes.
  corners.py <data.js in/out> <more.json in> <more.js out>
Corner: NYC street centerline (NYC Open Data inkn-q76z, kept small in data/work/). The cafe's own street comes from its address, the cross street is the nearest one that really meets it.
Lines: MTA stations (data.ny.gov 39hk-dx4f), matched by place and name.
"""
import sys, json, re, gzip, math, collections, unicodedata
from pathlib import Path
KIT, MORE, OUT = sys.argv[1:4]; js = open(KIT).read(); ROOT = Path(__file__).resolve().parent.parent
def grab(n): i = js.index(n + '=') + len(n) + 1; return json.JSONDecoder().raw_decode(js[i:].lstrip())[0]
P, C, ST = grab('CAFES'), grab('CITY'), grab('STATIONS'); more = json.load(open(MORE))
W = {'STREET': 'ST', 'AVENUE': 'AVE', 'AV': 'AVE', 'BOULEVARD': 'BLVD', 'ROAD': 'RD', 'PLACE': 'PL', 'DRIVE': 'DR', 'LANE': 'LN', 'PARKWAY': 'PKWY', 'SQUARE': 'SQ', 'COURT': 'CT', 'TERRACE': 'TER', 'TURNPIKE': 'TPKE', 'WEST': 'W', 'EAST': 'E', 'NORTH': 'N', 'SOUTH': 'S', 'SAINT': 'ST', 'HIGHWAY': 'HWY',
     'FIRST': '1', 'SECOND': '2', 'THIRD': '3', 'FOURTH': '4', 'FIFTH': '5', 'SIXTH': '6', 'SEVENTH': '7', 'EIGHTH': '8', 'NINTH': '9', 'TENTH': '10', 'ELEVENTH': '11', 'TWELFTH': '12'}
SAME = {'6 AVE': 'AVE OF THE AMERICAS', 'AVENUE OF THE AMERICAS': 'AVE OF THE AMERICAS', '7 AVE S': '7 AVE S', 'LENOX AVE': 'MALCOLM X BLVD', 'FREDERICK DOUGLASS BLVD': 'FREDERICK DOUGLASS BLVD'}
def norm(s):
    s = re.sub(r'[^A-Z0-9 ]', ' ', unicodedata.normalize('NFD', s.upper()).encode('ascii', 'ignore').decode()); s = re.sub(r'\b(\d+)(ST|ND|RD|TH)\b', r'\1', s).replace('MAC DOUGAL', 'MACDOUGAL'); return ' '.join(W.get(w, w) for w in s.split())
def street(a): a = re.sub(r'^\s*[\d-]+[A-Za-z]?\s+(?=\S)', '', a.split(',')[0]); a = re.sub(r'(?i)\s*(#|unit|suite|ste|floor|fl|front|store)\b.*$', '', a); n = norm(a); return SAME.get(n, n)
BAD = re.compile(r'ALLEY|DRIVEWAY|RAMP|EXIT|ENTRANCE|\bEN |\bET |EXPWY|EXPY|PEDESTRIAN|OVERPASS|UNDERPASS|BRIDGE|TUNNEL|CONNECTOR|PATH|GREENWAY|UNNAMED|BOARDWALK|PARKING|ACCESS|SERVICE')
grid = collections.defaultdict(list); WORK = ROOT / 'data/work' # every point where two named streets meet, and the MTA's stations
nodes = {(lo, la): set(ns) for lo, la, ns in json.load(gzip.open(WORK / 'street-corners.json.gz', 'rt'))}
for (lo, la), ns in nodes.items():
    if len(ns) > 1: grid[int(la * 250), int(lo * 250)].append((lo, la, ns))
dist = lambda c, lo, la: math.hypot((c['lon'] - lo) * 84300, (c['lat'] - la) * 111100)
def corner(c):
    s = street(c['addr']); near = [n for y in (-1, 0, 1) for x in (-1, 0, 1) for n in grid.get((int(c['lat'] * 250) + y, int(c['lon'] * 250) + x), [])]; best = None
    for lo, la, ns in near:
        mine = next((n for n in ns if SAME.get(norm(n), norm(n)) == s), None); d = dist(c, lo, la)
        if mine and d < 260:
            for o in sorted(ns - {mine}):
                if norm(o) != norm(mine) and (not best or d < best[0]): best = (d, mine, o)
    return best and [best[1], best[2]]
done = collections.Counter(); miss = []
for g, L in (('picks', P), ('others', C)):
    for c in L:
        k = corner(c); done[g, bool(k)] += 1
        if k: more.setdefault(c['id'], {})['cross'] = k
        elif g == 'picks': miss.append((c['name'], c['addr'], street(c['addr'])))
print(dict(done), 'picks without a corner:', miss)
M = json.load(open(WORK / 'mta-stations.json')); simple = lambda t: set(re.sub(r'[^a-z0-9 ]', ' ', t.lower()).split()); bare = 0
for s in ST:
    at = {'lon': s[0], 'lat': s[1]}; r = set()
    for m in M:
        d = dist(at, float(m['gtfs_longitude']), float(m['gtfs_latitude']))
        if d < 60 or (d < 330 and (simple(m['stop_name']) <= simple(s[2]) or simple(s[2]) <= simple(m['stop_name']))): r |= set(m['daytime_routes'].split())
    del s[3:]; s.append(' '.join(sorted(r, key=lambda x: (not x[0].isdigit(), x)))); bare += not r
print(len(ST), 'stations,', bare, 'without lines', [s for s in ST if not s[3]][:8])
f = ROOT / 'data/place.json'
if f.exists():
    for i, v in json.loads(f.read_text()).items(): more.setdefault(i, {})['place'] = v
# photos and words from the cafes' own sites (data/media.json), and the kind of place (data/kind.json)
media, K = json.loads((ROOT / 'data/media.json').read_text()), json.loads((ROOT / 'data/kind.json').read_text())
for g, L in (('picks', P), ('others', C)):
    for c in L:
        m, o = more.setdefault(c['id'], {}), media.get(c['id'], {})
        if o.get('notsite'):
            for k in ('web', 'menu', 'ig'):
                if (m.get('src') or {}).get(k) in ('site', None) or k == 'web': m.pop(k, None)
        if c.get('instagram'): m['ig'] = c['instagram']
        for k in ('photos', 'shows', 'alt', 'shops', 'from'):
            if o.get(k): m[k] = o[k]
        if o.get('place'): m['place'] = {**o['place'], **(m.get('place') or {})}
        for k in ('known', 'order', 'since', 'cats'):
            if o.get(k) and not c.get(k): m[k] = o[k]
        cat = (c.get('cats') or m.get('cats') or [None])[0]
        kind = K['of'].get(c['id']) or o.get('kind') or K['fallback'].get(cat)
        if kind: m['kind'] = kind
# the real way on foot to the nearest station (tools/walks.py) and a few lines from the cafe's own menu
for f, k in (('walks.json', 'walk'), ('menus.json', 'card')):
    if (ROOT / 'data' / f).exists():
        for i, v in json.loads((ROOT / 'data' / f).read_text()).items(): more.setdefault(i, {})[k] = v
live = {c['id'] for c in P + C}; more = {i: v for i, v in more.items() if i in live}
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
i = js.index('window.STATIONS='); j = js.index('\n', i) + 1; open(KIT, 'w').write(js[:i] + f'window.STATIONS={dump(ST)};\n' + js[j:]); open(OUT, 'w').write('window.MORE=' + dump(more) + ';\n')
