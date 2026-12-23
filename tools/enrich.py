#!/usr/bin/env python3
"""Join open data to every cafe and write data/more.json: {id: facts}, every fact with where it came from.
  enrich.py <folder with osm_s.json osm_n.json ov.parquet facts.jsonl hoods.json phones.json> <kit data.js> <out.json>     (needs duckdb)
Sources: the cafe's own website (site), OpenStreetMap (osm, ODbL), Overture Maps places (ov, CDLA Permissive 2.0), NYC Open Data (nyc).
Better source wins: site, then osm, then ov, then nyc. Nothing is guessed: no fact, no field.
"""
import sys, json, re, math, unicodedata, collections, duckdb
D, KIT, OUT = sys.argv[1:4]; js = open(KIT).read()
def grab(n): i = js.index(n + '=') + len(n) + 1; return json.JSONDecoder().raw_decode(js[i:].lstrip())[0]
CAFES, CITY = grab('CAFES'), grab('CITY')
fold = lambda t: re.sub(r'[^a-z0-9 ]', '', unicodedata.normalize('NFD', (t or '').lower().replace('&', ' and ')).encode('ascii', 'ignore').decode())
STOP = set('cafe caffe coffee the and llc inc corp nyc new york shop tea bakery house bar co company of roasters'.split())
def toks(t): w = fold(t).split(); return {x for x in w if x not in STOP} or set(w)
num = lambda a: (re.match(r'\s*([\d-]+)', a or '') or [0, ''])[1].replace('-', '')
FOOD = re.compile(r'coffee|cafe|tea|bak|dessert|restaurant|bar\b|bar_|brew|book|diner|donut|bagel|ice_cream|juice|smoothie|pancake|deli|eatery|chocolat|patisserie|pastry|candy|beverage|florist|flower|game|music|record|gallery|museum|art|cat|pet|bike|bicycle|clothing|hotel|library|grocery|market|breakfast|brunch|sandwich|gift')
grid = collections.defaultdict(list)
for fn in ('osm_s', 'osm_n'):
    for e in json.load(open(f'{D}/{fn}.json'))['elements']:
        t = e['tags']; p = e.get('center') or e; grid[round(p['lat'] * 500), round(p['lon'] * 500)].append(('osm', t.get('name', ''), p['lat'], p['lon'], num(t.get('addr:housenumber')), t))
for n, tax, conf, web, soc, ph, st, ad, lo, la in duckdb.sql(f"select name,tax,confidence,websites,socials,phones,operating_status,addr,lon,lat from '{D}/ov.parquet' where confidence>.5").fetchall():
    grid[round(la * 500), round(lo * 500)].append(('ov', n or '', la, lo, num(ad), dict(tax=tax or '', web=web, soc=soc, ph=ph, st=st)))
def best(c, kind):
    a = toks(c['name']); b, bv = None, 0
    for y in (-1, 0, 1):
        for x in (-1, 0, 1):
            for o in grid.get((round(c['lat'] * 500) + y, round(c['lon'] * 500) + x), []):
                if o[0] != kind: continue
                d = math.hypot((o[2] - c['lat']) * 111000, (o[3] - c['lon']) * 84000); t = toks(o[1])
                if d > 150: continue
                j = len(a & t) / max(1, min(len(a), len(t))); same = o[4] and o[4] == num(c['addr'])
                if j < .5 or (d > 60 and not same and j < 1): continue
                if kind == 'ov' and not FOOD.search(o[5]['tax']) and len(a & t) / len(a | t) < .75: continue
                v = j + len(a & t) / len(a | t) / 2 - d / 600 + (.3 if same else 0)
                if v > bv: b, bv = o[5], v
    return b or {}
site = {}
for l in open(f'{D}/facts.jsonl'): r = json.loads(l); site[r['id']] = r
phones = {'nyc-' + r['camis']: r.get('phone') for r in json.load(open(f'{D}/phones.json'))}
hoods = [(e['lat'], e['lon'], e['tags']['name']) for e in json.load(open(f'{D}/hoods.json'))['elements']]
def hood(c): return min(hoods, key=lambda h: math.hypot((h[0] - c['lat']) * 111, (h[1] - c['lon']) * 84))[2]
DAY = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']; LONG = dict(zip('monday tuesday wednesday thursday friday saturday sunday'.split(), DAY))
def t24(t):
    m = re.match(r'(\d{1,2}):(\d\d)', str(t or '')); p = re.search(r'([ap])\.?m', str(t or ''), re.I)
    if not m: return None
    h = int(m[1]); h = h % 12 + (12 if p[1].lower() == 'p' else 0) if p else h; return f'{h:02}:{m[2]}'
def spec(s): # schema.org opening hours -> {day: 'HH:MM-HH:MM'}
    o = {}
    for x in s or []:
        if x.get('validThrough'): continue
        a, b = t24(x.get('opens')), t24(x.get('closes')); d = x.get('dayOfWeek')
        for q in d if isinstance(d, list) else [d]:
            q = LONG.get(str(q).rstrip('/').split('/')[-1].lower())
            if q and a and b and a != b: o[q] = (o[q] + ',' if q in o else '') + f'{a}-{b}'
    return o
