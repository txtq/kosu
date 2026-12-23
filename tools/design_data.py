#!/usr/bin/env python3
"""Rebuild the design's data.js from data/: picks, every other cafe (city licences plus the written-up cafes that are no longer picks) and stations.
  design_data.py <old data.js> <out data.js>      scores, photos and city shops are carried over from the old file
"""
import sys, json, re, math, unicodedata
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent)); from build import usable # which scores count
D = Path(__file__).resolve().parent.parent / 'data'; js = open(sys.argv[1]).read()
def grab(n): i = js.index(n + '=') + len(n) + 1; return json.JSONDecoder().raw_decode(js[i:].lstrip())[0]
city, stations, was = grab('CITY'), grab('STATIONS'), {c['id']: c for c in grab('CAFES') + grab('CITY')}
load = lambda f: json.loads((D / f).read_text()); picks, also = load('cafes.json'), load('also.json')
words = lambda t: set(re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', t.lower().replace('ø', 'o').replace('&', ' ')).encode('ascii', 'ignore').decode()).split()) - set('cafe caffe coffee the and llc inc shop tea bakery house bar co nyc new york'.split())
num = lambda a: (re.match(r'[\d-]+', a or '') or [''])[0].replace('-', '')
def same(a, b): # same door and a shared word, or the same name a few steps away
    if abs(a['lat'] - b['lat']) > .0025 or abs(a['lon'] - b['lon']) > .003: return False
    d = math.hypot((a['lat'] - b['lat']) * 111000, (a['lon'] - b['lon']) * 84000); x, y = words(a['name']), words(b['name']); k = len(x & y)
    flat = lambda c: re.sub(r'[^a-z0-9]', '', c['name'].lower())
    if num(a['addr']) == num(b['addr']) and d < 200 and flat(a) == flat(b): return True # Clockface, Clock Face
    return bool(k and ((num(a['addr']) == num(b['addr']) and d < 200) or (d < 90 and k / max(1, min(len(x), len(y))) > .6)))
blank = dict(score=None, votes=0, reviews=[], photos={'own': [], 'near': []})
RATED = {r['id']: r['ratings'] for r in load('ratings.json')}
def scored(i): # one average of every score collected, each counted by its number of votes; the parts stay visible with their source
    R = [dict(site=r['source'].strip(), score=r['rating'], of=r.get('scale') or 5, count=r.get('count') or 0, url=r['url']) for r in RATED.get(i, []) if usable(r)]
    n = sum(r['count'] for r in R); return dict(score=round(sum(r['score'] * 5 / r['of'] * r['count'] for r in R) / n, 1), votes=n, reviews=R) if n else {}
def full(c):
    o = was.get(c['id'], {}); new = scored(c['id']); new = new if new and new['votes'] != o.get('votes') else {} # only what has changed
    return {**c, **{k: o.get(k, v) for k, v in blank.items()}, **new}
P = [full(c) for c in picks]; A = [{**full(c), 'chain': False, 'grade': ''} for c in also]
for a in A: a.pop('why_not', None)
gone = [(c['name'], next(p['name'] for p in P + A if same(p, c))) for c in city if c['id'].startswith('nyc-') and any(same(p, c) for p in P + A)]
C = A + [c for c in city if c['id'].startswith('nyc-') and not any(same(p, c) for p in P + A)]
# Edan, Dec 22, 2026: "remove cafes like starbucks and dunkin. corporate chains like that ... other chains are allowed"
BIG = load('corporate.json'); plain = lambda t: ' ' + re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode().replace("'", '')).strip() + ' '
out = [c['name'] for c in C if any(f' {b} ' in plain(c['name']) for b in BIG)]; C = [c for c in C if c['name'] not in set(out)]; print(len(out), 'corporate chain shops left out')
# places nobody can walk into (staff canteens, closed campuses, boats) and second copies, each looked up twice: id, name and reason in data/not-cafes.json
NOT = load('not-cafes.json'); C = [c for c in C if c['id'] not in NOT]
# Edan, Dec 22, 2026: no Staten Island in the app. Its cafes stay in data/, so this one line brings them back
OUT = {'Staten Island'}; P, C = ([c for c in L if c['boro'] not in OUT] for L in (P, C)); stations = [x for x in stations if not (x[0] < -74.05 and x[1] < 40.65)]
# a note to ourselves must never be shown as if a reviewer had said it
odd = [(c['name'], k) for c in P + A for k in ('known', 'why', 'room', 'order', 'says') for t in ([p.get('says') for p in c.get('praise') or []] if k == 'says' else [c.get(k)]) if re.search(r'search results?|snippet|according to (the )?listing|unverified|\bTODO\b', t or '', re.I)]
if odd: sys.exit(f'research notes left in the text: {odd}')
for c in P + C: # our own working notes stay in data/
    for k in ('asked', 'open_proof', 'chk'): c.pop(k, None)
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
open(sys.argv[2], 'w').write(f'// Generated from data/ by tools/design_data.py. Real data, do not edit.\nwindow.CAFES={dump(P)};\nwindow.CITY={dump(C)};\nwindow.STATIONS={dump(stations)};\nwindow.MOVED={dump(load("moved-ids.json"))};\n')
print(len(P), 'picks,', len(C), 'others,', len(gone), 'city entries joined to a written-up cafe'); print(gone)
