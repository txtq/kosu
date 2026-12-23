#!/usr/bin/env python3
"""Measure the real walk, along streets and paths, from every cafe to the subway station that is closest on foot.
  walks.py [folder for downloaded map tiles]      (needs: pip install mapbox-vector-tile shapely scipy numpy)
Reads the cafes and stations in design/kit/data.js. Writes data/walks.json: {cafe id: [station lon, station lat, metres]}.
Streets: OpenStreetMap, from the OpenFreeMap tiles the site's own map uses. A cafe with no station within 1900 m on foot is left out.
"""
import sys, json, math, time, tempfile, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, shapely, mapbox_vector_tile
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components, dijkstra
ROOT = Path(__file__).resolve().parent.parent; TILES = Path(sys.argv[1] if len(sys.argv) > 1 else Path(tempfile.gettempdir()) / 'kosu-tiles')
js = open(ROOT / 'design/kit/data.js').read(); SOURCE, AGENT = 'https://tiles.openfreemap.org/planet', {'User-Agent': 'cafe-map-tool/1.0'}
def grab(n): i = js.index(n + '=') + len(n) + 1; return json.JSONDecoder().raw_decode(js[i:].lstrip())[0]
CAFES, ST = [c for c in grab('CAFES') + grab('CITY') if c.get('lat') and c.get('lon')], grab('STATIONS')
FAR = 1900                # longest walk worth telling, in metres
SNAP, TOUCH = 3, 1        # a street end this close to another street meets it: on the same level, or where a bridge or tunnel begins
REACH, ALSO = 200, 12     # a door can be this far from its street; streets at most ALSO metres further than the closest count too (corners)
N, SIZE = 2 ** 14, 4096   # zoom 14, and the units across one tile
def place(lon, lat): return np.stack([(np.asarray(lon) + 180) / 360, (1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2], -1) * N * SIZE
def scale(y): return 40075016.7 / (N * SIZE) / np.cosh(math.pi * (1 - 2 * np.asarray(y) / (N * SIZE))) # metres in one unit: the map stretches with latitude
UNIT = float(scale(place(-73.95, 40.73)[1])) # good to 0.3% anywhere in the city, used for the small distances only

def walkable(p):
    """Can you walk here? Motorways, slip roads, rail, ferries, platforms and closed or private ways are out."""
    kind, foot = p['class'], p.get('foot')
    if kind not in ('trunk', 'primary', 'secondary', 'tertiary', 'minor', 'service', 'path', 'track') or p.get('subclass') == 'platform': return False
    if foot in ('yes', 'designated', 'permissive'): return True
    if foot == 'private' or p.get('access') in ('no', 'private'): return False
    if kind in ('path', 'track', 'service'): return foot != 'no'
    # City trunk roads (Queens Boulevard, West Street) have sidewalks. Fast ones, slip roads, and trunk bridges and tunnels do not.
    if p.get('ramp') or kind == 'trunk' and (p.get('expressway') or p.get('brunnel') or foot == 'no'): return False
    return foot != 'no' or not p.get('brunnel') # on a plain street "no" only means its sidewalk is drawn apart

def tile(url, x, y):
    f = TILES / f'{url.split("/")[-4]}-{x}-{y}.pbf'
    for wait in (1, 4, 0):
        if f.exists(): break
        try: f.write_bytes(urllib.request.urlopen(urllib.request.Request(url.format(z=14, x=x, y=y), headers=AGENT), timeout=60).read())
        except OSError:
            if not wait: raise
            time.sleep(wait)
    out = []
    for f in mapbox_vector_tile.decode(f.read_bytes(), default_options={'y_coord_down': True}).get('transportation', {}).get('features', []):
        p = f['properties']
        if not walkable(p): continue
        g = shapely.geometry.shape(f['geometry']); g = g.boundary if 'Polygon' in g.geom_type else g # a square is walked around its edge
        for l in shapely.get_parts(shapely.clip_by_rect(g, 0, 0, SIZE, SIZE)): # cut at the tile's edge, so that neighbours meet there
            if l.geom_type == 'LineString' and l.length: out.append((shapely.get_coordinates(l) + (x * SIZE, y * SIZE), (p.get('brunnel') or '', p.get('layer') or 0)))
    return out

# 1. The tiles. Every point of a walk of FAR metres is within FAR / 2 of one of its ends, so that is all the map we need.
cafes, stations = place([c['lon'] for c in CAFES], [c['lat'] for c in CAFES]), place([s[0] for s in ST], [s[1] for s in ST])
pad = FAR / 2 / UNIT; need = {(int((px + dx) // SIZE), int((py + dy) // SIZE)) for px, py in np.concatenate([cafes, stations]) for dx in (-pad, 0, pad) for dy in (-pad, 0, pad)}
TILES.mkdir(parents=True, exist_ok=True); url = json.load(urllib.request.urlopen(urllib.request.Request(SOURCE, headers=AGENT), timeout=60))['tiles'][0]
with ThreadPoolExecutor(6) as pool: lines = [l for t in pool.map(lambda t: tile(url, *t), sorted(need)) for l in t]

# 2. Every line as straight pieces a-b, each with its level: ground, or a bridge or tunnel and its layer.
a, b = np.concatenate([l[:-1] for l, _ in lines]), np.concatenate([l[1:] for l, _ in lines]); count = [len(l) - 1 for l, _ in lines]
names = sorted({k for _, k in lines}); level = np.repeat([names.index(k) for _, k in lines], count); piece = shapely.linestrings(np.stack([a, b], 1))
size, tree = shapely.length(piece), shapely.STRtree(piece); last = np.cumsum(count) - 1; first = last - count + 1
print(len(need), 'tiles,', len(lines), 'streets and paths,', len(piece), 'straight pieces')

# 3. Where they meet. Each meeting is (piece, how far along, other piece, how far along, metres between).
# Crossings count on the same level only, so a bridge is not joined to the street below it.
i, j = tree.query(piece, 'intersects'); ok = (i < j) & (level[i] == level[j]); i, j = i[ok], j[ok]
at = shapely.centroid(shapely.intersection(piece[i], piece[j])); along = lambda k, p: np.clip(shapely.line_locate_point(piece[k], p), 0, size[k])
meet = [(i, along(i, at), j, along(j, at), np.zeros(len(i)))]
# Ends of lines also meet what they almost touch. Lines cut at a tile's edge only go on at their own level.
for k, pts, d in ((first, a[first], 0), (last, b[last], 1)):
    p = shapely.points(pts); e, j = tree.query(p, 'dwithin', distance=SNAP / UNIT); gap = shapely.distance(p[e], piece[j]) * UNIT
    edge = (np.minimum(pts % SIZE, -pts % SIZE) < .01).any(1)[e]; ok = (k[e] != j) & ((level[k[e]] == level[j]) | (gap <= TOUCH) & ~edge); e, j, gap = e[ok], j[ok], gap[ok]
    meet.append((k[e], size[k[e]] * d, j, along(j, p[e]), gap))

# 4. Doors: each cafe and station joins the closest street on the ground, and any other about as close.
def doors(pts):
    p = shapely.points(pts); e, j = tree.query(p, 'dwithin', distance=REACH / UNIT); ok = ground[level[j]] & big[j]; e, j = e[ok], j[ok]
    gap = shapely.distance(p[e], piece[j]) * UNIT; best = np.full(len(p), np.inf); np.minimum.at(best, e, gap); ok = gap <= best[e] + ALSO
    return e[ok], j[ok], along(j[ok], p[e[ok]]), gap[ok]
ground = np.array([not k[0] and not k[1] for k in names])
I, J = np.concatenate([m[0] for m in meet]), np.concatenate([m[2] for m in meet])
part = connected_components(csr_matrix((np.ones(len(I)), (I, J)), (len(piece),) * 2), False)[1]; big = (np.bincount(part, size) * UNIT)[part] > 5000 # not a cut-off yard or a path on its own
sd, sp, sa, sg = doors(stations); cd, cp, ca, cg = doors(cafes)

# 5. The network: a point wherever a piece starts, ends or meets something, and the way between neighbours.
P = np.arange(len(piece)); who = np.concatenate([P, P, I, J, sp, cp]); where = np.concatenate([P * 0., size, *(m[1] for m in meet), *(m[3] for m in meet), sa, ca])
spots, spot = np.unique(np.stack([who, where.round(3)], 1), axis=0, return_inverse=True); spot = spot.ravel(); n = len(spots); own = spots[:, 0].astype(int)
mI, mJ, mS, mC = np.split(spot[2 * len(P):], np.cumsum([len(I), len(J), len(sp)])); near = np.flatnonzero(own[1:] == own[:-1])
way = (spots[near + 1, 1] - spots[near, 1]) * scale((a[own[near], 1] + b[own[near], 1]) / 2); gap = np.concatenate([m[4] for m in meet])
# One way only at the doors (station to street, street to cafe), so no walk cuts through a shop. The .001 keeps "no distance" from reading as "no way".
rows = np.concatenate([near, near + 1, mI, mJ, n + sd, mC]); cols = np.concatenate([near + 1, near, mJ, mI, mS, n + len(ST) + cd]); cost = np.concatenate([way, way, gap, gap, sg, cg]) + .001
order = np.lexsort((cost, cols, rows)); rows, cols, cost = rows[order], cols[order], cost[order]; ok = np.r_[True, (np.diff(rows) != 0) | (np.diff(cols) != 0)]
total = n + len(ST) + len(CAFES); net = csr_matrix((cost[ok], (rows[ok], cols[ok])), (total, total))
metres, _, origin = dijkstra(net, indices=np.arange(n, n + len(ST)), min_only=True, limit=FAR + .5, return_predecessors=True)
metres, origin = metres[-len(CAFES):], origin[-len(CAFES):] - n; found = np.isfinite(metres)

# 6. Save, and check: how the walk compares with the straight line, and who has a station close by but no walk.
out = {c['id']: [*ST[o][:2], round(m)] for c, o, m, f in zip(CAFES, origin, metres, found) if f}
(ROOT / 'data/walks.json').write_text('{\n' + ',\n'.join(f'{json.dumps(k)}:{json.dumps(v, separators=(",", ":"))}' for k, v in sorted(out.items())) + '\n}\n')
line = lambda k, s: np.hypot(*(cafes[k] - stations[s]).T) * scale((cafes[k][..., 1] + stations[s][..., 1]) / 2)
k = np.flatnonzero(found); straight = line(k, origin[k]); ratio = metres[k] / straight; closest = np.array([line(q, slice(None)).min() for q in range(len(CAFES))])
print(len(out), 'of', len(CAFES), 'cafes have a walk; shorter than the straight line:', int((metres[k] < straight - .5).sum()))
print('walk / straight line:', {f'{q}%': round(float(np.percentile(ratio, q)), 2) for q in (1, 10, 25, 50, 75, 90, 99)}, 'above 2.2:', int((ratio > 2.2).sum()))
for r, q, s in sorted(zip(ratio, k, straight), reverse=True)[:int((ratio > 2.2).sum())]: print(f'  {r:.1f}  {metres[q]:.0f} m, straight {s:.0f} m  {CAFES[q]["name"]}, {CAFES[q]["addr"]} > {ST[origin[q]][2]}')
print('no walk though a station is within half a mile:', [CAFES[q]['name'] for q in np.flatnonzero(~found & (closest < 805))])