def osm_hours(s): # the plain part of OpenStreetMap's opening_hours; anything clever is left out
    o = {}
    for part in re.split(r'[;]|,(?=\s*[A-Z][a-z])', s or ''):
        part = part.strip()
        if not part or re.match(r'PH|SH', part): continue
        m = re.fullmatch(r'((?:Mo|Tu|We|Th|Fr|Sa|Su)[A-Za-z,\- ]*?)?\s*((?:\d\d:\d\d-\d\d:\d\d(?:,\s*)?)+|off|closed)', part)
        if not m: return {}
        ds = []
        for r in (m[1] or 'Mo-Su').replace(' ', '').split(','):
            a, _, b = r.partition('-')
            if a not in DAY or (b and b not in DAY): return {}
            i, j = DAY.index(a), DAY.index(b or a); ds += DAY[i:j + 1] if i <= j else DAY[i:] + DAY[:j + 1]
        for d in ds:
            if m[2] in ('off', 'closed'): o.pop(d, None)
            else: o[d] = m[2].replace(' ', '')
    return o
def phone(p): d = re.sub(r'\D', '', str(p or ''))[-10:]; return f'({d[:3]}) {d[3:6]}-{d[6:]}' if len(d) == 10 and d[0] not in '01' and len(set(d)) > 3 else None
def insta(s): m = re.search(r'instagram\.com/@?([A-Za-z0-9_.]{2,30})', s or '') or re.fullmatch(r'@?([A-Za-z0-9_.]{3,30})', (s or '').strip()); return m[1].lower().rstrip('.') if m and m[1].lower() not in ('p', 'reel', 'explore', 'accounts') else None
# kinds for cafes nobody has written up: only from a cuisine tag, the place category or an unmistakable word in the name
BY_TAG = {'yemeni': 'mideast', 'middle_eastern': 'mideast', 'lebanese': 'mideast', 'turkish': 'mediterranean', 'greek': 'mediterranean', 'italian': 'italian', 'french': 'french', 'crepe': 'french', 'japanese': 'japanese', 'korean': 'korean',
  'chinese': 'chinese', 'taiwanese': 'chinese', 'bubble_tea': 'chinese', 'vietnamese': 'seasia', 'thai': 'seasia', 'filipino': 'seasia', 'malaysian': 'seasia', 'indonesian': 'seasia', 'indian': 'southasia', 'pakistani': 'southasia', 'bangladeshi': 'southasia',
  'colombian': 'latin', 'mexican': 'latin', 'latin_american': 'latin', 'empanada': 'latin', 'brazilian': 'latin', 'caribbean': 'latin', 'haitian': 'latin', 'dominican': 'latin', 'cuban': 'latin', 'argentinian': 'latin', 'ecuadorian': 'latin', 'peruvian': 'latin',
  'ethiopian': 'african', 'senegalese': 'african', 'georgian': 'easteuro', 'polish': 'easteuro', 'ukrainian': 'easteuro', 'russian': 'easteuro', 'uzbek': 'easteuro', 'austrian': 'easteuro', 'australian': 'aussie', 'tea': 'tea', 'dessert': 'dessert', 'ice_cream': 'dessert', 'cake': 'dessert', 'donut': 'dessert', 'pastry': 'dessert', 'cookie': 'dessert', 'waffle': 'dessert', 'vegan': 'vegan'}
BY_TAX = {'bubble_tea_shop': 'chinese', 'tea_room': 'tea', 'dessert_shop': 'dessert', 'donut_shop': 'dessert', 'bookstore': 'books', 'bakery': 'dessert', 'patisserie_cake_shop': 'dessert', 'ice_cream_shop': 'dessert', 'pancake_house': 'french', 'flowers_and_gifts_store': 'plants', 'florist': 'plants',
  'art_gallery': 'art', 'music_store': 'music', 'record_store': 'music', 'arcade': 'games', 'italian_restaurant': 'italian', 'french_restaurant': 'french', 'korean_restaurant': 'korean', 'haitian_restaurant': 'latin', 'japanese_restaurant': 'japanese', 'chinese_restaurant': 'chinese', 'coffee_roastery': 'specialty'}
BY_NAME = [(r'roaster|roasting', 'specialty'), (r'matcha|\btea ?(house|room)|\bcha\b', 'tea'), (r'bubble|boba', 'chinese'), (r'qahwah|yemen|moka ?(&|and) ?co|haraz|qamaria|delah', 'mideast'), (r'book', 'books'), (r'\bcats?\b', 'animals'), (r'plant|flor(al|ist)|flower', 'plants'), (r'vinyl|records?\b', 'music'), (r'chai\b', 'southasia'), (r'pat+isserie', 'french'), (r'board ?game|chess', 'games')]
def kinds(name, tags, tax):
    got = [k for r, k in BY_NAME if re.search(r, name, re.I)] + [BY_TAG[t] for t in tags if t in BY_TAG] + ([BY_TAX[tax]] if tax in BY_TAX else [])
    return list(dict.fromkeys(got))[:3]
LOOSE = set('cafe coffee the and shop tea bakery house nyc new york bar'.split())
def like(name, x): # does this handle or web address sound like this cafe?
    x = re.sub(r'[^a-z0-9]', '', x.lower()); w = [q for q in fold(name).split() if len(q) > 2 and q not in LOOSE]; one = fold(name).replace(' ', '')
    return any(q[:5] in x for q in w) or (len(one) > 3 and one[:4] in x) or ''.join(q[0] for q in fold(name).split()) == x[:len(fold(name).split())] and len(fold(name).split()) > 2
host = lambda u: re.sub(r'^(www|order|shop|store)\.', '', re.sub(r'^https?://', '', u or '').split('/')[0].lower())
DEAD = re.compile(r'404|^ValueError|WRONG_VERSION|gaierror')
out = {}; n = collections.Counter()
for c in CAFES + CITY:
    o, v, s = best(c, 'osm'), best(c, 'ov'), site.get(c['id'], {}); f, src = {}, {}; pick = 'cats' in c
    # a cafe that is not hand checked must recognise itself: its account or address sounds like it, and its site is still a cafe's
    dead = s.get('spam') or DEAD.search(s.get('err', '')); s = {} if s.get('spam') else s; stranger = not pick and s.get('ig') and not like(c['name'], s['ig'])
    if stranger: dead = dead or not like(c['name'], host(s.get('url'))) or not like(s['ig'], host(s.get('url'))); s = {}
    def put(k, val, w):
        if val and k not in f: f[k] = val; src[k] = w
    put('ig', c.get('instagram'), 'site'); put('ig', s.get('ig'), 'site'); put('ig', insta(o.get('contact:instagram') or o.get('instagram')), 'osm')
    for u in v.get('soc') or []: put('ig', insta(u) if 'instagram.com' in u else None, 'ov')
    put('web', c.get('web'), 'site')
    if not dead:
        put('web', None if s.get('err') else s.get('url'), 'site')
        for u, w in ((o.get('website') or o.get('contact:website'), 'osm'), ((v.get('web') or [None])[0], 'ov')): put('web', u if u and like(c['name'], host(u)) else None, w)
    put('phone', phone(s.get('phone')), 'site'); put('phone', phone(o.get('phone') or o.get('contact:phone')), 'osm'); put('phone', phone((v.get('ph') or [None])[0]), 'ov'); put('phone', phone(phones.get(c['id'])), 'nyc')
    hs = s.get('hours') or []; mine = [h for h in hs if h.get('addr') and num(h['addr']) == num(c['addr'])] or (hs if len(hs) == 1 and (not hs[0].get('addr') or num(hs[0]['addr']) == num(c['addr'])) else [])
    for h in mine: put('hours', spec(h.get('spec')) or osm_hours('; '.join(h['text']) if isinstance(h.get('text'), list) else h.get('text')), 'site')
    put('hours', osm_hours(o.get('opening_hours')), 'osm'); put('menu', s.get('menu'), 'site'); put('price', s.get('price') if s.get('price') in ('$', '$$', '$$$', '$$$$') else None, 'site')
    q = o.get('outdoor_seating'); put('outdoor', q if q and q not in ('no', 'limited') else None, 'osm'); q = o.get('internet_access'); put('wifi', {'wlan': 'yes', 'yes': 'yes', 'yes, wifi': 'yes', 'no': 'no'}.get(q), 'osm')
    put('step_free', o.get('wheelchair') if o.get('wheelchair') in ('yes', 'limited', 'no') else None, 'osm'); put('toilet', o.get('toilets') if o.get('toilets') in ('yes', 'no') else None, 'osm')
    put('vegan', 'yes' if o.get('diet:vegan') in ('yes', 'only') else None, 'osm'); put('drinks', 'yes' if o.get('drink:wine') == 'yes' or o.get('drink:beer') == 'yes' or o.get('cocktails') == 'yes' else None, 'osm')
    put('cuisine', [x.strip() for x in (o.get('cuisine') or '').split(';') if x.strip()], 'osm'); put('kind', v.get('tax'), 'ov')
    if not pick: put('cats', kinds(c['name'], f.get('cuisine') or [], v.get('tax') or ''), 'osm')
    if (v.get('st') or 'open') != 'open': put('maybe_closed', v['st'], 'ov')
    if not c.get('hood'): put('hood', hood(c), 'osm')
    if f: out[c['id']] = {**f, 'src': src}
    g = 'picks' if c['id'] in {x['id'] for x in CAFES[:0]} or 'cats' in c else 'chains' if c['chain'] else 'others'; n[g, 'all'] += 1
    for k in f: n[g, k] += 1
json.dump(out, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
for g in ('picks', 'others', 'chains'): print(g, n[g, 'all'], {k: f"{v * 100 // n[g, 'all']}%" for (a, k), v in sorted(n.items(), key=lambda x: -x[1]) if a == g and k != 'all'})
