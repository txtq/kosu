/* The map. Exposes window.Atlas (see SPEC.md, "Two files, one agreement"). Needs types.js and pigeon.js, and MapLibre.

   MapLibre draws the ground: water, parks, streets, trains. Everything that means something (dots, discs, names, stations, the walk, rings) is
   drawn by us on one canvas above it, repainted in the same frame as the ground, so nothing slides. One loop runs all movement and sleeps when
   nothing moves. The map fills the window; the side panel lies on top of it, and `cover` is what it hides.
   Contents: 1 clock, 2 colour, 3 ground, 4 places, 5 camera, 6 layout, 7 painting, 8 moments, 9 hands, 10 the agreement. */
window.Atlas = (() => {
  'use strict';
  const { T, E, REST, TYPES, KINDS, DISC, typeOf, kindOf, icon, still } = Site;
  const UPTOWN = 29;            // degrees: the direction Manhattan's avenues run, so uptown is up
  const INK = '#14181b', PALE = '#c2cbd1', SOFT = '#66727a', STREET = '#00684a', QUIET = getComputedStyle(document.documentElement).getPropertyValue('--quiet').trim() || '#6f7478', FONT = 'Overpass, Arial, sans-serif';
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ramp = (v, a, b) => clamp((v - a) / (b - a));
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };

  /* ================================================================ 1. the clock */
  let map = null, ready = false, failed = false, raf = 0, last = 0;
  const springs = new Set(), tweens = new Set();
  const wake = () => { raf ||= requestAnimationFrame(tick); };
  function tick(now) {
    raf = 0; const dt = Math.min(50, last ? now - last : 16) / 1000; last = now;
    for (const w of [...tweens]) w.step(now);
    for (const s of springs) if (!s.step(dt, now)) springs.delete(s);
    if (map && !map.isMoving() && now > tint.until) paint(); // while the ground moves or changes colour it calls paint() itself, in its own frame
    if (springs.size || tweens.size) wake(); else last = 0;
  }
  // a value that behaves as if it has weight. ms: how long one swing takes. bounce: 0 none, .5 lively. out: a quicker swing for going back to 0. go() may be called at any moment
  class Spring {
    constructor(v = 0, ms = T.arrive, bounce = .15, out = ms) { this.v = this.to = this.aim = v; this.vel = this.at = 0; const w = ms => 2 * Math.PI / (ms / 1000); this.in = [w(ms) ** 2, 2 * w(ms) * (1 - bounce)]; this.off = out === ms ? this.in : [w(out) ** 2, 2 * w(out)]; }
    go(to, delay = 0) { if (to === this.aim) return this; this.aim = to; if (still()) return this.set(to); this.at = performance.now() + delay; springs.add(this); wake(); return this; }
    kick(vel) { if (!still()) { this.vel += vel; springs.add(this); wake(); } return this; }
    set(v) { this.v = this.to = this.aim = v; this.vel = 0; springs.delete(this); wake(); return this; }
    step(dt, now) {
      if (this.to !== this.aim && now >= this.at) this.to = this.aim;
      const [k, c] = this.to ? this.in : this.off; for (let n = Math.ceil(dt / .005), h = dt / n; n--;) { this.vel += (k * (this.to - this.v) - c * this.vel) * h; this.v += this.vel * h; }
      if (Math.abs(this.to - this.v) < .002 && Math.abs(this.vel) < .04) { this.v = this.to; this.vel = 0; return this.to !== this.aim; }
      return true;
    }
  }
  // f(0..1) over ms. done resolves true at the end, false when stopped early
  function tween(ms, f, { delay = 0, ease = t => t } = {}) {
    const o = { stop() { if (tweens.delete(o)) o.ok(false); }, end() { if (tweens.delete(o)) { f(1); o.ok(true); } } };
    o.done = new Promise(r => o.ok = r);
    if (still()) { f(1); o.ok(true); return o; }
    const t0 = performance.now() + delay;
    o.step = now => { const t = (now - t0) / ms; if (t < 0) return; f(ease(Math.min(1, t))); if (t >= 1) { tweens.delete(o); o.ok(true); } };
    tweens.add(o); wake(); return o;
  }
  // the named CSS easings as functions
  const curve = css => { const [a, b, c, d] = css.match(/-?[\d.]+/g).map(Number), at = (p, q, u) => 3 * p * u * (1 - u) * (1 - u) + 3 * q * u * u * (1 - u) + u * u * u;
    return x => { if (x <= 0 || x >= 1) return clamp(x); let lo = 0, hi = 1, u = x; for (let i = 0; i < 18; i++) { at(a, c, u) < x ? lo = u : hi = u; u = (lo + hi) / 2; } return at(b, d, u); }; };
  const settle = curve(E.settle), glide = curve(E.glide), leave = curve(E.leave);

  /* ================================================================ 2. colour */
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  const blend = (a, b, t) => t <= 0 ? a : t >= 1 ? b : [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  // the type's colour runs into the water, which keeps some of its own blue so it still reads as a river; null is the quiet map. MapLibre fades it by itself on the graphics card, which costs nothing per frame
  const tint = { id: null, until: 0 };
  function wash(type, delay = 0) {
    const id = type ? type.id : null; if (tint.id === id || !ready) return; tint.id = id; const to = type ? { water: css(blend(rgb(type.water), rgb(REST.water), .4)), park: type.park } : REST, fade = { duration: still() ? 0 : T.scene * .75, delay: still() ? 0 : delay }; tint.until = performance.now() + fade.duration + fade.delay;
    for (const [layers, color] of [[['water', 'far-water'], to.water], [['park', 'green', 'yard', 'far-park'], to.park]]) for (const l of layers) { map.setPaintProperty(l, 'fill-color-transition', fade); map.setPaintProperty(l, 'fill-color', color); }
  }

  /* ================================================================ 3. the ground */
  // the land across the Hudson and Staten Island stay blank: this shape hugs their shores
  const ELSEWHERE = { type: 'Polygon', coordinates: [[[-73.893, 41.4], [-73.894, 41.02], [-73.912, 40.95], [-73.933, 40.9], [-73.953, 40.865], [-73.959, 40.853], [-73.975, 40.82], [-73.991, 40.8], [-74.007, 40.782], [-74.0155, 40.769], [-74.0215, 40.757], [-74.0225, 40.745], [-74.0265, 40.735], [-74.0305, 40.725], [-74.0325, 40.712], [-74.0355, 40.702], [-74.041, 40.686],
    [-74.056, 40.672], [-74.063, 40.655], [-74.069, 40.645], [-74.07, 40.627], [-74.057, 40.612], [-74.052, 40.603], [-74.062, 40.585], [-74.1, 40.52], [-74.0, 40.48], [-73.95, 40.3], [-75.5, 40.3], [-75.5, 41.4], [-73.893, 41.4]]] };
  const HERE = ['!', ['within', ELSEWHERE]];
  const zoomed = (...stops) => ['interpolate', ['exponential', 1.5], ['zoom'], ...stops];
  const osm = layer => ({ source: 'osm', 'source-layer': layer });
  const cls = (...c) => ['in', ['get', 'class'], ['literal', c]], onBridge = ['==', ['get', 'brunnel'], 'bridge'], open_ = ['!=', ['get', 'brunnel'], 'tunnel'];
  const road = (id, filter, color, width, minzoom = 0, cap = 'round') => ({ id, type: 'line', ...osm('transportation'), minzoom, filter: ['all', ...filter, HERE], layout: { 'line-cap': cap, 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width } });
  const BIG = cls('motorway', 'trunk', 'primary'), MIDDLE = cls('secondary', 'tertiary'), DECK = cls('motorway', 'trunk', 'primary', 'secondary');
  const style = () => ({ version: 8, transition: { duration: 0, delay: 0 }, // no glyph server: MapLibre then letters the streets in the page's own typeface
    sources: { osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, far: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', maxzoom: 9 }, lines: { type: 'geojson', data: LINES }, elsewhere: { type: 'geojson', data: ELSEWHERE }, kept: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': '#ffffff' } },
      // one coarse tile that holds the whole city and is always there, shown only in flight, so the ground is never blank while the fine ones load
      { id: 'far-park', type: 'fill', source: 'far', 'source-layer': 'park', paint: { 'fill-color': REST.park, 'fill-opacity': 0 } },
      { id: 'far-water', type: 'fill', source: 'far', 'source-layer': 'water', paint: { 'fill-color': REST.water, 'fill-opacity': 0 } },
      { id: 'far-road', type: 'line', source: 'far', 'source-layer': 'transportation', filter: ['all', BIG, open_, HERE], paint: { 'line-color': '#d3dbe0', 'line-width': 1.2, 'line-opacity': 0 } },
      { id: 'yard', type: 'fill', ...osm('landuse'), filter: cls('cemetery'), paint: { 'fill-color': REST.park } },
      { id: 'green', type: 'fill', ...osm('landcover'), filter: cls('grass', 'wood'), paint: { 'fill-color': REST.park } },
      { id: 'park', type: 'fill', ...osm('park'), paint: { 'fill-color': REST.park } },
      { id: 'house', type: 'fill', ...osm('building'), minzoom: 14.5, paint: { 'fill-color': '#f1f3f5', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14.5, 0, 15.3, 1] } },
      { id: 'elsewhere', type: 'fill', source: 'elsewhere', paint: { 'fill-color': '#ffffff' } },
      { id: 'water', type: 'fill', ...osm('water'), paint: { 'fill-color': REST.water } },
      // the road tunnels, seen through the water as a broken line
      { id: 'tunnel', type: 'line', ...osm('transportation'), minzoom: 10, filter: ['all', cls('motorway', 'trunk'), ['==', ['get', 'brunnel'], 'tunnel'], HERE], paint: { 'line-color': '#a9b8c2', 'line-width': zoomed(10, .8, 13, 1.6, 16, 4), 'line-dasharray': [3, 2.2] } },
      road('path', [cls('path')], '#ffffff', zoomed(13.5, .6, 17, 2), 13.5),
      road('lane', [cls('minor', 'service'), open_], '#e6ebee', zoomed(12.5, .4, 14, 1.1, 16, 4, 18, 12), 12.5),
      road('mid', [MIDDLE, open_], '#dfe5e9', zoomed(10.5, .4, 13, 1.3, 16, 6, 18, 17), 10.5),
      road('main', [BIG, open_], '#d3dbe0', zoomed(8, .4, 11, 1, 13, 2, 16, 7.5, 18, 20)),
      // the subway, where the tiles have it (close in): thin and quiet, inside the streets it runs under. Yards and crossovers left out
      { id: 'subway', type: 'line', ...osm('transportation'), minzoom: 14, filter: ['all', ['==', ['get', 'subclass'], 'subway'], ['!', ['has', 'service']]], layout: { 'line-join': 'round' }, paint: { 'line-color': '#a9b6be', 'line-width': zoomed(14, .7, 16, .9, 18, 1.4), 'line-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 14.5, 1] } },
      // the bridges: a white edge lifts each one off the water, and its deck is a shade darker than a street
      road('deck-edge', [DECK, onBridge], '#ffffff', zoomed(10, 2.2, 13, 5.5, 16, 14, 18, 30), 10, 'butt'),
      road('deck', [DECK, onBridge], ['interpolate', ['linear'], ['zoom'], 11, '#c3ced5', 13, '#aebbc4'], zoomed(9, .7, 11, 1.4, 13, 2.8, 16, 8, 18, 20), 9, 'butt')
    ] });
  // the rivers and the big crossings, as lines to letter along, each by the name people here use. The crossings lie where the map's own roads cross the water
  // A crossing's line runs on past both shores, so its name has room from further out
  const along = (kind, name, ...line) => ({ type: 'Feature', properties: { kind, name }, geometry: { type: 'LineString', coordinates: kind === 'crossing' ? line.map(([x, y], i) => { const [u, v] = line[1 - i]; return [x + (x - u) * .3, y + (y - v) * .3]; }) : line } });
  const LINES = { type: 'FeatureCollection', features: [
    along('river', 'Hudson River', [-74.0195, 40.727], [-74.0135, 40.747], [-74.0045, 40.765], [-73.9885, 40.787], [-73.972, 40.812], [-73.957, 40.838]), along('river', 'East River', [-73.9715, 40.7135], [-73.968, 40.724], [-73.9665, 40.738], [-73.9635, 40.7475]), along('river', 'East River', [-73.9955, 40.7055], [-73.984, 40.7065], [-73.9735, 40.7085]),
    along('crossing', 'Brooklyn Bridge', [-74.0007, 40.7091], [-73.9921, 40.7022]), along('crossing', 'Manhattan Bridge', [-73.9934, 40.7125], [-73.987, 40.701]), along('crossing', 'Williamsburg Bridge', [-73.9775, 40.7151], [-73.966, 40.7116]), along('crossing', 'Queensboro Bridge', [-73.9605, 40.7596], [-73.945, 40.7529]), along('crossing', 'Triborough Bridge', [-73.9302, 40.785], [-73.9238, 40.7758]),
    along('crossing', 'Battery Tunnel', [-74.0158, 40.7027], [-74.0117, 40.6912]), along('crossing', 'Holland Tunnel', [-74.0265, 40.7283], [-74.013, 40.7262]), along('crossing', 'Lincoln Tunnel', [-74.0204, 40.7675], [-74.0072, 40.7618]), along('crossing', 'Midtown Tunnel', [-73.9685, 40.7478], [-73.9597, 40.7422])] };
  /* Street names as this city writes them: "West 10th Street" is W 10 St, "7th Avenue South" is 7 Av S. North, south, east and west are only shortened before a number */
  const brief = (() => {
    const v = n => ['var', n], cat = (...a) => ['concat', ...a], digit = x => ['in', x, ['literal', [...'123456789']]], ends = [[' Avenue South', ' Av S'], [' Square North', ' Sq N'], [' Square South', ' Sq S'], [' Square East', ' Sq E'], [' Square West', ' Sq W'], [' Street', ' St'], [' Avenue', ' Av'], [' Place', ' Pl'], [' Boulevard', ' Blvd'], [' Road', ' Rd'], [' Drive', ' Dr'], [' Parkway', ' Pkwy'], [' Square', ' Sq'], [' Lane', ' Ln'], [' Court', ' Ct'], [' Terrace', ' Ter'], [' Expressway', ' Expwy']];
    const side = [['West ', 'W '], ['East ', 'E '], ['North ', 'N '], ['South ', 'S ']];
    const tail = ['case', ['==', ['slice', v('r'), 0, 7], 'Avenue '], cat('Av ', ['slice', v('r'), 7]), ...ends.flatMap(([a, b]) => [['==', ['slice', v('r'), -a.length], a], cat(['slice', v('r'), 0, -a.length], b)]), v('r')]; // Avenue B is Av B
    const number = ['case', ['all', digit(['slice', v('s'), 0, 1]), ['>', ['index-of', ' ', v('s')], 2]], cat(['slice', v('s'), 0, ['-', ['index-of', ' ', v('s')], 2]], ['slice', v('s'), ['index-of', ' ', v('s')]]), v('s')]; // 10th is 10
    const sided = ['case', ...side.flatMap(([a]) => [['all', ['==', ['slice', v('n'), 0, a.length], a], digit(['slice', v('n'), a.length, a.length + 1])], ['slice', v('n'), a.length]]), v('n')], letter = ['case', ...side.flatMap(([a, b]) => [['all', ['==', ['slice', v('n'), 0, a.length], a], digit(['slice', v('n'), a.length, a.length + 1])], b]), ''];
    return ['let', 'n', ['coalesce', ['get', 'name'], ''], ['match', v('n'), 'Avenue of the Americas', '6 Av', ['let', 's', sided, ['let', 'r', number, cat(letter, tail)]]]];
  })();
  const lettering = (id, from, size, color, more = {}, halo = 1.8) => ({ id, type: 'symbol', ...from, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'], 'text-font': ['Overpass'], 'text-size': size, ...more }, paint: { 'text-color': color, 'text-halo-color': '#ffffff', 'text-halo-width': halo } });
  let farOn = false;
  function farGround() { const on = !!flight && g.z < 15.3; if (on === farOn) return; farOn = on; for (const [l, k] of [['far-park', 'fill'], ['far-water', 'fill'], ['far-road', 'line']]) map.setPaintProperty(l, k + '-opacity', on ? 1 : 0); }
  // our names and discs are not MapLibre's, so clear pictures of the same size keep its street names from running under them
  function keepClear(boxes) {
    const q = v => Math.max(8, Math.ceil(v / 8) * 8);
    map.getSource('kept').setData({ type: 'FeatureCollection', features: boxes.map(b => { const p = map.unproject([(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]); return { type: 'Feature', properties: { i: `clear-${q(b[2] - b[0])}-${q(b[3] - b[1])}` }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } }; }) });
  }
  function letterGround() { // after the typeface has loaded
    map.on('styleimagemissing', e => { const [t, w, h] = e.id.split('-'); if (t === 'clear' && !map.hasImage(e.id)) map.addImage(e.id, { width: +w, height: +h, data: new Uint8Array(w * h * 4) }); });
    // the way down to the train: a small black square with three steps
    const c = document.createElement('canvas'), x = ctxOf(c); c.width = c.height = 30; x.fillStyle = '#fff'; x.fillRect(0, 0, 30, 30); x.fillStyle = INK; x.fillRect(2, 2, 26, 26); x.strokeStyle = '#fff'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(6, 9); x.lineTo(12, 9); x.lineTo(12, 15); x.lineTo(18, 15); x.lineTo(18, 21); x.lineTo(24, 21); x.stroke();
    map.addImage('steps', x.getImageData(0, 0, 30, 30), { pixelRatio: 2 });
    map.addLayer({ id: 'entrance', type: 'symbol', ...osm('poi'), minzoom: 15.6, filter: ['==', ['get', 'subclass'], 'subway_entrance'], layout: { 'icon-image': 'steps', 'icon-padding': 1, 'icon-size': ['interpolate', ['linear'], ['zoom'], 15.6, .8, 17, 1.1] } });
    const street = (...c) => ({ ...osm('transportation_name'), filter: ['all', cls(...c), HERE] }), as = { 'text-field': brief, 'text-padding': 14, 'text-max-angle': 30 };
    map.addLayer({ ...lettering('street', street('minor', 'tertiary'), ['interpolate', ['linear'], ['zoom'], 14.6, 12.5, 17, 15], SOFT, { ...as, 'symbol-spacing': 380 }), minzoom: 14.6 });
    map.addLayer({ ...lettering('avenue', street('primary', 'secondary', 'trunk'), ['interpolate', ['linear'], ['zoom'], 13, 12.5, 17, 16], '#56626a', { ...as, 'text-padding': 3, 'symbol-spacing': ['interpolate', ['linear'], ['zoom'], 13, 190, 14.2, 150, 15.6, 200, 17, 420] }), minzoom: 12.8 });
    const of = kind => ({ source: 'lines', filter: ['==', ['get', 'kind'], kind] });
    map.addLayer({ ...lettering('river', of('river'), ['interpolate', ['linear'], ['zoom'], 11, 14, 14, 20], '#7f95a3', { 'symbol-spacing': 900 }, 0), minzoom: 11, maxzoom: 15.5 });
    map.addLayer({ ...lettering('crossing', of('crossing'), ['interpolate', ['linear'], ['zoom'], 12, 12.5, 15, 15], '#5d6d78', { 'symbol-placement': 'line-center', 'text-offset': [0, 1], 'text-max-angle': 60 }, 1.4), minzoom: 12 });
    map.addLayer({ id: 'kept', type: 'symbol', source: 'kept', layout: { 'icon-image': ['get', 'i'], 'icon-allow-overlap': true, 'icon-padding': 2 } }); // last, so it is placed first
    // every letter is drawn once now, unseen, so none has to be drawn in the middle of the first flight
    map.addSource('abc', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: map.getCenter().toArray() } } }); map.addLayer({ id: 'abc', type: 'symbol', source: 'abc', layout: { 'text-field': 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789.\'-/&', 'text-font': ['Overpass'], 'text-allow-overlap': true, 'text-ignore-placement': true, 'text-size': 13 }, paint: { 'text-opacity': 0 } });
  }

  /* ================================================================ 4. places: every cafe, word and station as something with a position */
  const merc = p => ({ x: (p.lon + 180) / 360, y: (1 - Math.asinh(Math.tan(p.lat * Math.PI / 180)) / Math.PI) / 2 });
  const unmerc = m => ({ lng: m.x * 360 - 180, lat: Math.atan(Math.sinh(Math.PI * (1 - 2 * m.y))) * 180 / Math.PI });
  const O = merc({ lon: -73.97, lat: 40.73 }); // all positions are kept relative to this one
  const spot = p => { const m = merc(p); return { x: m.x - O.x, y: m.y - O.y }; };
  const g = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, z: 11, W: 0, H: 0 }; // ground to screen, measured once a frame
  function measure() { const D = .001, p = (x, y) => map.project(unmerc({ x: O.x + x, y: O.y + y })), o = p(0, 0), x = p(D, 0), y = p(0, D);
    g.a = (x.x - o.x) / D; g.b = (x.y - o.y) / D; g.c = (y.x - o.x) / D; g.d = (y.y - o.y) / D; g.e = o.x; g.f = o.y; g.z = map.getZoom(); }
  const onScreen = p => ({ x: g.a * p.x + g.c * p.y + g.e, y: g.b * p.x + g.d * p.y + g.f });
  const pointAt = (x, y) => { const p = map.unproject([x, y]); return { lat: p.lat, lon: p.lng }; };

  const bodies = new Map(); // cafe id -> body. Picks from the start, city cafes when they are first needed
  function body(id) {
    let b = bodies.get(id); if (b) return b; const c = Core.byId[id]; if (!c) return null; const t = typeOf(c), kind = kindOf(c) || 'cafe';
    b = { id, c, t, ...spot(c), kind, on: t ? t.on : '#ffffff', hex: t ? t.color : QUIET, color: rgb(t ? t.color : QUIET), rank: c.city ? 0 : Core.rank(c), // the symbol says the kind of place, the colour its type, and a place with neither is grey
      seen: new Spring(0, T.arrive, .35), lit: new Spring(1, T.move, 0), big: new Spring(0, T.arrive, .32, T.move), size: new Spring(16, T.arrive, .3), name: new Spring(0, T.arrive, .12, T.change), flag: new Spring(0, T.arrive, .5), squash: new Spring(0, T.quick * 2, .25), ox: new Spring(0, T.arrive, .1), oy: new Spring(0, T.arrive, .1),
      side: 'r', plate: false, up: 0, layer: 0, sx: -999, sy: 0, sr: 0, off: { x: 0, y: 0 }, to: { x: 0, y: 0 } };
    drawKind(b); bodies.set(id, b); return b;
  }
  // words on the ground. hoods and boroughs can be pressed; parks and stations cannot
  const BOROS = { Manhattan: [[-73.9665, 40.7665], [-73.977, 40.7535], [-73.947, 40.807]], Brooklyn: [[-73.948, 40.6605], [-73.957, 40.645], [-73.925, 40.665]], Queens: [[-73.862, 40.739], [-73.88, 40.725], [-73.82, 40.72]], Bronx: [[-73.893, 40.838], [-73.868, 40.848], [-73.87, 40.862]] }, SAID = { Bronx: 'The Bronx' };
  const PARKS = { 'Central Park': [-73.9665, 40.7815], 'Prospect Park': [-73.969, 40.6602] };
  const words = [];
  function gatherWords() {
    const word = (name, kind, at, n = 0, lines = '') => words.push({ name, said: SAID[name] || name, lines, kind, at: at.map(([lon, lat]) => spot({ lon, lat })), n, pick: kind === 'stop' ? -1 : 0, a: new Spring(0, T.move, 0, T.change), n: new Spring(0, T.move, 0, T.change), hot: new Spring(0, T.change, 0), box: null });
    for (const [n, at] of Object.entries(BOROS)) word(n, 'boro', at, 1e6);
    const hoods = {}; for (const c of CAFES) if (c.hood) (hoods[c.hood] ||= []).push(c);
    const middle = (a, k) => { const v = a.map(c => c[k]).sort((x, y) => x - y); return (v[v.length - 1 >> 1] + v[v.length >> 1]) / 2; };
    for (const [n, a] of Object.entries(hoods)) if (!BOROS[n]) word(n, 'hood', [[middle(a, 'lon'), middle(a, 'lat')]], a.length);
    for (const [n, at] of Object.entries(PARKS)) word(n, 'park', [at], 1e3);
    for (const [lon, lat, n, lines] of [...STATIONS].sort((a, b) => (b[3] || '').length - (a[3] || '').length)) word(n, 'stop', [[lon, lat]], 0, lines || ''); // the big ones first
  }

  /* ---- what is shown now. lit: the quiz's cafes that still fit, or null */
  const S = { results: new Set(), top: [], saved: new Set(), type: null, others: false, found: new Set(), lit: null, open: null, near: new Set(), star: null, peek: null, hot: null, before: null, beyond: new Set(), shown: false, discs: 14.3, lift: 0 };
  const hero = () => S.open || S.star || S.peek;
  // the zoom from which every cafe chosen now has room for a disc, but for the few closest neighbours, which step apart
  function findRoom() {
    const all = [...(S.lit || S.results)].map(id => bodies.get(id)).filter(b => b && !b.c.city), near = all.map(b => { let d = 1; for (const o of all) if (o !== b) d = Math.min(d, Math.hypot(o.x - b.x, o.y - b.y)); return d; }).sort((a, b) => a - b);
    S.discs = all.length <= 12 ? 9 : clamp(Math.log2(27 / (512 * Math.max(1e-9, near[Math.floor(near.length * .22)]))), 12.6, 14.8);
  }

  /* ================================================================ 5. the camera */
  const cover = { top: 0, right: 0, bottom: 0, left: 0 }, stood = { left: 0, right: 0 }; // what the page lays over the map, and what it was when the camera last chose its place
  const room = () => { const m = g.W < 600 ? { x: 34, t: 54, b: 40 } : { x: 74, t: 60, b: 72 }; return { l: cover.left + m.x, r: g.W - cover.right - m.x, t: cover.top + m.t, b: g.H - cover.bottom - m.b }; };
  const camera = () => { const c = map.getCenter(); return { center: [c.lng, c.lat], zoom: map.getZoom(), bearing: map.getBearing() }; };
  // a camera to come back to, and the same view again when the panel has another width by then
  const stand = () => ({ cam: camera(), left: stood.left, right: stood.right });
  const back = ({ cam, left, right }) => slid(cam, (cover.left - cover.right - left + right) / 2);
  const slid = (cam, dx) => { if (!dx) return cam; const px = 512 * 2 ** cam.zoom, r = cam.bearing * Math.PI / 180, m = merc({ lon: cam.center[0], lat: cam.center[1] }), c = unmerc({ x: m.x - Math.cos(r) * dx / px, y: m.y - Math.sin(r) * dx / px }); return { ...cam, center: [c.lng, c.lat] }; };
  let flight = null, ahead = null, goal = null, launching = false, trips = 0;
  // ground to screen as it will be when the camera has arrived
  const seenFrom = cam => { const [lon, lat] = cam.center || camera().center, c = spot({ lon, lat }), z = cam.zoom ?? map.getZoom(), px = 512 * 2 ** z, r = (cam.bearing ?? map.getBearing()) * Math.PI / 180, a = Math.cos(r) * px, b = -Math.sin(r) * px; return { a, b, c: -b, d: a, e: g.W / 2 - a * c.x + b * c.y, f: g.H / 2 - b * c.x - a * c.y, z }; };
  const during = (view, f) => { const now = { ...g }; Object.assign(g, view); try { return f(); } finally { Object.assign(g, now); } };
  // While the camera flies to or from one cafe, that cafe crosses the screen in a straight line and never leaves it: at every zoom on the way
  // the middle of the map is worked out from where the cafe should stand
  let hold = null;
  // a hand can throw the map no further than the cafes reach
  function steer({ center, zoom, bearing }) {
    const px = 512 * 2 ** zoom, r = bearing * Math.PI / 180, co = Math.cos(r), si = Math.sin(r);
    if (!hold) { // the middle of what you can see, not of the whole map, is what stays in the city
      if (flight || launching) return {}; const u = (cover.left - cover.right) / 2, v = (cover.top - cover.bottom) / 2, ax = (co * u - si * v) / px, ay = (si * u + co * v) / px, m = merc({ lon: center.lng, lat: center.lat }), seen = unmerc({ x: m.x + ax, y: m.y + ay }), lng = clamp(seen.lng, -74.03, -73.72), lat = clamp(seen.lat, 40.57, 40.9);
      if (lng === seen.lng && lat === seen.lat) return {}; const q = merc({ lon: lng, lat }), c = unmerc({ x: q.x - ax, y: q.y - ay }); return { center: new maplibregl.LngLat(c.lng, c.lat) };
    }
    const { b, from, to, k } = hold, dx = lerp(from.x, to.x, k) - g.W / 2, dy = lerp(from.y, to.y, k) - g.H / 2;
    const c = unmerc({ x: O.x + b.x - (co * dx - si * dy) / px, y: O.y + b.y - (si * dx + co * dy) / px }); return { center: new maplibregl.LngLat(c.lng, c.lat) };
  }
  // a trip begins and ends softly; one that takes over from another starts quickly, so there is never a stop in between. `to` is a camera, or a
  // function that gives one, so a trip under way can be aimed again when the panel changes its width
  function travel(to, ms = T.scene, about = null, how = null) {
    trips++; const cam = typeof to === 'function' ? to() : to; if (!cam) return Promise.resolve(); stood.left = cover.left; stood.right = cover.right;
    flight?.(); if (!g.W) S.refit = true; if (still() || !g.W) { launching = true; map.jumpTo(cam); launching = false; measure(); lay(); return Promise.resolve(); }
    const rolling = map.isMoving(), view = seenFrom(cam), ease = how || (rolling ? settle : glide), t0 = performance.now(); fetchAhead(view); planSides(view);
    const way = about && { b: about, from: onScreen(about), to: during(view, () => onScreen(about)), k: 0 };
    return new Promise(ok => { const done = () => { if (launching) return; if (flight === done) { flight = null; hold = null; goal = null; } map.off('moveend', done); ok(); };
      launching = true; map.stop(); hold = way; map.easeTo({ ...cam, duration: ms, easing: t => { const k = ease(t); if (way) way.k = k; return k; }, essential: true }); launching = false; ahead = view; flight = done; goal = { to, about, end: t0 + ms }; map.on('moveend', done); lay(); });
  }
  const jump = cam => { flight?.(); trips++; stood.left = cover.left; stood.right = cover.right; launching = true; map.jumpTo(cam); launching = false; measure(); };
  // asks for the ground at the far end at take-off, so it is there on landing
  const asked = new Set();
  function fetchAhead(view) {
    const url = map.getSource('osm')?.tiles?.[0]; if (!url) return; const z = Math.min(14, Math.floor(view.z)), n = 2 ** z, D = view.a * view.d - view.b * view.c, at = (x, y) => [((x - view.e) * view.d - (y - view.f) * view.c) / D + O.x, ((y - view.f) * view.a - (x - view.e) * view.b) / D + O.y];
    const q = [at(0, 0), at(g.W, 0), at(0, g.H), at(g.W, g.H)], lo = i => Math.floor(Math.min(...q.map(p => p[i])) * n), hi = i => Math.floor(Math.max(...q.map(p => p[i])) * n); if ((hi(0) - lo(0) + 1) * (hi(1) - lo(1) + 1) > 16) return;
    for (let x = lo(0); x <= hi(0); x++) for (let y = lo(1); y <= hi(1); y++) { const u = url.replace('{z}', z).replace('{x}', x).replace('{y}', y); if (!asked.has(u)) { asked.add(u); fetch(u).catch(() => asked.delete(u)); } }
  }
  // the camera that holds these points in the free part of the map. bearing is the way the map stands, so turned maps are filled as well as level ones
  function holding(points, { maxZoom = 15, bearing = map.getBearing(), grow = {} } = {}) {
    const r = bearing * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), q = points.map(p => ({ x: p.x * co + p.y * si, y: -p.x * si + p.y * co }));
    const x0 = Math.min(...q.map(p => p.x)), x1 = Math.max(...q.map(p => p.x)), y0 = Math.min(...q.map(p => p.y)), y1 = Math.max(...q.map(p => p.y)), R = room();
    const free = { l: R.l + (grow.l || 0), r: R.r - (grow.r || 0), t: R.t + (grow.t || 0), b: R.b - (grow.b || 0) }, w = Math.max(60, free.r - free.l), h = Math.max(60, free.b - free.t);
    const zoom = clamp(Math.log2(Math.min(w / Math.max(1e-9, x1 - x0), h / Math.max(1e-9, y1 - y0)) / 512), 9, maxZoom), px = 512 * 2 ** zoom;
    const cx = (x0 + x1) / 2 + (g.W / 2 - (free.l + free.r) / 2) / px, cy = (y0 + y1) / 2 + (g.H / 2 - (free.t + free.b) / 2) / px;
    const c = unmerc({ x: O.x + cx * co - cy * si, y: O.y + cx * si + cy * co }); return { center: [c.lng, c.lat], zoom, bearing };
  }
  // where the answers are, without letting two far-off ones zoom the whole city out
  function frameResults() {
    const all = [...S.results].map(id => body(id)).filter(Boolean), top = S.top.slice(0, 3).map(body).filter(Boolean); let pts;
    if (me.at) pts = [me.at, ...top, ...all.slice(0, 7)];
    else if (all.length > 8) { const cut = (k, p) => { const v = all.map(b => b[k]).sort((a, b) => a - b); return v[Math.round((v.length - 1) * p)]; }, q = all.length > 100 ? .07 : .12, x0 = cut('x', q), x1 = cut('x', 1 - q), y0 = cut('y', q), y1 = cut('y', 1 - q); pts = all.filter(b => b.x >= x0 && b.x <= x1 && b.y >= y0 && b.y <= y1); }
    else pts = all.length ? all : [...S.found].slice(0, 20).map(body).filter(Boolean);
    if (!pts.length) return null; let cam = holding(pts, { maxZoom: 14.6 }); S.beyond.clear();
    if (!me.at) for (const b of top) { const wider = holding([...pts, b], { maxZoom: 14.6 }); if (cam.zoom - wider.zoom <= 2.2) { pts = [...pts, b]; cam = wider; } } // one answer far from all the rest does not zoom the city out
    return cam;
  }

  /* ================================================================ 6. layout: who is a dot, who is a disc, where each name fits */
  const ctxOf = c => c.getContext('2d'), scratch = ctxOf(document.createElement('canvas'));
  const letters = new Map(); // drawn lettering, kept as small pictures
  const wrapAt = (text, max) => { if (text.length <= max || !text.includes(' ')) return [text]; const w = text.split(' '), lines = Math.min(3, Math.ceil(text.length / max)); let best = null;
    const cut = (i, k, acc) => { if (k === 1) { const l = [...acc, w.slice(i).join(' ')], m = Math.max(...l.map(s => s.length)); if (!best || m < best.m) best = { l, m }; return; } for (let j = i + 1; j <= w.length - k + 1; j++) cut(j, k - 1, [...acc, w.slice(i, j).join(' ')]); };
    cut(0, Math.min(lines, w.length), []); return best.l; };
  let dpr = 2;
  // style: size, weight, color, halo, align, line
  function lettered(text, { size = 14, weight = 700, color = INK, halo = 0, max = 99, align = 'left' }) {
    const key = [text, size, weight, color, halo, max, align, dpr].join('|'); let s = letters.get(key); if (s) return s;
    const lines = wrapAt(text, max), font = `${weight} ${size}px ${FONT}`, step = Math.round(size * 1.18), m = halo + 1; scratch.font = font;
    const w = Math.ceil(Math.max(...lines.map(l => scratch.measureText(l).width))), cap = scratch.measureText('H').actualBoundingBoxAscent, h = Math.round(cap + step * (lines.length - 1)); // from the top of the capitals to the last baseline
    const c = document.createElement('canvas'), low = size * .3; c.width = Math.ceil((w + 2 * m) * dpr); c.height = Math.ceil((h + 2 * m + low + 3) * dpr); const x = ctxOf(c); x.scale(dpr, dpr); x.font = font; x.lineJoin = 'round'; x.textAlign = align;
    const at = align === 'center' ? m + w / 2 : align === 'right' ? m + w : m;
    for (const pass of [0, 1]) lines.forEach((l, i) => { const y = m + 3 + cap + i * step; if (!pass && halo) { x.strokeStyle = 'rgba(255,255,255,.94)'; x.lineWidth = halo * 2; x.strokeText(l, at, y); } if (pass) { x.fillStyle = color; x.fillText(l, at, y); } });
    s = { c, w, h, m, top: m + 3 }; letters.set(key, s); return s;
  }
  // puts lettering so that its capitals start at x, y
  const write = (s, x, y, alpha = 1) => { if (alpha <= .01) return; ctx.globalAlpha = Math.min(1, alpha); ctx.drawImage(s.c, snap(x - s.m), snap(y - s.top), s.c.width / dpr, s.c.height / dpr); ctx.globalAlpha = 1; };
  let resting = true; const snap = v => resting ? Math.round(v * dpr) / dpr : v; // sharp at rest, true to the ground in motion

  const PLATE = { size: 14, weight: 700, max: 24 }, NAME = { size: 14, weight: 700, max: 17, halo: 2.5 };
  const nameOf = (b, side) => b.plate ? lettered(b.c.name, { ...PLATE, size: b.id === hero() ? 16 : 14, max: g.W < 600 ? 20 : 26, color: b.on }) : lettered(b.c.name, { ...NAME, align: side === 'l' ? 'right' : side === 'r' ? 'left' : 'center' });
  const PADX = 9, PADY = 7;
  // the box a name takes beside its disc. A plate starts under the disc, a plain name stands clear of it
  function nameBox(b, side, x, y, r) {
    const s = nameOf(b, side), px = b.plate ? PADX : 0, py = b.plate ? PADY : 0, gap = b.plate ? 1 : 5, w = s.w + 2 * px, h = s.h + 2 * py;
    if (side === 'r') return [x + r + gap, y - h / 2, x + r + gap + w, y + h / 2]; if (side === 'l') return [x - r - gap - w, y - h / 2, x - r - gap, y + h / 2];
    const lo = cover.left + 6 + w / 2, hi = g.W - cover.right - 6 - w / 2, slip = Math.max(0, w / 2 - r * .6), mid = b.plate && lo < hi ? x + clamp(clamp(x, lo, hi) - x, -slip, slip) : x; // near the edge of the map a plate slides along to stay whole
    return side === 'b' ? [mid - w / 2, y + r + gap + 2, mid + w / 2, y + r + gap + 2 + h] : [mid - w / 2, y - r - gap - 2 - h, mid + w / 2, y - r - gap - 2];
  }
  const cross = (a, b, m = 0) => a[0] < b[2] + m && a[2] > b[0] - m && a[1] < b[3] + m && a[3] > b[1] - m;
  const dotSize = z => z < 12 ? lerp(3.1, 4.2, ramp(z, 10, 12)) : lerp(4.2, 7, ramp(z, 12, 16));
  const discSize = z => lerp(12.5, 17, ramp(z, 13.2, 16.5)), CLOSE = 16.2; // CLOSE: from here on every cafe in the city shows its symbol and name
  const SIDES = ['r', 'l', 'b', 't'];
  let laidAt = 0;
  const isLit = b => S.open ? b.id === S.open || S.near.has(b.id) : S.lit ? S.lit.has(b.id) : S.results.has(b.id) || S.found.has(b.id);
  // Everything is laid out for where the camera is going, once, when it leaves, and again when it has arrived: so nothing changes its mind on the way.
  // What may lie on what is decided here and nowhere else, in this order: the chosen cafe and its station, the best ones, the other cafes, stations,
  // neighbourhoods, streets. What finds no room disappears whole.
  const lay = () => { if (ready && g.W) ahead ? during(ahead, layOut) : layOut(); };
  const inView = (p, m = 0) => p.x > cover.left - m && p.y > cover.top - m && p.x < g.W - cover.right + m && p.y < g.H - cover.bottom + m;
  const around = (x, y, r) => [x - r, y - r, x + r, y + r];
  function layOut() {
    laidAt = performance.now(); const z = g.z, main = hero(), seen = [], flying = !!ahead, show_ = !!(S.path || S.lit), top = show_ || (main && main !== S.peek) ? [] : S.top; // the pigeon and the quiz get a clear stage
    if (z > CLOSE && !show_ && !flying) for (const c of crowd) if (!bodies.has(c.id) && inView(onScreen(c))) body(c.id);
    // 1. who is here, and who matters
    for (const b of bodies.values()) {
      const p = onScreen(b), t = top.indexOf(b.id), city = b.c.city; b.sx = p.x; b.sy = p.y; b.picked = isLit(b); b.to = { x: 0, y: 0 };
      const here = !city || b.picked || (z > CLOSE && !show_) || b.id === main || b.id === S.hot || S.saved.has(b.id) || !!S.path?.has(b.id);
      b.role = b.id === main ? 'hero' : b.id === S.hot ? 'hot' : b.lifted ? 'hop' : t >= 0 ? 'top' : S.open && S.near.has(b.id) ? 'near' : 'rest'; b.must = b.role === 'hero' || b.role === 'hot';
      b.layer = { rest: 0, near: 2, top: 3 - t * .05, hop: 4, hot: 5, hero: 6 }[b.role] + (b.role === 'rest' && b.picked && !city ? 1 : 0); b.lit.go(b.role !== 'rest' || b.picked ? 1 : 0, b.role === 'rest' ? b.wait || 0 : 0);
      if (here && inView(p, 80)) seen.push(b); else { b.seen.go(here ? 1 : 0, b.wait || 0); if (!b.must) { b.want = 0; b.big.go(0); b.name.go(0); } }
    }
    seen.sort((a, b) => b.layer - a.layer || b.rank - a.rank);
    // 2. dots or discs. All picks change together, at the zoom where the ones chosen now have room, so the two never stand mixed. City cafes stay small dots until you are close
    const small = discSize(z), dot = dotSize(z), discs = [];
    for (const b of seen) {
      const rest = S.path || S.star ? 0 : b.c.city ? (S.open ? 0 : b.picked ? (z > 15.4 ? small * .78 : 0) : z > CLOSE ? small * .68 : 0) : b.picked && z > S.discs ? small : 0;
      b.want = { hero: 25, hot: b.c.city ? 14 : small + 1.5, hop: 19, top: small, near: 15 }[b.role] || rest; if (b.want) { discs.push(b); b.size.go(b.want); } b.big.go(b.want ? 1 : 0, b.wait || 0);
      if (b.id === S.open && S.lift) { const q = door.at ? onScreen(door.at) : { x: b.sx, y: b.sy }; b.to = { x: Math.round(q.x - b.sx), y: Math.round(q.y - b.sy - S.lift) }; } // the chosen one stands above its door, so the building shows
    }
    spread(discs);
    const ours = avoid();
    // 3. the chosen ones: disc, name, walk, corner. They always get their place, on the side that hides least
    const hard = [...ours], plates = [], musts = discs.filter(b => b.must); pointer.update(); for (const q of pointer.all.values()) if (q.box) hard.push(q.box);
    if (me.at) { const p = onScreen(me.at), w = me.label ? lettered(me.label, YOU).w + 18 : 16, left = p.x + w > g.W - cover.right - 4 && p.x - w > cover.left; if (left !== me.left) { me.left = left; me.said.set(0).go(1); } hard.push(left ? [p.x - w, p.y - 40, p.x + 16, p.y + 4] : [p.x - 16, p.y - 40, p.x + w, p.y + 4]); } // its words stand on the side with room
    for (const b of musts) hard.push(Object.assign(around(b.sx + b.to.x, b.sy + b.to.y, b.want), { id: b.id }));
    if (walk.on) { const s = walk.steps(); hard.push(...s); plates.push(s[0]); if (walk.side) { const q = walk.plateBox(); hard.push(q); plates.push(q); } }
    const dots = seen.filter(b => !b.must && (b.picked || b.want)).map(b => Object.assign(around(b.sx + b.to.x, b.sy + b.to.y, b.want || dot + 1.5), { id: b.id }));
    for (const b of musts) {
      b.seen.go(1); const was = b.plate; b.plate = true; const side = inView({ x: b.sx, y: b.sy }, 10) ? b.plan || bestSide(b, true, hard, dots).side : null; if (!side) { b.name.go(0); continue; }
      const q = nameBox(b, side, b.sx + b.to.x, b.sy + b.to.y, b.want); hard.push(Object.assign(q, { id: b.id })); plates.push(q); if (!was && b.name.v > .1) { b.name.v = Math.min(b.name.v, .55); springs.add(b.name); } sideOf(b, side);
    }
    if (door.on && !flying) { if (S.lift && door.at) { const q = onScreen(door.at); hard.push(around(q.x, q.y - 4, 13)); } door.choose(hard); if (door.box) { hard.push(door.box); plates.push(door.box); } }
    // 4. the other cafes, whole or not at all, then the names that fit without touching anything
    const taken = hard, others = [], tops = seen.filter(b => b.role === 'top');
    for (const b of seen) if (!b.must) {
      const x = b.sx + b.to.x, y = b.sy + b.to.y, r = b.want || dot, q = around(x, y, r), hid = b.role !== 'hop' && (ours.some(o => x > o[0] - 9 && x < o[2] + 9 && y > o[1] - 9 && y < o[3] + 9) || plates.some(o => cross(q, o)) || [...musts, ...(b.role === 'top' ? [] : tops)].some(o => Math.hypot(o.sx + o.to.x - x, o.sy + o.to.y - y) < o.want + r - 1 && !(b.want && o.want)));
      b.seen.go(hid ? 0 : 1, b.wait || 0); if (hid) { b.name.go(0); continue; } others.push(b); if (b.want || b.picked) taken.push(Object.assign(q, { id: b.id }));
    }
    const named = z > 13.9 && !show_; for (const b of others) {
      let best = null; if (b.want && (named || b.role === 'near') && (!flying || b.name.aim)) { b.plate = b.name.v > .1 && b.plate; best = bestSide({ ...b, plate: false }, false, taken, []); if (best.cost > 20) best = null; }
      if (best) { b.plate = false; taken.push(Object.assign(best.box, { id: b.id })); sideOf(b, best.side); } else { b.next = null; b.name.go(0); }
    }
    // 5. words on the ground take what is left
    layWords(taken, others.filter(b => !b.want && !b.picked).map(b => around(b.sx, b.sy, dot)), z, flying, show_); if (!flying && !map.isMoving()) {
      const small = others.filter(b => !b.want).map(b => around(b.sx, b.sy, dot)); if (z > 14 && !S.lit) for (const c of crowd) { if (small.length > 260) break; const p = onScreen(c); if (inView(p, 20)) small.push(around(p.x, p.y, 3.5)); } // no street name runs under a dot either
      keepClear([...taken.filter(b => b[2] - b[0] > 12 && inView({ x: b[0], y: b[1] }, 200)), ...small]);
    }
    order = [...bodies.values()].filter(b => b.seen.aim || b.seen.v > .01).sort((a, b) => a.layer - b.layer || a.sy - b.sy); wake();
  }
  // a name that must change sides goes in first, then comes out again on the other
  const sideOf = (b, side) => { if (side !== b.side && b.name.v > .3) { b.next = side; b.name.go(0); } else { b.side = side; b.next = null; b.name.go(1, Math.max(0, (b.mute || 0) - laidAt)); } };
  // tries all four sides. What it would lie on, or how far it would stick out of the map, is what a side costs
  function bestSide(b, must, taken, dots) {
    let best = null;
    for (const [i, side] of SIDES.entries()) {
      const box = nameBox(b, side, b.sx + b.to.x, b.sy + b.to.y, b.want); let cost = i * .6 - (side === b.side && b.name.aim ? 2 : 0) + (side === 't' && b.perch ? 90 : 0) + (side === 'b' && b.id === S.open && S.lift ? 50 : 0); // not across its own stem
      cost += Math.max(0, cover.left + 4 - box[0], box[2] - g.W + cover.right + 4, cover.top + 4 - box[1], box[3] - g.H + cover.bottom + 4) * (must ? 1.5 : 6);
      for (const o of taken) if (o.id !== b.id && cross(box, o, must ? 0 : 4)) cost += 40; for (const o of dots) if (o.id !== b.id && cross(box, o)) cost += must ? 1.2 : 40;
      if (!best || cost < best.cost) best = { side, box, cost };
    }
    return best;
  }
  // before a trip: every plate gets its side for where the camera will end, and keeps it until you move the map yourself
  function planSides(view) { during(view, () => {
    const main = hero(), names = (main ? [main] : []).map(body).filter(Boolean), dots = []; for (const b of bodies.values()) { const p = onScreen(b); b.sx = p.x; b.sy = p.y; b.to = { x: 0, y: b.id === S.open && S.lift ? -S.lift : 0 }; if (isLit(b) && !names.includes(b)) dots.push(around(p.x, p.y, dotSize(g.z) + 1.5)); }
    for (const b of names) { b.role = 'hero'; b.want = 25; }
    const taken = [...avoid(), ...(walk.on ? walk.steps() : []), ...names.map(b => Object.assign(around(b.sx + b.to.x, b.sy + b.to.y, b.want), { id: b.id }))];
    for (const b of names) { const was = b.plate; b.plate = true; const q = bestSide(b, true, taken, dots); b.plate = was; b.plan = q.side; taken.push(q.box); }
  }); }
  // discs that would lie on each other step apart; a short stem then ties each one to its door
  function spread(discs) {
    if (discs.length > 70) return; const weight = { hero: 0, hot: 1, top: 1 }, all = discs.map(b => ({ b, x: b.sx + b.to.x, y: b.sy + b.to.y, r: b.want + 1, w: weight[b.role] ?? 3 }));
    for (let n = 0; n < 10; n++) { let any = false; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const p = all[i], q = all[j], need = p.r + q.r; let dx = q.x - p.x, dy = q.y - p.y; if (Math.abs(dx) >= need || Math.abs(dy) >= need) continue; let d = Math.hypot(dx, dy); if (d >= need) continue; if (d < .5) { dx = 1; dy = -.4; d = 1.08; }
      const push = need - d + .3, sum = p.w + q.w || 1, a = push * p.w / sum / d, c = push * q.w / sum / d; p.x -= dx * a; p.y -= dy * a; q.x += dx * c; q.y += dy * c; any = true; } if (!any) break; }
    for (const p of all) p.b.to = { x: Math.round(p.x - p.b.sx), y: Math.round(p.y - p.b.sy) };
  }
  // what already lies on the map: our own button, the credit line, and anything the page marks with data-over-map
  // Measured only while nothing moves: asking the page for it in flight would cost a frame. Those that ride along with the panel are moved by hand
  let own = { at: -1e9, left: 0, all: [] };
  function avoid() {
    const now = performance.now(); if (now - own.at > 400 && !(flight && own.all.length)) {
      const o = box.getBoundingClientRect(), all = [...box.querySelectorAll('.atlas-up, .maplibregl-ctrl-attrib'), ...document.querySelectorAll('[data-over-map], #tools button, #map-tools button')].map(e => { const r = e.getBoundingClientRect(); return r.width && r.height ? Object.assign([r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top], { rides: e.matches('.atlas-up, #tools button') }) : null; }).filter(Boolean);
      own = { at: now, left: cover.left, all };
    }
    const dx = cover.left - own.left; return own.all.map(b => b.rides && dx ? [b[0] + dx, b[1], b[2] + dx, b[3]] : [...b]);
  }
  const WORD = { boro: { size: 24, weight: 700, color: '#8f9ca4', halo: 3 }, hood: { size: 14, weight: 700, color: SOFT, halo: 2.5 }, park: { size: 14, weight: 400, color: '#54704b', halo: 0 }, stop: { size: 13, weight: 400, color: INK, halo: 2.5, max: 20, align: 'center' } }, YOU = { size: 14, weight: 700, halo: 2.5 }, LINES_ = { size: 12, weight: 700, color: '#ffffff' };
  const NUDGES = [0, -13, 13, -26, 26, -38, 38].map(y => [0, y]), triesFor = w => w.kind === 'hood' ? NUDGES : w.at.map(() => [0, 0]);
  const stopBox = (w, p) => { const s = lettered(w.lines, LINES_), h = 20, half = Math.max(h, s.w + 11) / 2; return [p.x - half, p.y - h / 2, p.x + half, p.y + h / 2]; }; // a station is its letters on the black plate
  function layWords(taken, pale, z, flying, show_) {
    const free = (b, slack = 0) => !taken.some(o => cross(b, o, slack)), named = [];
    if (z > 13.9) for (const w of words) if (w.kind === 'stop') {
      const p = onScreen(w.at[0]); let on = inView(p, 20) && !(walk.on && walk.name === w.name) && !named.some(q => q.n === w.name && Math.hypot(q.x - p.x, q.y - p.y) < 260), said = -1; if (flying && !w.a.aim) on = false;
      if (on) { const b = stopBox(w, p); on = free(b, 1) && b[0] > cover.left + 4 && b[2] < g.W - cover.right - 4; /* whole or not at all: never a slice of one beside the panel */ if (on) { taken.push(b); named.push({ n: w.name, x: p.x, y: p.y });
        if (z > 15.2) { const s = lettered(w.name, WORD.stop), x = p.x - s.w / 2, tries = [[x, b[3] + 6], [x, b[1] - 6 - s.h], [b[2] + 7, p.y - s.h / 2], [b[0] - 7 - s.w, p.y - s.h / 2]]; for (const i of w.pick >= 0 ? [w.pick, 0, 1, 2, 3] : [0, 1, 2, 3]) { const [l, t] = tries[i], o = [l - 3, t - 4, l + s.w + 3, t + s.h + 4]; if (o[0] > cover.left + 2 && free(o)) { taken.push(o); said = i; w.dx = l - p.x; w.dy = t - p.y; break; } } } } }
      w.pick = said; w.a.go(on ? 1 : 0); w.n.go(said >= 0 ? 1 : 0);
    }
    if (z <= 13.9) for (const w of words) if (w.kind === 'stop') { w.a.go(0); w.n.go(0); }
    for (const w of words) if (w.kind !== 'stop') {
      let show = w.kind === 'boro' ? z < 12.2 && !S.open : w.kind === 'hood' ? z > 11.7 && z < 14.6 && !show_ : z > 12 && z < 15.5, fits = -1; if (flying && !w.a.aim) show = false; // no new words in flight
      if (show) {
        const s = lettered(w.said, WORD[w.kind]), tries = triesFor(w), all = [...tries.keys()], order = [...(w.a.aim ? [w.pick] : []), ...all, ...(pale.length ? all : [])];
        for (const [turn, i] of order.entries()) {
          const p = onScreen(w.at[w.kind === 'boro' ? i : 0]), x = p.x + tries[i][0], y = p.y + tries[i][1], b = [x - s.w / 2 - 5, y - s.h / 2 - 5, x + s.w / 2 + 5, y + s.h / 2 + 5];
          if (b[0] < cover.left || b[1] < cover.top || b[2] > g.W - cover.right || b[3] > g.H - cover.bottom || !free(b, w.kind === 'boro' ? -6 : 0)) continue;
          if (turn < all.length + (w.a.aim ? 1 : 0) && !(w.a.aim && !turn) && pale.some(o => cross(b, o, -3))) continue; // pale dots may lie under a word, but only when it cannot be helped
          taken.push(b); fits = i; break;
        }
      }
      if (fits >= 0) { w.pick = fits; w.dy = triesFor(w)[fits][1]; }
      w.a.go(fits >= 0 ? 1 : 0);
    }
  }

  /* ================================================================ 7. painting */
  let box, over, ctx, stage, order = [], crowd = [], crowdA = new Spring(0, T.scene, 0), quiz = new Spring(0, T.move, 0); // quiz: 1 while its dots go out and come back
  const pictures = new Map(); // drawings as small pictures, by kind and the two colours they are in
  const drawKind = b => { b.pic = b.kind + b.on + b.hex; if (!pictures.has(b.pic)) loadPicture(b.pic, b.kind, b.on, b.hex); };
  const loading = [], loadPicture = (key, name, on, cut) => { pictures.set(key, null); const done = new Promise(ok => { const i = new Image(), px = 96;
    i.onload = () => { const c = document.createElement('canvas'); c.width = c.height = px; ctxOf(c).drawImage(i, 0, 0, px, px); pictures.set(key, c); wake(); ok(); }; i.onerror = ok;
    i.src = 'data:image/svg+xml,' + encodeURIComponent(icon(name, { fill: on, cut }).replace('<svg ', `<svg width="${px}" height="${px}" `)); }); loading.push(done); return done; };

  function paint() {
    if (!ready || !g.W) return; measure(); farGround(); resting = !map.isMoving() && !tweens.size;
    if (!ahead && map.isMoving() && performance.now() - laidAt > T.quick) lay();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, g.W, g.H); const x0 = cover.left - 90; // nothing is drawn under the panel
    door.paint(); paintCrowd(x0); const z = g.z, dot = dotSize(z), out = lerp(.74, .46, quiz.v), big = [], ink = [];
    for (const b of order) { // every place's position this frame; dots first, then discs, then names over all of them
      const p = onScreen(b); b.sx = p.x; b.sy = p.y; const k = clamp(b.big.v, 0, 1.3), base = dot * (b.c.city ? .72 : 1) * lerp(out, 1 + .3 * quiz.v, b.lit.v); b.sr = lerp(base, b.size.v, k) * clamp(b.seen.v, 0, 1.4);
      b.ox.go(b.big.aim || b.big.v > .1 ? b.to.x : 0); b.oy.go(b.big.aim || b.big.v > .1 ? b.to.y : 0); b.off.x = b.ox.v; b.off.y = b.oy.v;
      if (b.next && b.name.v < .06) { b.side = b.next; b.next = null; b.name.go(1); }
      if (b.sr < .4 || p.x < x0 || p.y < -90 || p.x > g.W + 60 || p.y > g.H + 90) { if (b.sr < .4) b.sr = 0; continue; }
      if (k > .12 || b.up) big.push(b); else if (b.lit.v < .5) paintDot(b); else ink.push(b);
    }
    paintWords(x0); walk.paint(); for (const b of ink) paintDot(b); for (const r of rings) paintRing(r);
    for (const b of big) if (b.role !== 'hot' && b.role !== 'hero') paintName(b); for (const b of big) if (b.role !== 'hot' && b.role !== 'hero') paintDisc(b);
    pointer.paint(); me.paint(); for (const b of big) if (b.role === 'hot' || b.role === 'hero') { paintName(b); paintDisc(b); }
    door.paintCorner(); walk.paintPlate(); actor.place(); bird.place();
  }
  const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); };
  const PALE_ = rgb(PALE), INK_ = rgb(INK), CITY_ = rgb('#7d8a93');
  function paintDot(b) {
    circle(b.sx, b.sy, b.sr + 1.4); ctx.fillStyle = '#ffffff'; ctx.fill(); circle(b.sx, b.sy, b.sr); ctx.fillStyle = css(blend(PALE_, b.c.city ? CITY_ : INK_, b.lit.v)); ctx.fill(); if (b.flag.v * b.lit.v > .02) paintFlag(b.sx, b.sy, b.sr, b.flag.v * b.lit.v);
  }
  const give = b => clamp(b.squash.v, -.08, .13); // how far a disc gives when it lands. Its symbol keeps its shape
  function paintDisc(b) {
    const x = b.sx + b.off.x, y = b.sy + b.off.y, r = b.sr, s = give(b), k = b.big.v;
    const F = b.id === S.open && door.at ? onScreen(door.at) : { x: b.sx, y: b.sy }; if (Math.hypot(b.off.x, b.off.y) > 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.moveTo(F.x, F.y); ctx.lineTo(x, y); ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke(); if (!(b.id === S.open && door.side)) { circle(F.x, F.y, 6); ctx.fillStyle = '#fff'; ctx.fill(); circle(F.x, F.y, 4); ctx.fillStyle = INK; ctx.fill(); } }
    if (b.up > 1) { ctx.fillStyle = `rgba(20,24,27,${.16 * clamp(1 - b.up / 90, .3)})`; ctx.beginPath(); ctx.ellipse(x, y + r, r * clamp(1 - b.up / 120, .4), r * .22, 0, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(x, y + r - b.up); ctx.scale(1 + s * 1.1, 1 - s); ctx.translate(0, -r); circle(0, 0, r + 2); ctx.fillStyle = '#ffffff'; ctx.fill(); circle(0, 0, r); ctx.fillStyle = css(blend(blend(PALE_, b.c.city ? CITY_ : INK_, b.lit.v), b.color, ramp(k, .05, .5))); ctx.fill(); ctx.restore();
    const a = ramp(k, .3, .75) * clamp(b.seen.v), pic = pictures.get(b.pic); if (pic && a > 0 && actor.of !== b) { const w = 2 * r * DISC; ctx.globalAlpha = a; ctx.drawImage(pic, x - w / 2, y - b.up + r * s - w / 2, w, w); ctx.globalAlpha = 1; }
    if (b.flag.v > .02) paintFlag(x, y - b.up, r, b.flag.v);
  }
  function paintFlag(x, y, r, v) { // the saved ribbon, at the upper right, at every zoom
    const s = lerp(.62, 1, ramp(r, 4, 16)); ctx.save(); ctx.translate(x + r * .7 + 2 * (1 - s) * 5, y - r * .62 - 2 - (1 - s) * 9); ctx.scale(s * v, s * v); ctx.beginPath(); ctx.moveTo(-4.5, -9); ctx.lineTo(5.5, -9); ctx.lineTo(5.5, 6); ctx.lineTo(.5, 2); ctx.lineTo(-4.5, 6); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); }
  function paintName(b) {
    const v = b.name.v; if (v < .02) return; const x = b.sx + b.off.x, y = b.sy + b.off.y - b.up, r = b.sr, s = nameOf(b, b.side), q = nameBox(b, b.side, x, y, r);
    if (!b.plate) { const d = 6 * (1 - Math.min(1, v)); write(s, q[0] - (b.side === 'r' ? d : b.side === 'l' ? -d : 0), q[1] - (b.side === 'b' ? d : b.side === 't' ? -d : 0), ramp(v, .1, .8)); return; }
    // a street plate slides out from behind its disc
    const h = q[3] - q[1], w = q[2] - q[0], level = b.side === 'r' || b.side === 'l', far = (1 - v) * (w + r), dx = b.side === 'r' ? -far : b.side === 'l' ? far : 0, half = Math.max(0, lerp(Math.min(r * .6, w / 2), w / 2 + 3, v)), mid = lerp(x, (q[0] + q[2]) / 2, clamp(v)), tall = lerp(r, h / 2 + 3, clamp(v * 1.6)), // never a thin upright bar
      dy = level ? 0 : (1 - v) * (h + 5 + r * .3) * (b.side === 'b' ? -1 : 1); // under or over its disc it slides out too, widening as it comes
    ctx.save(); ctx.beginPath(); if (b.side === 'r') ctx.rect(x, y - tall, w + r + 40, 2 * tall); else if (b.side === 'l') ctx.rect(x - w - r - 40, y - tall, w + r + 40, 2 * tall); else ctx.rect(mid - half, b.side === 'b' ? y : q[1] - 6, 2 * half, q[3] - q[1] + r + 12); ctx.clip();
    const X = snap(b.side === 'r' ? x + dx : q[0] + dx), Y = snap(q[1] + dy), wide = level ? w + r + 1 : w; ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 1.5, Y - 1.5, wide + 3, h + 3); ctx.fillStyle = css(b.color); ctx.fillRect(X, Y, wide, h);
    write(s, q[0] + PADX + dx, q[1] + PADY + dy); ctx.restore();
  }
  // the city's other cafes: one quiet layer of small dots. Always there once you are close enough to tell them apart, from further out when asked for
  function paintCrowd(x0) {
    const v = Math.max(crowdA.v, ramp(g.z, 13.6, 14.4)) * (1 - quiz.v); if (v < .01) return; const r = lerp(1.6, 3.4, ramp(g.z, 11, 16)); ctx.globalAlpha = Math.min(1, v); ctx.fillStyle = '#b3bec5'; ctx.beginPath();
    for (const p of crowd) { const x = g.a * p.x + g.c * p.y + g.e, y = g.b * p.x + g.d * p.y + g.f; p.sx = x; p.sy = y; if (x < x0 || y < -5 || x > g.W + 5 || y > g.H + 5 || bodies.get(p.id)?.seen.v > .5) continue; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
    ctx.fill(); ctx.globalAlpha = 1;
  }
  function paintWords(x0) {
    for (const w of words) {
      const a = Math.min(1, w.a.v); w.box = null; if (a < .01) continue; const p = onScreen(w.at[w.kind === 'boro' ? w.pick : 0]); if (p.x < x0 - 60 || p.y < -40 || p.x > g.W + 150 || p.y > g.H + 40) continue;
      if (w.kind === 'stop') { ctx.globalAlpha = a; blackPlate(stopBox(w, p)); ctx.globalAlpha = 1; const s = lettered(w.lines, LINES_); write(s, p.x - s.w / 2, p.y - s.h / 2 + 2, a); if (w.n.v > .01) write(lettered(w.name, WORD.stop), p.x + w.dx, p.y + w.dy, w.n.v); continue; }
      const can = w.kind === 'boro' || w.kind === 'hood', s = lettered(w.said, w.hot.v > .5 && can ? { ...WORD[w.kind], color: INK } : WORD[w.kind]), x = p.x - s.w / 2, y = p.y + (w.dy || 0) - s.h / 2; w.box = can && a > .5 ? [x - 8, y - 10, x + s.w + 8, y + s.h + 10] : null;
      if (can && w.hot.v > .02) { ctx.fillStyle = INK; ctx.fillRect(x, y + s.h + 5, s.w * w.hot.v, 3); } write(s, x, y, a);
    }
  }
  // the station sign: black, with a thin white line near its top edge
  function blackPlate([l, t, r, b]) { const x = snap(l), y = snap(t), w = r - l, h = b - t; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1.5, y - 1.5, w + 3, h + 3); ctx.fillStyle = INK; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y + 3, w, 1); }
  const rings = new Set();
  function paintRing(r) { const p = onScreen(r.at); ctx.globalAlpha = clamp(r.alpha); ctx.strokeStyle = r.color; ctx.lineWidth = r.width; circle(p.x, p.y, r.r); ctx.stroke(); ctx.globalAlpha = 1; }

  /* ================================================================ 8. moments */
  // up and down again, landing with weight. h: how high, in pixels
  function leap(b, h, { ms = T.arrive * .7, delay = 0, drop = false, hit = 7 } = {}) {
    if (still()) return Promise.resolve(); b.leap?.stop(); const from = drop ? 1 : 0;
    b.leap = tween(ms, t => { b.up = drop ? h * (1 - t * t) : 4 * t * (1 - t) * h; if (t >= 1) { b.up = 0; b.squash.kick(hit); } }, { delay }); return b.leap.done;
  }
  // one drawing at a time comes alive: a real svg laid exactly over its disc for as long as its gesture lasts
  const actor = { of: null, box: null,
    play(b) { if (still()) return; actor.end(); actor.of = b; actor.box.innerHTML = icon(b.kind, { fill: b.on, cut: b.hex }); actor.place(); Site.go(actor.box.firstChild); actor.timer = setTimeout(actor.end, T.scene); },
    end() { clearTimeout(actor.timer); if (!actor.of) return; actor.of = null; actor.box.innerHTML = ''; wake(); },
    place() { const b = actor.of; if (!b) return; const w = 2 * b.sr * DISC; actor.box.style.transform = `translate(${b.sx + b.off.x}px,${b.sy + b.off.y - b.up + b.sr * give(b)}px) scale(${w / 24}) translate(-12px,-12px)`; actor.box.style.opacity = ramp(b.big.v, .3, .75) * clamp(b.seen.v); } };

  /* ---- a way along the drawn streets between two points: every street near them becomes a small net of corners, and the shortest way through it is taken.
     Null when the streets are not there yet or do not join up; there are no steps then. It is a picture of the walk, not directions. It works in
     small bites between frames, so nothing that moves has to wait for it */
  const breather = (span = 5) => { let t = performance.now(); return () => performance.now() - t < span ? null : new Promise(r => setTimeout(r)).then(() => { t = performance.now(); }); };
  async function alongStreets(from, to) {
    const view = { ...g }, rest = breather(); let hold_;
    const A = onScreen(from), B = onScreen(to), straight = Math.hypot(A.x - B.x, A.y - B.y), m = 60 + straight * .35, near = Math.max(1.5, 3 * 2 ** (g.z - 16)), segs = [];
    const area = [[Math.min(A.x, B.x) - m, Math.min(A.y, B.y) - m], [Math.max(A.x, B.x) + m, Math.max(A.y, B.y) + m]]; if (straight < 40) return null;
    const drawn = map.queryRenderedFeatures(area, { layers: ['path', 'lane', 'mid', 'main'] }); await new Promise(r => setTimeout(r));
    for (const f of drawn) { if ((hold_ = rest())) await hold_; const c = f.properties.class; if (c === 'motorway' || c === 'trunk') continue; const dear = c === 'service' ? 1.8 : c === 'path' ? 1.25 : 1;
      for (const line of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : []) { let last = null; for (const [lon, lat] of line) { const w = spot({ lon, lat }), p = { x: view.a * w.x + view.c * w.y + view.e, y: view.b * w.x + view.d * w.y + view.f }; if (last && Math.max(p.x, last.x) > area[0][0] && Math.min(p.x, last.x) < area[1][0] && Math.max(p.y, last.y) > area[0][1] && Math.min(p.y, last.y) < area[1][1]) segs.push({ a: last, b: p, dear, len: Math.hypot(p.x - last.x, p.y - last.y), on: [0, 1] }); last = p; } } }
    if (segs.length < 2 || segs.length > 5000) return null;
    const CELL = 40, grid = new Map(); segs.forEach((s, i) => { const n = Math.max(1, Math.ceil(s.len / CELL * 1.5)); let was = ''; for (let k = 0; k <= n; k++) { const cx = Math.floor(lerp(s.a.x, s.b.x, k / n) / CELL), cy = Math.floor(lerp(s.a.y, s.b.y, k / n) / CELL), key = cx + ',' + cy; if (key === was) continue; was = key; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const c = (cx + u) * 65536 + cy + v, l = grid.get(c); if (!l) grid.set(c, [i]); else if (l[l.length - 1] !== i) l.push(i); } } });
    const met = new Set(); for (const cell of grid.values()) { if ((hold_ = rest())) await hold_; for (let m = 0; m < cell.length; m++) for (let n = m + 1; n < cell.length; n++) { // where two cross or almost touch, both get a corner
      const i = cell[m], j = cell[n], pair = i * 5000 + j; if (met.has(pair)) continue; met.add(pair); const p = segs[i], q = segs[j], ux = p.b.x - p.a.x, uy = p.b.y - p.a.y, vx = q.b.x - q.a.x, vy = q.b.y - q.a.y, d = ux * vy - uy * vx; if (Math.abs(d) < 1e-6 * p.len * q.len) continue;
      const wx = q.a.x - p.a.x, wy = q.a.y - p.a.y, t = (wx * vy - wy * vx) / d, u = (wx * uy - wy * ux) / d, et = near / p.len, eu = near / q.len; if (t > -et && t < 1 + et && u > -eu && u < 1 + eu) { p.on.push(clamp(t)); q.on.push(clamp(u)); } } }
    // an end may join any street close to it, and the shortest whole way decides which
    const join = P => { const all = segs.filter(s => s.len).map(s => { const t = clamp(((P.x - s.a.x) * (s.b.x - s.a.x) + (P.y - s.a.y) * (s.b.y - s.a.y)) / s.len ** 2), x = lerp(s.a.x, s.b.x, t), y = lerp(s.a.y, s.b.y, t); return { s, t, x, y, d: Math.hypot(P.x - x, P.y - y) * 3 }; }), least = Math.min(...all.map(q => q.d)), close = all.filter(q => q.d < least + 45); for (const q of close) q.s.on.push(q.t); return close; };
    const a = join(A), b = join(B), corners = [], cells = new Map(), corner = (x, y) => { const cx = Math.floor(x / near), cy = Math.floor(y / near); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const n of cells.get(cx + i + ',' + (cy + j)) || []) if (Math.hypot(n.x - x, n.y - y) < near) return n; const n = { x, y, to: [], d: Infinity, from: null }; corners.push(n); const k = cx + ',' + cy; cells.has(k) ? cells.get(k).push(n) : cells.set(k, [n]); return n; };
    for (const s of segs) { if ((hold_ = rest())) await hold_; let last = null; for (const t of [...new Set(s.on)].sort((x, y) => x - y)) { const n = corner(lerp(s.a.x, s.b.x, t), lerp(s.a.y, s.b.y, t)); if (last && last !== n) { const d = Math.hypot(n.x - last.x, n.y - last.y) * s.dear; last.to.push([n, d]); n.to.push([last, d]); } last = n; } }
    const open = new Set(), ends = b.map(q => [corner(q.x, q.y), q.d]); for (const q of a) { const n = corner(q.x, q.y); n.d = Math.min(n.d, q.d); open.add(n); }
    while (open.size) { if ((hold_ = rest())) await hold_; let n = null; for (const o of open) if (!n || o.d < n.d) n = o; open.delete(n); for (const [o, d] of n.to) if (n.d + d < o.d) { o.d = n.d + d; o.from = n; open.add(o); } }
    const [end, off] = ends.reduce((m, q) => q[0].d + q[1] < m[0].d + m[1] ? q : m); if (!(end.d + off < straight * 2.2 + 90)) return null; const way = []; for (let n = end; n; n = n.from) way.unshift(n);
    const line = [A, ...way, B].filter((p, i, l) => !i || i === l.length - 1 || Math.abs((p.x - l[i - 1].x) * (l[i + 1].y - p.y) - (p.y - l[i - 1].y) * (l[i + 1].x - p.x)) > 3), v = view, D = v.a * v.d - v.b * v.c;
    return line.map(p => ({ x: ((p.x - v.e) * v.d - (p.y - v.f) * v.c) / D, y: ((p.y - v.f) * v.a - (p.x - v.e) * v.b) / D }));
  }
  /* ---- the chosen cafe's own building, darker than its neighbours, with the side its door is on in the cafe's colour, and the corner as the
     city signs it. All of it is read from the map's own ground and the corner in the data; what those do not prove is not drawn */
  const METER = 1 / (40075016.686 * Math.cos(40.73 * Math.PI / 180));
  const linesOf = q => q.type === 'LineString' ? [q.coordinates] : q.type === 'MultiLineString' ? q.coordinates : q.type === 'Polygon' ? [q.coordinates[0]] : q.type === 'MultiPolygon' ? q.coordinates.map(p => p[0]) : [];
  const groundOf = line => line.map(([lon, lat]) => spot({ lon, lat }));
  const nearOn = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / l) : 0, x = a.x + dx * t, y = a.y + dy * t; return { x, y, d: Math.hypot(p.x - x, p.y - y) / METER, t }; };
  const nearLines = (p, lines) => { let best = { d: 1e9 }; for (const l of lines) for (let i = 1; i < l.length; i++) { const q = nearOn(p, l[i - 1], l[i]); if (q.d < best.d) best = { ...q, a: l[i - 1], b: l[i] }; } return best; };
  const inside = (p, ring) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const a = ring[i], b = ring[j]; if (a.y > p.y !== b.y > p.y && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) on = !on; } return on; };
  const areaOf = ring => { let a = 0; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += ring[j].x * ring[i].y - ring[i].x * ring[j].y; return Math.abs(a) / 2; };
  // "West 10th Street" and "W 10 ST" are the same street
  const plain = (() => { const short = { WEST: 'W', EAST: 'E', NORTH: 'N', SOUTH: 'S', STREET: 'ST', SAINT: 'ST', AVENUE: 'AVE', PLACE: 'PL', BOULEVARD: 'BLVD', ROAD: 'RD', DRIVE: 'DR', PARKWAY: 'PKWY', SQUARE: 'SQ', LANE: 'LN', COURT: 'CT', TERRACE: 'TER' }, known = new Map([['Avenue of the Americas', '6AVE']]);
    return name => { let v = known.get(name); if (v === undefined) known.set(name, v = name.toUpperCase().replace(/(\d)(ST|ND|RD|TH)\b/g, '$1').replace(/[A-Z]+/g, w => short[w] || w).replace(/[^A-Z0-9]/g, '').replace('AVEOFTHEAMERICAS', '6AVE')); return v; }; })();
  const WAYS = [0, 1, 2, 3, 6, 7, 4, 5, 8, 9, 10, 11]; // on a short post, a longer one, or hanging below the corner when the space above is taken
  const door = { on: false, b: null, ring: null, side: null, at: null, corner: null, names: null, box: null, way: 0, a: new Spring(0, T.move, 0), sign: new Spring(0, T.arrive, .15, T.change),
    set(b) { Object.assign(door, { on: true, b, ring: null, side: null, at: null, corner: null, box: null, way: 0, seen: false, streets: null, names: window.MORE?.[b.id]?.cross?.map(s => s && s.replace(/^MAC DOUGAL/, 'MACDOUGAL')) || null }); door.a.set(0); door.sign.set(0); },
    clear() { if (door.on) { door.on = false; door.box = null; door.a.go(0); door.sign.go(0); } },
    // looks at the streets around the cafe, then at the houses, each in a frame of its own, once they are there. True when it has seen all there is
    // The last time it takes what there is. A corner that has not turned up may still be on its way, so until then it asks again
    look(last = false) {
      if (!door.on || door.seen) return true; const b = door.b, P = { x: b.x, y: b.y }, p = onScreen(P);
      if (door.names && !door.streets) { const want = door.names.map(plain), lines = [[], []]; for (const f of map.querySourceFeatures('osm', { sourceLayer: 'transportation_name' })) { const i = want.indexOf(plain(f.properties.name || '')); if (i >= 0) lines[i].push(...linesOf(f.geometry).map(groundOf)); }
        const corner = door.cornerOf(P, lines); if (!corner && !last && !map.loaded()) return false; door.streets = lines; door.corner = corner; return false; }
      const m = 26 * METER * Math.hypot(g.a, g.b), houses = g.z > 14.5 ? map.queryRenderedFeatures([[p.x - m, p.y - m], [p.x + m, p.y + m]], { layers: ['house'] }).flatMap(f => linesOf(f.geometry)).map(groundOf) : []; if (g.z > 14.5 && !houses.length && !map.areTilesLoaded()) return false;
      let best = null; for (const ring of houses) { const within = inside(P, ring), d = within ? 0 : nearLines(P, [ring]).d; if (d < 16 && (!best || d < best.d || (d === best.d && areaOf(ring) > best.size))) best = { ring, d, size: areaOf(ring) }; }
      door.seen = true; if (!best) { lay(); return true; } door.ring = best.ring; const street = nearLines(P, door.streets?.[0] || []); if (street.d < 90) door.front(P, best.ring, street); door.a.go(1); lay(); return true;
    },
    // whatever is still missing once the whole ground has arrived
    last() { const b = door.b; door.look(true) || door.look(true); if (!door.corner && door.names || !door.side) map.once('idle', () => { if (!door.on || door.b !== b) return; measure(); const had = [door.ring, door.side, door.at, door.corner]; door.seen = false; door.streets = null; door.look(true) || door.look(true); if (!door.ring) [door.ring, door.side, door.at] = had; lay(); }); },
    // where the two streets of its corner meet, if that is close by
    cornerOf(P, [one, two]) { let best = null; const near = l => Math.abs(l.x - P.x) < 420 * METER && Math.abs(l.y - P.y) < 420 * METER;
      for (const l of one) for (let i = 1; i < l.length; i++) { if (!near(l[i]) && !near(l[i - 1])) continue; for (const m of two) for (let j = 1; j < m.length; j++) { const a = l[i - 1], b = l[i], c = m[j - 1], e = m[j], ux = b.x - a.x, uy = b.y - a.y, vx = e.x - c.x, vy = e.y - c.y, D = ux * vy - uy * vx; let q;
        if (Math.abs(D) > 1e-30) { const t = ((c.x - a.x) * vy - (c.y - a.y) * vx) / D, u = ((c.x - a.x) * uy - (c.y - a.y) * ux) / D; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) q = { x: a.x + ux * t, y: a.y + uy * t, gap: 0 }; }
        if (!q) for (const [p, s, t] of [[a, c, e], [b, c, e], [c, a, b], [e, a, b]]) { const o = nearOn(p, s, t); if (o.d < 14 && (!q || o.d < q.gap)) q = { x: o.x, y: o.y, gap: o.d }; }
        if (!q) continue; const d = Math.hypot(q.x - P.x, q.y - P.y) / METER; if (d < 320 && (!best || d < best.d)) best = { x: q.x, y: q.y, d }; } }
      return best; },
    // the door side: where the building faces the street the address is on. Only as much of a long front as one shop could have
    front(P, ring, street) {
      const n = ring.length - 1, ux = street.b.x - street.a.x, uy = street.b.y - street.a.y, ul = Math.hypot(ux, uy); let best = null;
      for (let i = 0; i < n; i++) { const a = ring[i], b = ring[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y); if (l < 2 * METER) continue; const turn = Math.abs(((b.x - a.x) * uy - (b.y - a.y) * ux) / l / ul); if (turn > .5) continue; const q = nearOn(P, a, b), away = nearOn(q, street.a, street.b).d; const cost = away + q.d * .35; if (!best || cost < best.cost) best = { cost, a, b, q, l, away }; }
      if (!best || best.away > 45) return; const half = 9 * METER / best.l, t = best.q.t, lo = best.l < 22 * METER ? 0 : clamp(t - half), hi = best.l < 22 * METER ? 1 : clamp(t + half), at = k => ({ x: lerp(best.a.x, best.b.x, k), y: lerp(best.a.y, best.b.y, k) }); door.side = [at(lo), at(hi)]; door.at = at(clamp(t, lerp(lo, hi, .12), lerp(lo, hi, .88)));
    },
    paint() {
      const v = door.a.v; if (v < .01 || !door.ring) return; const trace = pts => { ctx.beginPath(); pts.forEach((p, i) => { const q = onScreen(p); i ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y); }); };
      ctx.globalAlpha = clamp(v); trace(door.ring); ctx.closePath(); ctx.fillStyle = '#98a6b0'; ctx.fill();
      if (door.side) { const [a, b] = door.side, k = clamp(v), m = door.at; trace([{ x: lerp(m.x, a.x, k), y: lerp(m.y, a.y, k) }, { x: lerp(m.x, b.x, k), y: lerp(m.y, b.y, k) }]); ctx.lineCap = 'butt'; ctx.lineWidth = 10; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = css(door.b.color); ctx.stroke(); } ctx.globalAlpha = 1;
    },
    // two street plates on a post at the corner, in the city's green. Way: which side of the post they hang, and how high
    plates() { return door.names.map(name => { const [, main, end_] = name.match(/^(.+?)(?: (ST|AVE|PL|BLVD|RD|SQ|DR|LN|CT|TER|PKWY))?$/), end = end_ === 'AVE' ? 'AV' : end_, a = lettered(main.replace(/^AVE /, 'AV '), { size: 13, weight: 700, color: '#ffffff' }), b = end ? lettered(end, { size: 9, weight: 700, color: '#ffffff' }) : null; return { a, b, w: a.w + (b ? b.w + 3 : 0) + 14 }; }); },
    boxFor(way) { const p = onScreen(door.corner), w = Math.max(...door.plates().map(q => q.w)), n = way >> 1, low = n > 2, high = low ? 14 + 28 * (n - 3) : 16 + 28 * n, left = way % 2, y = low ? p.y + high : p.y - high - 41; return [left ? p.x - w - 1 : p.x - 1, y, left ? p.x + 1 : p.x + w + 1, y + 41]; },
    choose(taken) { door.box = null; if (!door.corner || g.z < 14.4 || !inView(onScreen(door.corner), -8)) return door.sign.go(0); const p = onScreen(door.corner);
      for (const over of [false, true]) if (!door.box) for (const way of door.sign.aim ? [door.way, ...WAYS] : WAYS) { const q = door.boxFor(way); if (q[0] < cover.left + 6 || q[2] > g.W - cover.right - 6 || q[1] < cover.top + 6 || taken.some(o => cross(q, o, 3) && !(over && o.soft)) || taken.some(o => !o.soft && (o.id || !over) && cross([p.x - 3, Math.min(p.y, q[1]), p.x + 3, Math.max(p.y, q[3])], o))) continue; door.way = way; door.box = q; break; } door.sign.go(door.box ? 1 : 0); },
    paintCorner() {
      const v = door.sign.v; if (v < .02 || !door.corner || !door.names) return; const p = onScreen(door.corner), q = door.boxFor(door.way), left = door.way % 2, x = snap(p.x), up = clamp(v * 1.5), low = q[1] > p.y, top = low ? p.y : lerp(p.y, q[1] - 3, up), end = low ? lerp(p.y, q[3], up) : p.y, out = clamp(v * 1.6 - .6, 0, 1.05); // the post goes up, then the plates come out from it
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, top - 1.5, 6, end - top + 3); ctx.fillStyle = INK; ctx.fillRect(x - 1.5, top, 3, end - top); circle(x, p.y, 4.5); ctx.fillStyle = '#ffffff'; ctx.fill(); circle(x, p.y, 3); ctx.fillStyle = INK; ctx.fill(); if (out <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(left ? p.x - 400 : x, q[1] - 6, 400, 54); ctx.clip();
      door.plates().forEach((s, i) => { const X = snap(left ? x - s.w * out : x - s.w * (1 - out)), Y = snap(q[1] + i * 21); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 1.5, Y - 1.5, s.w + 3, 22); ctx.fillStyle = STREET; ctx.fillRect(X, Y, s.w, 19); write(s.a, X + 7, Y + 5); if (s.b) write(s.b, X + 10 + s.a.w, Y + 5); }); ctx.restore();
    } };

  /* ---- the walk from the station to the door */
  const walk = { on: false, name: '', a: new Spring(0, T.move, 0), pip: new Spring(0, T.arrive, .3, T.change), plate: new Spring(0, T.arrive, .1, T.change), t: 0, path: [], side: null, routed: false, minutes: 0,
    set(st, b, minutes) {
      walk.run?.stop(); Object.assign(walk, { b, name: st.name, lines: st.lines || '', minutes, from: spot(st), to: { x: b.x, y: b.y }, t: 0, on: true, routed: false, side: null, color: b.color }); walk.path = [walk.from, walk.to]; walk.a.set(0).go(1); walk.pip.set(0); walk.plate.set(0);
    },
    clear() { walk.run?.stop(); walk.turn = (walk.turn || 0) + 1; if (walk.on) { walk.on = false; walk.a.go(0); walk.pip.go(0); walk.plate.go(0); } },
    // the way along the streets, once they are there. Without one there are no steps: the plate and its minutes say enough
    async route() { if (walk.routed) return true; const b = walk.b, from = walk.from, way = await alongStreets(from, door.on && door.b === b && door.at || walk.to); if (!way || !walk.on || walk.b !== b || walk.from !== from) return false; walk.path = way; walk.routed = true; return true; },
    // the station arrives while the camera settles. Steps run once the ground stands still, minutes counting beside them, and the pin hops once at the door
    async go(delay = 0) {
      walk.run?.stop(); const turn = walk.turn = (walk.turn || 0) + 1, b = walk.b, mine = () => walk.on && walk.turn === turn, beat = ms => tween(ms, () => {}).done; walk.t = 0; walk.pip.go(1, Math.max(0, delay - 100)); await beat(delay + 20);
      for (let tries = 12; mine() && tries--;) { measure(); if (!map.isMoving()) { if (door.look()) break; if (door.streets) { await beat(1); measure(); if (!map.isMoving() && door.look()) break; } } await beat(80); } if (mine() && !door.seen) { measure(); door.last(); } await beat(1);
      for (let tries = 6; mine() && tries--;) { measure(); if (await walk.route() || map.areTilesLoaded()) break; await beat(80); }
      if (!mine()) return false; if (!walk.side) walk.choose(); walk.plate.go(1); lay(); if (!walk.routed) { walk.t = 1; leap(b, 13); actor.play(b); return true; }
      const ms = clamp((walk.line().len / 11.5) * 24, 550, 1300); walk.run = tween(ms, t => { walk.t = t; }, { delay: 40 }); if (await walk.run.done && mine()) { leap(b, 13); actor.play(b); return true; } return false;
    },
    line() { let len = 0; const p = walk.path.map(onScreen), at = [0]; for (let i = 1; i < p.length; i++) at.push(len += Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y)); return { p, at, len }; },
    // small boxes along the way, and the station's square, so names keep off them
    steps() { const { p } = walk.line(), out = [around(p[0].x, p[0].y, 18)]; if (walk.routed) for (let i = 1; i < p.length; i++) { const n = Math.max(1, Math.ceil(Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y) / 16)); for (let j = 0; j <= n; j++) out.push(around(lerp(p[i - 1].x, p[i].x, j / n), lerp(p[i - 1].y, p[i].y, j / n), 7)); } return out.map((q, i) => i ? Object.assign(q, { soft: true }) : q); },
    words(n) { return { a: lettered(walk.name, { size: 14, weight: 700, color: '#ffffff', max: 22 }), l: walk.lines ? lettered(walk.lines, { size: 14, weight: 700, color: '#ffffff' }) : null, b: lettered(`${n} min walk`, { size: 14, weight: 400, color: '#ffffff' }) }; },
    size() { const { a, l, b } = walk.words(walk.minutes); return { w: Math.max(a.w, (l ? l.w + 12 : 0) + b.w) + 20, h: a.h + b.h + 30 }; },
    plateBox(side = walk.side) { const { w, h } = walk.size(), p = onScreen(walk.from), s = side || 'r', x = s === 'r' ? p.x + 17 : s === 'l' ? p.x - 17 - w : p.x < (cover.left + g.W - cover.right) / 2 ? p.x - 16 : p.x + 16 - w, y = s === 't' ? p.y - 17 - h : s === 'b' ? p.y + 17 : p.y - 16; return [x, y, x + w, y + h]; },
    // the plate goes left or right of the station, over it or under it: where it hides the least. Chosen once, and kept
    choose(taken) {
      taken ||= [...avoid(), ...walk.steps().slice(1), ...[...bodies.values()].filter(b => b.id === S.open || S.near.has(b.id)).map(b => { const p = onScreen(b); return b.id === S.open ? [p.x + b.to.x - 26, p.y + b.to.y - 26, p.x + 26, p.y + 8] : around(p.x, p.y, 15); }), ...(walk.b.name.aim ? [nameBox(walk.b, walk.b.side, walk.b.sx + walk.b.to.x, walk.b.sy + walk.b.to.y, 25)] : [])];
      const away = onScreen(walk.to).x <= onScreen(walk.from).x ? 'r' : 'l', cost = s => { const q = walk.plateBox(s), out = Math.max(0, cover.left + 12 - q[0], q[2] - g.W + cover.right + 12, cover.top + 12 - q[1], q[3] - g.H + cover.bottom + 12); return out * 1.5 + taken.filter(o => cross(q, o)).length * 6 + ({ [away]: 0, t: 3, b: 3 }[s] ?? 2); };
      walk.side = ['l', 'r', 't', 'b'].reduce((m, s) => cost(s) < cost(m) ? s : m);
    },
    paint() {
      if (walk.a.v < .01 || !walk.routed || walk.t <= 0) return; const { p, at, len } = walk.line(), out = S.lift ? 13 : walk.b.sr + 7, start = 24, run = len - start - out; if (run < 6) return;
      const gap = 11.5, n = Math.max(1, Math.floor(run / gap)), d = run / n; ctx.globalAlpha = Math.min(1, walk.a.v);
      for (let i = 0, s = 1; i <= n; i++) {
        const age = clamp((walk.t * (n + 2) - i) / 2); if (age <= 0) break; const q = start + i * d; while (s < p.length - 1 && at[s] < q) s++; const k = (q - at[s - 1]) / Math.max(.01, at[s] - at[s - 1]), a = Math.atan2(p[s].y - p[s - 1].y, p[s].x - p[s - 1].x), side = i % 2 ? 1 : -1;
        const x = lerp(p[s - 1].x, p[s].x, k) - Math.sin(a) * 2.8 * side, y = lerp(p[s - 1].y, p[s].y, k) + Math.cos(a) * 2.8 * side, r = age < 1 ? .5 + .7 * age : 1;
        for (const [c, e] of [['#ffffff', 1.6], [INK, 0]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 4.4 * r + e, 2.7 * r + e, a, 0, 7); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    },
    paintPlate() { // the station: a black square, and its black plate with a thin white line, sliding out from behind it
      const v = walk.plate.v, s = clamp(walk.pip.v, 0, 1.15); if (s < .02) return; const p = onScreen(walk.from);
      if (v > .02 && walk.side) {
        const q = walk.plateBox(), w = q[2] - q[0], h = q[3] - q[1], n = walk.routed ? Math.max(1, Math.ceil(walk.minutes * clamp(walk.t))) : walk.minutes, { a, l, b } = walk.words(n), hid = 1 - clamp(v), side = walk.side, dx = hid * ({ l: w + 16, r: -w - 16 }[side] || 0), dy = hid * ({ t: h + 16, b: -h - 16 }[side] || 0);
        const clip = { l: [q[0] - 9, q[1] - 9, p.x, q[3] + 9], r: [p.x, q[1] - 9, q[2] + 9, q[3] + 9], t: [q[0] - 9, q[1] - 9, q[2] + 9, p.y], b: [q[0] - 9, p.y, q[2] + 9, q[3] + 9] }[side], i = side === 'l' || side === 'r' ? 1 : 0, mid = i ? p.y : p.x; clip[i] = lerp(clip[i], mid - 16, hid); clip[i + 2] = lerp(clip[i + 2], mid + 16, hid); // no taller than the square at first
        ctx.save(); ctx.beginPath(); ctx.rect(clip[0], clip[1], clip[2] - clip[0], clip[3] - clip[1]); ctx.clip(); const X = snap(q[0] + dx), Y = snap(q[1] + dy); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 1.5, Y - 1.5, w + 3, h + 3); ctx.fillStyle = INK; ctx.fillRect(X, Y, w, h); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y + 4, w, 1);
        write(a, q[0] + 10 + dx, q[1] + 12 + dy); if (l) write(l, q[0] + 10 + dx, q[1] + 20 + a.h + dy); write(b, q[0] + 10 + (l ? l.w + 12 : 0) + dx, q[1] + 20 + a.h + dy); ctx.restore();
      }
      ctx.save(); ctx.translate(snap(p.x), snap(p.y)); ctx.scale(s, s); ctx.fillStyle = '#ffffff'; ctx.fillRect(-17.5, -17.5, 35, 35); ctx.fillStyle = INK; ctx.fillRect(-16, -16, 32, 32); const pic = pictures.get('train'); if (pic) ctx.drawImage(pic, -10, -10, 20, 20); ctx.restore();
    } };

  /* ---- a disc on the edge that points to a cafe out of sight */
  const pointer = { all: new Map(), hot: null,
    // the cafe you point at in the list, and answers the camera left out, are pointed to while they are out of sight
    update() {
      const want = new Set(S.open ? [] : S.beyond); if (S.hot) want.add(S.hot);
      for (const id of want) if (!pointer.all.has(id)) pointer.all.set(id, { b: body(id), late: id === S.hot ? 0 : T.arrive + T.stagger * 2, a: new Spring(0, T.arrive, .3), name: new Spring(0, T.move, .1), box: null });
      for (const [id, q] of pointer.all) { const p = onScreen(q.b), out = p.x < cover.left - 8 || p.y < cover.top - 8 || p.x > g.W - cover.right + 8 || p.y > g.H - cover.bottom + 8, on = want.has(id) && out; q.a.go(on ? 1 : 0, on ? q.late : 0); q.name.go(on && S.hot === id ? 1 : 0); if (!want.has(id) && q.a.v < .02) pointer.all.delete(id); else q.box = on ? pointer.spot(q).box : null; }
    },
    // where the disc stands, and its plate when it has one; `box` is all of it, for the layout and for the finger
    spot(q) {
      const b = q.b, v = q.a.v, p = onScreen(b), r = 17, m = r + 15, L = cover.left + m, R = g.W - cover.right - m, U = cover.top + m, D = g.H - cover.bottom - m - 22, cx = (L + R) / 2, cy = (U + D) / 2, dx = p.x - cx, dy = p.y - cy;
      const k = Math.min(1, (R - L) / 2 / Math.abs(dx || 1), (D - U) / 2 / Math.abs(dy || 1)), a = Math.atan2(dy, dx), X = cx + dx * k, Y = cy + dy * k, away = (1 - v) * 60, at = { a, r, x: X + Math.cos(a) * away, y: Y + Math.sin(a) * away, box: [X - 22, Y - 22, X + 22, Y + 22] };
      if (S.hot === b.id || q.name.v > .02) { const s = at.words = lettered(b.c.name, { ...PLATE, color: b.on, max: 22 }), w = at.w = s.w + 18, h = at.h = s.h + 14, left = at.left = X > g.W / 2; at.px = left ? X - r - 1 - w : X + r + 1; at.py = clamp(Y - h / 2, cover.top + 4, g.H - cover.bottom - h - 4); at.box = [Math.min(at.box[0], at.px), Math.min(at.box[1], at.py), Math.max(at.box[2], at.px + w), Math.max(at.box[3], at.py + h)]; }
      return at;
    },
    paint() { for (const q of pointer.all.values()) pointer.one(q); },
    one(q) {
      const b = q.b, v = q.a.v; if (v < .02) return; const { a, r, x, y, words, w, h, left, px, py, box } = pointer.spot(q); if (q.box) q.box = box;
      if (words && q.name.v > .02) { const far = (1 - q.name.v) * (w + r) * (left ? 1 : -1), X = snap(px + x - (left ? px + w + r + 1 : px - r - 1)), Y = snap(py);
        ctx.save(); ctx.beginPath(); ctx.rect(left ? 0 : x, Y - 4, left ? x : g.W, h + 8); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillRect(X - 1.5 + far, Y - 1.5, w + 3, h + 3); ctx.fillStyle = css(b.color); ctx.fillRect((left ? X : X - r) + far, Y, w + r, h); write(words, X + 9 + far, Y + 7); ctx.restore(); }
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); for (const [c, e] of [['#ffffff', 2], [css(b.color), 0]]) { ctx.fillStyle = c; circle(0, 0, r + e); ctx.fill(); ctx.beginPath(); ctx.moveTo(r * .55, -r * .84 - e); ctx.lineTo(r + 10 + e * 1.6, 0); ctx.lineTo(r * .55, r * .84 + e); ctx.closePath(); ctx.fill(); } ctx.restore();
      const pic = pictures.get(b.pic), d = 2 * r * DISC; if (pic) ctx.drawImage(pic, x - d / 2, y - d / 2, d, d);
    } };

  /* ---- you, or the pin you dropped */
  const me = { at: null, left: false, said: new Spring(1, T.change, 0), up: new Spring(0, T.move, .3), a: new Spring(0, T.arrive, .35), squash: new Spring(0, T.arrive, .45), ghost: null,
    paint() {
      const at = me.held || (me.at && onScreen(me.at)) || me.ghost; if (!at || (me.a.v < .02 && !me.ghost)) return; const lift = me.up.v * 16 + (me.fall || 0), s = 1.55 * (me.ghost && !me.at ? 1 : clamp(me.a.v, 0, 1.2)), q = clamp(me.squash.v, -.25, .4);
      if (lift > 1) { ctx.fillStyle = 'rgba(20,24,27,.18)'; ctx.beginPath(); ctx.ellipse(at.x, at.y, 7, 2.6, 0, 0, 7); ctx.fill(); }
      ctx.save(); ctx.translate(at.x, at.y - lift); ctx.scale(s * (1 + q * .6), s * (1 - q)); ctx.translate(-12, -21.7); ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke(PIN); ctx.fillStyle = INK; ctx.fill(PIN); circle(12, 9.2, 2.9); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      if (me.at && me.label && !me.held) { const t = lettered(me.label, { size: 14, weight: 700, halo: 2.5 }); write(t, me.left ? at.x - 16 - t.w : at.x + 16, at.y - 22 - t.h / 2, me.a.v * clamp(me.said.v)); }
    } };
  const PIN = new Path2D('M12 2c4.2 0 7.3 3 7.3 7 0 5-5 8.9-7.3 12.7C9.7 17.9 4.7 14 4.7 9c0-4 3.1-7 7.3-7z');

  // a ring runs out over the map. Every place it passes hops, nearest first
  function ringFrom(at, { color = INK, hops = true, reach = 0, width = 5, ms = T.scene * 1.35 } = {}) {
    if (still()) return; const p = onScreen(at), far = reach || Math.max(...[[0, 0], [g.W, 0], [0, g.H], [g.W, g.H]].map(([x, y]) => Math.hypot(x - p.x, y - p.y))), r = { at, color, r: 0, alpha: 1, width }, grow = t => 1 - (1 - t) ** 1.7; rings.add(r);
    tween(ms, t => { r.r = far * grow(t); r.alpha = (1 - t) ** .8; r.width = lerp(width, 1.5, t); if (t >= 1) rings.delete(r); });
    if (hops) for (const b of bodies.values()) if (b.seen.v > .5 && b.role !== 'hero') { const q = onScreen(b), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < far && q.x > 0 && q.y > 0 && q.x < g.W && q.y < g.H) leap(b, 5 + 9 * (1 - d / far), { ms: T.move, delay: ms * (1 - (1 - d / far) ** (1 / 1.7)), hit: b.big.v > .5 ? 5 : 0 }); }
  }

  /* ---- the pigeon on the map. In the air it lives above the whole page, on its feet it belongs to a pin */
  const bird = { el: null, on: null, x: 0, y: 0, side: 1, size: 54, grown: 1,
    get rect() { return box.getBoundingClientRect(); },
    make() { if (bird.el) return; bird.size = g.W < 600 ? 50 : 56; const e = bird.el = el('button', 'atlas-bird', Pigeon.draw({ size: bird.size })); e.type = 'button'; e.tabIndex = -1; e.setAttribute('aria-label', 'Pigeon'); bird.svg = e.firstChild; e.onclick = ev => { ev.stopPropagation(); bird.hop(); }; },
    put() { bird.el.style.transform = `translate(${bird.x - bird.size / 2}px,${bird.y - bird.size * .891}px) scale(${bird.side * bird.grown},${bird.grown})${bird.roll ? ` rotate(${bird.roll}deg)` : ''}`; },
    air(x, y) { bird.on = null; if (bird.el.parentNode !== document.body) { document.body.append(bird.el); bird.el.classList.add('flying'); } bird.x = x; bird.y = y; bird.put(); },
    stand(b) { bird.on = b; bird.roll = 0; bird.el.classList.remove('flying'); stage.append(bird.el); bird.place(); },
    feet: b => ({ x: b.sx + b.off.x, y: b.sy + b.off.y - b.sr - b.up + 3 + 2 * b.sr * clamp(b.squash.v, 0, .4) }), // stands on top of its disc
    place() { if (!bird.on) return; const p = bird.feet(bird.on); bird.x = p.x; bird.y = p.y - (bird.jump || 0); bird.put(); },
    // one flight to a pin, tracked as the map moves under it
    fly(b, ms, { lift = 40, throwBy = null } = {}) {
      const r0 = bird.rect, from = { x: bird.x + (bird.on ? r0.left : 0), y: bird.y + (bird.on ? r0.top : 0) }; if (bird.on) bird.on.perch = false; bird.air(from.x, from.y); bird.act?.stop();
      // while the camera is still on its way, it heads for where the pin will be
      const aim = (t = 0) => { const r = bird.rect, now = onScreen(b), end = ahead ? during(ahead, () => onScreen(b)) : now, k = t ** 6; return { x: r.left + lerp(end.x, now.x, k) + b.off.x, y: r.top + lerp(end.y, now.y, k) + b.off.y - b.size.aim + 3 }; };
      if (from.y - lift < bird.size * 1.3) lift = -Math.min(lift, 70) * .7; // no sky above it: it drops off its perch and swoops instead
      bird.side = aim().x < from.x - 4 ? -1 : aim().x > from.x + 4 ? 1 : bird.side; let over_ = false;
      return tween(ms, t => {
        const to = aim(t), k = throwBy ? 1 - (1 - t) ** 3 : lerp(t, t * t * (3 - 2 * t), .6), flare = ramp(t, .72, 1); let x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k) - 4 * t * (1 - t) * lift;
        if (throwBy) { const h = t * (1 - t) * (1 - t) * ms; x += throwBy.vx * h * .6; y += throwBy.vy * h * .6; bird.roll = 720 * throwBy.spin * (1 - Math.min(1, t / .55)) ** 2; }
        const m = bird.rect, h = bird.size; over_ ||= x > m.left + cover.left + h && x < m.right - h && y > m.top + h && y < m.bottom; if (over_) { x = clamp(x, m.left + cover.left + h * .6, m.right - h * .6); y = clamp(y, m.top + h, m.bottom - 6); } bird.x = x; bird.y = Math.max(y, bird.size); if (bird.grown < 1) bird.grown = Math.min(1, .45 + t * 3); bird.put();
        const tumble = throwBy && t < .5; Pigeon.pose(bird.svg, { open: 1, beat: tumble ? 20 : Pigeon.beat(t * ms / Pigeon.FLAP), lean: tumble ? 0 : lerp(-10, 6, Math.min(1, t * 1.6)) - 26 * flare, nod: tumble ? 0 : 14 * flare });
      });
    },
    act: null, play(name, ms, delay = 0) { bird.act?.stop(); bird.act = tween(ms, t => Pigeon.pose(bird.svg, Pigeon.at[name](t)), { delay }); return bird.act.done; },
    hop() { if (!bird.on || still()) return; bird.act?.stop(); bird.act = tween(T.arrive, t => { const u = Math.min(1, t / .55); bird.jump = 4 * u * (1 - u) * 26; if (u < 1) Pigeon.pose(bird.svg, { open: u > .1 && u < .85 ? 1 : 0, beat: Pigeon.beat(u * 1.6) }); else { if (!bird.act.hit) { bird.act.hit = true; bird.on?.squash.kick(5); } Pigeon.pose(bird.svg, Pigeon.at.land((t - .55) / .45)); } }); },
    leave() { // off, up and over the top of the map
      if (!bird.el || !bird.on || !bird.el.isConnected) return; const b = bird.on, x0 = bird.x, y0 = bird.y, w = g.W; bird.on = null; b.perch = false; bird.act?.stop(); bird.jump = 0; if (still()) return bird.el.remove(); bird.side = x0 > w / 2 ? 1 : -1; b.squash.kick(3); const e = bird.el; bird.gone?.stop();
      bird.gone = tween(T.scene * .8, t => { bird.x = x0 + bird.side * t * t * 260; bird.y = y0 - (y0 + 90) * (t * .5 + t * t * .5); bird.put(); Pigeon.pose(bird.svg, { open: 1, beat: Pigeon.beat(t * T.scene * .8 / Pigeon.FLAP), lean: -22 }); if (t >= 1) e.remove(); });
    } };

  let trip = null; // the surprise under way
  // the cafe lights up under its feet, in the same frame it lands
  const touchDown = (b, last) => { b.lifted = !last; b.perch = last; b.size.set(last ? 25 : 19); b.big.v = Math.max(b.big.v, .62); b.big.vel = 5; b.big.go(1); springs.add(b.big); b.squash.kick(last ? 9 : 6.5); lay(); if (!last) setTimeout(() => { b.lifted = false; lay(); }, T.arrive); };
  let flown = 0; // the first time is a show; after that it is brisk
  async function surprise({ path = [], from = null, onHop, short } = {}) {
    await up; const stops = path.map(body).filter(Boolean); if (failed || !stops.length) return; skip(); const run = trip = { fast: false }, end = stops[stops.length - 1], brisk = short || flown++ > 0, most = brisk ? 2 : 4; if (stops.length > most) stops.splice(0, stops.length - most);
    S.before ||= stand(); S.lift = 0; S.path = new Set(stops.map(b => b.id)); walk.clear(); door.clear(); S.open = S.star = S.peek = null; hover(null); measure();
    const finish = () => { S.star = end.id; S.path = null; end.lifted = false; wash(end.t); };
    if (still()) { finish(); trip = null; end.perch = true; lay(); jump(holding([end], { maxZoom: 14.5 })); lay(); bird.make(); Pigeon.pose(bird.svg); bird.stand(end); onHop?.(end.id, stops.length - 1); return; }
    bird.make(); bird.gone?.stop(); const r = bird.rect;
    if (!(bird.on && bird.el.isConnected)) { bird.el.remove(); const p = from || { x: r.left + (cover.left + g.W - cover.right) / 2, y: r.bottom - 30 }; bird.grown = .45; bird.air(p.x, p.y + 14); } // small enough to come out of the button
    lay(); const R = room(), seen = stops.every(b => { const p = onScreen(b); return p.x > R.l - 20 && p.x < R.r + 20 && p.y > R.t && p.y < R.b; }), there = () => holding(stops, { maxZoom: 13.4, grow: { t: 40 } }), stay = seen && there().zoom < g.z + .4; if (!stay) travel(there, brisk ? T.scene * .8 : T.scene); // close enough to follow the hops
    const n = stops.length, hops = brisk ? [T.arrive * .8, T.arrive * .75] : [T.scene * .55, T.move * .85, T.move * .95].slice(0, n - 1).concat(T.arrive * .75); // each hop takes a little longer than the one before, like a wheel running down
    for (let i = 0; i < n; i++) {
      if (run.fast) i = n - 1; const b = stops[i], lastOne = i === n - 1, ms = run.fast ? T.change : hops[i], p = onScreen(b), d = Math.hypot(r.left + p.x - (bird.on ? r.left + bird.x : bird.x), r.top + p.y - (bird.on ? r.top + bird.y : bird.y));
      run.now = bird.fly(b, ms, { lift: clamp(d * .22, 16, 90) }); const ok = await run.now.done; if (trip !== run) return; if (!ok && run.fast && !lastOne) { i = n - 2; continue; }
      touchDown(b, lastOne); bird.stand(b); onHop?.(b.id, i); if (lastOne) { bird.play('land', T.arrive * .8).then(ok => ok && bird.on === b && bird.play('peck', T.arrive * 1.3)); break; }
      if (!run.fast) { const mull = !brisk && i === n - 2; run.now = mull ? tween(T.move * .75, t => Pigeon.pose(bird.svg, t < .4 ? Pigeon.at.land(t * 2.5) : Pigeon.at.look((t - .4) / .6))) : tween(T.quick * 1.25, t => Pigeon.pose(bird.svg, Pigeon.at.land(t))); bird.act?.stop(); await run.now.done; if (trip !== run) return; } // a heavy landing and a bob of the head at each, and a look around before the last
    }
    finish(); ringFrom(end, { color: css(end.color), hops: false, width: 14, ms: T.scene }); actor.play(end); lay(); await linger(run);
  }
  // the landing gets a moment to itself before the page opens over it, unless someone is in a hurry
  async function linger(run) { run.now = tween(run.fast ? T.quick : T.change, () => {}); await run.now.done; if (trip === run) trip = null; }
  function skip() { if (trip && !trip.fast) { trip.fast = true; trip.now?.stop(); } }
  async function throwDisc({ x, y, vx = 0, vy = 0 } = {}, candidates = []) { // vx, vy in pixels a millisecond, as pointer events give them
    await up; const list = candidates.map(body).filter(Boolean); if (failed || !list.length) return null; if (Math.hypot(vx, vy) > 30) { vx /= 1000; vy /= 1000; } skip(); const run = trip = { fast: false }; measure(); const r = bird.make() || bird.rect;
    const sx = clamp(x + vx * 280 - r.left, cover.left + 20, g.W - cover.right - 20), sy = clamp(y + vy * 280 - r.top, cover.top + 40, g.H - cover.bottom - 20); // where it would stop
    const inView = list.filter(b => { const p = onScreen(b); return p.x > cover.left + 10 && p.y > cover.top + 50 && p.x < g.W - cover.right - 10 && p.y < g.H - cover.bottom - 10; }), b = (inView.length ? inView : list).map(b => { const p = onScreen(b); return [Math.hypot(p.x - sx, p.y - sy), b]; }).sort((a, c) => a[0] - c[0])[0][1];
    S.before ||= stand(); S.lift = 0; walk.clear(); door.clear(); S.open = S.peek = S.star = null; S.path = new Set([b.id]); bird.gone?.stop(); bird.el.remove(); bird.air(x, y + 20); lay();
    if (!still()) { const p = onScreen(b), d = Math.hypot(p.x + r.left - x, p.y + r.top - y); run.now = bird.fly(b, clamp(420 + d * .75, 520, 1050), { lift: clamp(d * .12, 20, 60), throwBy: { vx, vy, spin: (vx < 0 ? -1 : 1) * (bird.side < 0 ? -1 : 1) * clamp(Math.hypot(vx, vy) / 2, .2, 1) } }); await run.now.done; if (trip !== run) return null; }
    bird.grown = 1; S.star = b.id; S.path = null; touchDown(b, true); bird.stand(b); bird.play('land', T.arrive).then(ok => ok && bird.on === b && bird.play('peck', T.arrive * 1.3)); wash(b.t); if (!still()) { ringFrom(b, { color: css(b.color), hops: false, width: 14, ms: T.scene }); actor.play(b); }
    await linger(run); return b.id;
  }

  /* ================================================================ 9. hands */
  let hooks = {}, aiming = false, hovering = null, hotWord = null;
  // what is under a finger or a pointer: the closest place, then a word
  function under(p, slack) {
    let best = null, bd = 1e9; const see = (id, x, y, r) => { const d = Math.hypot(x - p.x, y - p.y) - r; if (d < slack && d < bd) { bd = d; best = id; } };
    for (const b of order) if (b.sr && b.seen.v > .5) see(b.id, b.sx + b.off.x, b.sy + b.off.y, b.sr);
    for (const q of pointer.all.values()) if (q.box && p.x > q.box[0] && p.x < q.box[2] && p.y > q.box[1] && p.y < q.box[3]) return { id: q.b.id };
    if (!best) for (const b of order) if (b.name.v > .6 && b.sr) { const q = nameBox(b, b.side, b.sx + b.off.x, b.sy + b.off.y, b.sr); if (p.x > q[0] && p.x < q[2] && p.y > q[1] - 4 && p.y < q[3] + 4) return { id: b.id }; }
    if (!best && !S.lit && Math.max(crowdA.v, ramp(g.z, 13.6, 14.4)) > .5) for (const c of crowd) if (c.sx !== undefined) see(c.id, c.sx, c.sy, 3);
    if (best) return { id: best }; const w = words.find(w => w.box && p.x > w.box[0] && p.x < w.box[2] && p.y > w.box[1] && p.y < w.box[3]); return w ? { word: w } : {};
  }
  const cursor = c => { map.getCanvas().style.cursor = c; };
  const hoverable = matchMedia('(hover: hover)');
  const onMe = p => { if (!me.at || !me.drag) return false; const q = onScreen(me.at); return Math.abs(p.x - q.x) < 24 && p.y > q.y - 46 && p.y < q.y + 12; };
  function hands() {
    map.on('click', e => {
      if (trip) return skip(); if (aiming) return hooks.onDrop?.(pointAt(e.point.x, e.point.y)); if (me.justDragged) return void (me.justDragged = false);
      const u = under(e.point, hoverable.matches ? 6 : 20); if (u.word) return hooks.onPlace?.(u.word.name); hooks.onPick?.(u.id || null);
    });
    map.on('mousemove', e => {
      if (me.held || !hoverable.matches) return; if (aiming) { me.ghost = me.at ? null : e.point; me.up.go(1); return wake(); }
      if (map.isMoving() || trip) return; const u = under(e.point, 5), grab = onMe(e.point); point(grab ? null : u.id || null, u.word); cursor(grab ? 'grab' : u.id || u.word ? 'pointer' : '');
    });
    map.on('mouseout', () => { point(null, null); if (me.ghost) { me.ghost = null; wake(); } });
    // the pin can be picked up and put down somewhere else
    const lift = e => { if (!onMe(e.point) || (e.points && e.points.length > 1)) return; e.preventDefault(); me.held = onScreen(me.at); me.grip = { x: e.point.x - me.held.x, y: e.point.y - me.held.y }; me.up.go(1); cursor('grabbing'); };
    const carry = e => { if (!me.held) return; e.preventDefault(); me.held = { x: e.point.x - me.grip.x, y: e.point.y - me.grip.y }; me.moved = true; wake(); };
    const drop = () => { if (!me.held) return; const p = pointAt(me.held.x, me.held.y); me.at = spot(p); me.held = null; me.up.go(0); setTimeout(() => me.squash.kick(5), T.quick); cursor(''); if (me.moved) { me.justDragged = true; setTimeout(() => { me.justDragged = false; }, 50); lay(); hooks.onYouMoved?.(p); } me.moved = false; };
    map.on('mousedown', lift); map.on('touchstart', lift); map.on('mousemove', carry); map.on('touchmove', carry); map.on('mouseup', drop); map.on('touchend', drop); addEventListener('mouseup', drop);
    map.on('render', paint); map.on('moveend', () => { if (launching) return; ahead = null; if (!flight) for (const b of order) b.plan = null; measure(); lay(); }); map.on('rotate', turnArrow);
  }
  function point(id, word) {
    if (word !== hotWord) { hotWord?.hot.go(0); hotWord = word || null; hotWord?.hot.go(1); }
    if (id !== hovering) { hovering = id; hover(id); hooks.onHover?.(id); }
  }
  let upBtn; const turnArrow = () => upBtn.style.setProperty('--turn', `${UPTOWN - map.getBearing()}deg`);

  /* ================================================================ 10. the agreement */
  let isUp; const up = new Promise(r => isUp = r); // resolves when the map can be used, or has failed
  const fail = reason => { if (ready || failed) return; failed = true; isUp(); hooks.onFail?.(reason); };
  // resolves when the camera has arrived and springs have settled, or after a moment at most
  const settled = trip_ => Promise.all([trip_, tween(T.arrive, () => {}).done]).then(() => {});

  async function init(node, h = {}) {
    hooks = h; box = node; box.classList.add('atlas'); if (!window.maplibregl) return fail('library');
    try {
      const middle = holdHome(); map = new maplibregl.Map({ container: box, style: style(), ...middle, minZoom: 9.4, maxZoom: 18, maxBounds: [[-74.5, 40.4], [-73.4, 41.1]], transformCameraUpdate: steer, attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, rollEnabled: false, fadeDuration: T.change, renderWorldCopies: false, cancelPendingTileRequestsWhileZooming: false });
    } catch (e) { return fail('webgl'); }
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation(); map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
    over = el('canvas', 'atlas-over'); over.setAttribute('aria-hidden', 'true'); ctx = ctxOf(over); stage = el('div', 'atlas-stage'); actor.box = el('div', 'atlas-actor'); stage.append(actor.box);
    upBtn = el('button', 'atlas-up', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4M5.5 10.5 12 4l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Uptown</span>'); upBtn.type = 'button';
    const turned = () => Math.abs(map.getBearing()) > 1, say = () => { upBtn.setAttribute('aria-label', turned() ? 'Uptown is up. Turn the map to true north' : 'North is up. Turn uptown back up'); }; upBtn.onclick = () => { const b = turned() ? 0 : UPTOWN, u = (cover.left - cover.right) / 2, v = (cover.top - cover.bottom) / 2, r = b * Math.PI / 180, px = 512 * 2 ** map.getZoom(), m = map.unproject([g.W / 2 + u, g.H / 2 + v]), q = merc({ lon: m.lng, lat: m.lat }), c = unmerc({ x: q.x - (Math.cos(r) * u - Math.sin(r) * v) / px, y: q.y - (Math.sin(r) * u + Math.cos(r) * v) / px }); travel({ center: [c.lng, c.lat], zoom: map.getZoom(), bearing: b }).then(say); }; say(); turnArrow();
    map.getCanvasContainer().after(over, stage); box.append(upBtn); hands(); resize();
    const slow = setTimeout(() => fail('slow'), 12000); map.on('error', e => { if (!ready || e.sourceId === 'osm') { if (!map.isStyleLoaded()) fail('tiles'); } });
    const letters_ = Promise.race([Promise.all([document.fonts.load('700 14px Overpass'), document.fonts.load('400 14px Overpass')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    for (const c of CAFES) body(c.id); await Promise.all([letters_, new Promise(r => map.isStyleLoaded() ? r() : map.once('style.load', r)), loadPicture('train', 'train', '#ffffff', INK), ...loading]);
    clearTimeout(slow); if (failed) return; document.fonts.addEventListener?.('loadingdone', () => { letters.clear(); wake(); });
    letterGround(); gatherWords(); const shown = () => { box.classList.add('grounded'); own.at = -1e9; lay(); }; map.loaded() ? shown() : map.once('load', shown); setTimeout(shown, 2500); // the ground fades in under the dots, never tile by tile
    crowd = CITY.map(c => ({ id: c.id, ...spot(c) })); order = [...bodies.values()]; ready = true; measure(); isUp(); hooks.onReady?.();
  }
  // before the map exists: a view of the middle of the city that is close to where the first answers will be
  const holdHome = () => ({ center: [-73.963, 40.735], zoom: 11.2, bearing: UPTOWN });

  async function show(o = {}) {
    const mine = show.turn = (show.turn || 0) + 1; show.last = o; await up; if (failed || mine !== show.turn) return; resize(); if (!S.shown && !g.W) return; measure(); // hidden: resize() comes back here
    const first = !S.shown, wasTop = new Set(S.top), origin = o.origin ? { x: o.origin.x - box.getBoundingClientRect().left, y: o.origin.y - box.getBoundingClientRect().top } : { x: g.W / 2, y: g.H / 2 };
    if (o.results) S.results = new Set(o.results); if (o.top) S.top = [...o.top]; if (o.saved) S.saved = new Set(o.saved); if ('type' in o) S.type = o.type; if ('others' in o) S.others = o.others; S.found = new Set(o.found || []); S.shown = true;
    for (const id of [...S.results, ...S.found, ...S.saved]) body(id); findRoom(); crowdA.go(S.others ? 1 : 0);
    for (const b of bodies.values()) b.flag.go(S.saved.has(b.id) ? 1 : 0, first ? T.scene : 0);
    if (S.star && !S.open) { S.star = null; bird.leave(); } const type = TYPES.find(t => t.id === S.type) || null; if (!S.open) wash(type, T.quick);
    // a change runs outward from where you pressed
    const cam = o.frame && !S.open && !S.lit ? frameResults() : null; if (first && cam) jump(cam);
    const mid = first ? onScreen(spot({ lon: -73.985, lat: 40.742 })) : origin, reach = Math.max(g.W, g.H, 1);
    for (const b of bodies.values()) { const p = onScreen(b), d = Math.min(1, Math.hypot(p.x - mid.x, p.y - mid.y) / reach); b.wait = first ? 0 : d * T.change; if (first && !b.c.city && !S.top.includes(b.id)) b.seen.go(1, d * T.arrive * .9); }
    const now = performance.now(); S.top.forEach((id, i) => { const b = body(id); if (!b || wasTop.has(id) || S.open) return; const delay = (first ? T.move * .8 : T.quick) + i * T.stagger; b.big.go(1, delay); b.size.set(discSize(g.z)); b.mute = now + delay + T.change; b.wait = delay; if (first) b.seen.set(1); }); // the best ones turn from dot to disc where they stand
    const trip_ = cam && !first ? travel(frameResults) : null; lay(); for (const b of bodies.values()) b.wait = 0; await settled(trip_);
  }

  // while the page hides the map, a change only gets the ground ready; show() then plays it when the map comes into view
  async function prepare(o) {
    const mine = show.turn = (show.turn || 0) + 1; await up; if (failed || mine !== show.turn) return; resize(); if (!g.W) return; measure();
    const { results, top, found } = S; Object.assign(S, { results: new Set(o.results), top: o.top, found: new Set(o.found) }); const cam = o.frame && frameResults(); Object.assign(S, { results, top, found }); if (cam) jump(cam);
  }

  // the station may come as {name, lat, lon}, as Core.station gives it, or as a name. Its lines come from the data
  function stationFor(c, st) { if (st === null) return null; if (st === undefined) st = Core.station(c); if (!st) return null; if (typeof st === 'string') st = { name: st };
    const to = st.lat ? st : c, at = STATIONS.filter(s => s[2] === st.name).map(([lon, lat, , lines]) => ({ lon, lat, lines, name: st.name, walk: st.walk })).sort((a, b) => Core.miles(to, a) - Core.miles(to, b))[0]; return at || (st.lat ? st : null); }
  const holdDoor = (b, st) => { const near = [...S.near].map(body).filter(o => o && Core.miles(o.c, b.c) < .12), tight = g.W < 600; return holding([b, ...(st ? [spot(st)] : []), ...near], { maxZoom: 17, grow: tight ? { l: 20, r: 40, t: 70, b: 52 } /* room for the station's name */ : { l: 70, r: 100, t: 88, b: 30 } }); };
  const stationSpot = () => { const st = unmerc({ x: O.x + walk.from.x, y: O.y + walk.from.y }); return { lat: st.lat, lon: st.lng }; };
  // what can only be known once the ground is there: the building, its door, the corner and the way along the streets, all in their final state
  function finishDoor(id) { const all = async () => { if (S.open !== id || !g.W) return; measure(); door.look(true) || door.look(true); door.a.set(door.a.aim); if (walk.on) { await walk.route(); if (S.open !== id || !walk.on) return; measure(); walk.choose(); walk.pip.set(1); walk.plate.set(1); walk.t = 1; } lay(); }; map.once('idle', all); map.triggerRepaint(); }
  async function openCafe(id, { station, minutes, near = [], instant = false } = {}) {
    const mine = openCafe.turn = (openCafe.turn || 0) + 1; await up; const b = body(id); if (failed || !b || mine !== openCafe.turn) return; resize(); measure();
    S.before ||= stand(); if (bird.on && bird.on !== b) bird.leave(); S.star = null; S.peek = null; S.open = id; S.near = new Set(near.filter(n => n !== id)); S.near.forEach(body); S.lift = 0; hover(null); walk.clear(); wash(b.t); door.set(b);
    let st = stationFor(b.c, station); const mins = minutes ?? st?.walk ?? (st ? Words.minutes(Core.miles(b.c, st)) : 0); if (mins > 40) st = null; const there = () => holdDoor(b, st); S.lift = there().zoom > 14.6 ? 56 : 0;
    if (st) walk.set(st, b, mins); if (instant || still()) { jump(there()); b.name.set(1); lay(); finishDoor(id); return; }
    const go = travel(there, T.scene, b); b.squash.kick(4); if (st) return void await Promise.all([go, walk.go(T.scene)]);
    await go; for (let tries = 20; openCafe.turn === mine && S.open === id && tries--;) { measure(); if (!map.isMoving() && door.look()) break; await tween(door.streets && !door.seen ? 1 : 80, () => {}).done; } if (openCafe.turn === mine && S.open === id) { if (!door.seen) { measure(); door.last(); } actor.play(b); }
  }
  async function close() {
    openCafe.turn = (openCafe.turn || 0) + 1; await up; if (failed) return; const was = S.before, left = body(S.open || S.star); S.open = S.star = S.peek = null; S.near = new Set(); S.before = null; S.lift = 0; walk.clear(); door.clear(); actor.end(); bird.leave(); wash(TYPES.find(t => t.id === S.type) || null); measure(); const trip_ = was ? travel(() => back(was), T.scene * .7, left) : null; lay(); await settled(trip_);
  }
  async function replayWalk() { await up; const b = S.open && body(S.open); if (failed || !b || !walk.on) return; const st = stationSpot(); await Promise.all([travel(() => holdDoor(b, st), T.arrive, b), walk.go(T.arrive)]); }

  /* ---- the quiz: only the cafes that still fit stay lit. The others go out one after another, the furthest first, and come back the same way.
     ids: who stays lit, or null when the quiz is over. near: {lat, lon}, where you are. type: whose colour takes the stage */
  async function lit(ids, { near = null, type, frame = true } = {}) {
    const mine = lit.turn = (lit.turn || 0) + 1; await up; if (failed || mine !== lit.turn || (!ids && !S.lit)) return; if (!ids && !g.W) resize();
    if (!ids && !box.clientWidth) { S.lit = null; S.star = null; S.before = null; S.refit = true; quiz.set(0); for (const b of bodies.values()) b.lit.set(S.results.has(b.id) ? 1 : 0); wash(TYPES.find(t => t.id === S.type) || null); return; } // over, and the list already covers the map: it is framed again when it is next seen
    resize(); if (!g.W) return; measure();
    const over_ = !ids; let trip_ = null; if (type !== undefined && !S.open) wash(TYPES.find(t => t.id === type) || null, T.quick);
    if (over_) { S.lit = null; S.star = null; quiz.go(0, T.change); findRoom(); if (!S.open) { wash(TYPES.find(t => t.id === S.type) || null); if (S.before) { const was = S.before; S.before = null; trip_ = travel(g.W < 600 ? frameResults : () => back(was)); } } }
    const now = over_ ? S.results : new Set(ids), all = [...bodies.values()].filter(b => !b.c.city || now.has(b.id)), stay = [...now].map(body).filter(Boolean), at = near ? spot(near) : stay.length ? { x: stay.reduce((s, b) => s + b.x, 0) / stay.length, y: stay.reduce((s, b) => s + b.y, 0) / stay.length } : { x: 0, y: 0 };
    const change = all.filter(b => now.has(b.id) !== (b.lit.aim > .5)).map(b => ({ b, on: now.has(b.id), d: Math.hypot(b.x - at.x, b.y - at.y) })).sort((a, b) => a.on ? a.d - b.d : b.d - a.d); change.forEach(({ b }, i) => { b.wait = i / Math.max(8, change.length) * T.arrive * .8; });
    if (!over_) {
      const one = stay.length === 1 ? stay[0] : null; S.before ||= stand(); S.lit = now; S.star = null; S.peek = null; findRoom(); quiz.go(1);
      const spread_ = () => { const cut = k => stay.map(b => b[k]).sort((a, b) => a - b), xs = cut('x'), ys = cut('y'), i = stay.length > 16 ? Math.floor(stay.length * .09) : 0, j = stay.length - 1 - i, pts = stay.filter(b => b.x >= xs[i] && b.x <= xs[j] && b.y >= ys[i] && b.y <= ys[j]); return holding([...(pts.length ? pts : stay), ...(near ? [spot(near)] : [])], { maxZoom: one ? 14.4 : 14 }); };
      if (frame && !S.open && stay.length) trip_ = travel(spread_, T.scene, one);
      if (one && !S.open) setTimeout(() => { if (mine !== lit.turn || S.open) return; S.star = one.id; one.size.set(25); one.big.go(1); leap(one, 34, { drop: true, ms: T.change, hit: 8 }).then(() => { if (mine === lit.turn && !still()) { ringFrom(one, { color: css(one.color), hops: false, width: 14, ms: T.scene }); actor.play(one); } }); lay(); }, still() ? 0 : Math.min(T.arrive * .7, T.scene));
    }
    lay(); for (const b of bodies.values()) b.wait = 0; await settled(trip_);
  }
  // one cafe held up while a card about it lies on the map (phones)
  async function peek(id) {
    await up; if (failed) return; const b = id && body(id); S.peek = b ? id : null; if (b) { b.squash.kick(4); actor.play(b); } lay(); if (!b) return;
    const p = onScreen(b), R = room(), low = R.b - 64, /* clear of the Uptown button, which stands on the card */ dx = p.x < R.l + 10 ? p.x - R.l - 10 : p.x > R.r - 40 ? p.x - R.r + 40 : 0, dy = p.y < R.t ? p.y - R.t : p.y > low ? p.y - low : 0; if (dx || dy) { const c = map.unproject([g.W / 2 + dx, g.H / 2 + dy]); await travel({ center: [c.lng, c.lat] }, T.arrive); }
  }
  function hover(id) { if (!ready || S.hot === (id || null)) return; S.hot = id || null; const b = id && body(id); measure(); clearTimeout(hover.ask); if (b && !S.open && g.W) hover.ask = setTimeout(() => { if (S.hot === id && !flight) fetchAhead(seenFrom(holdDoor(b, stationFor(b.c)))); }, T.quick); // the ground around it is asked for before you press
    if (b) { if (b.c.city) b.seen.go(1); if (id !== hero()) b.squash.kick(3); actor.play(b); } else if (actor.of && actor.of.id !== hero()) actor.end(); lay(); }
  async function you(p) {
    const isNew = p && !me.at; me.at = p ? spot(p) : null; me.label = p?.label || ''; me.drag = p?.drag !== false; me.ghost = null; await up; if (failed) return; measure(); if (!p) { me.a.set(0); lay(); return; }
    if (isNew) { me.a.set(0).go(1); me.up.set(0); me.fallRun?.stop(); me.fallRun = tween(T.change, t => { me.fall = 46 * (1 - t * t); }); me.fallRun.done.then(() => me.squash.kick(8)); }
    lay(); if (!p.ring) return; await tween(T.change, () => {}).done; if (flight) await tween(T.scene * .45, () => {}).done; during(ahead || g, () => ringFrom(me.at)); await tween(T.scene, () => {}).done;
  }
  function aim(on) { aiming = !!on; if (!map) return; box.classList.toggle('aiming', aiming); if (!aiming) { me.ghost = null; me.up.go(0); } point(null, null); cursor(aiming ? 'crosshair' : ''); wake(); }
  function flag(id, on) { on ? S.saved.add(id) : S.saved.delete(id); if (!ready) return; const b = body(id); if (!b) return; b.flag.go(on ? 1 : 0); if (on) b.flag.kick(9); if (on && b.big.v > .5) b.squash.kick(3); lay(); }
  function resize() {
    if (!map) return; g.W = box.clientWidth; g.H = box.clientHeight; dpr = Math.min(3, Math.max(1, devicePixelRatio || 1)); const w = Math.round(g.W * dpr), h = Math.round(g.H * dpr); if (over.width === w && over.height === h) return; map.resize();
    over.width = w; over.height = h; letters.clear(); if (!ready || !g.W) return; measure();
    if (!S.shown && show.last) return void show(show.last); // it was hidden until now
    if (S.refit) { S.refit = false; const b = S.open && body(S.open), cam = b ? holdDoor(b, walk.on ? stationSpot() : null) : frameResults(); if (cam) jump(cam); if (b) finishDoor(b.id); }
    lay(); paint();
  }
  // the page says once how much of the map it covers, a number for the panel on the left or all four sides, and the middle glides there with the
  // panel. When something else is about to move the camera, or is moving it, that trip simply ends in the new place
  function padding(p = 0) {
    const to = { top: 0, right: 0, bottom: 0, left: 0, ...(typeof p === 'number' ? { left: p } : p) }, aside = to.left !== cover.left || to.right !== cover.right; if (!aside && to.top === cover.top && to.bottom === cover.bottom) return; if (!aside) own.at = -1e9; Object.assign(cover, to); for (const k in cover) box?.style.setProperty('--cover-' + k, cover[k] + 'px');
    if (!ready || !g.W) return; const now = trips; if (!aside) { lay(); return; }
    requestAnimationFrame(() => {
      if (trips !== now || !g.W) return; if (goal) { const { to, about, end } = goal; return void travel(typeof to === 'function' ? to : slid(to, middleMoved()), Math.max(T.arrive, end - performance.now()), about); }
      measure(); const dx = middleMoved(); if (dx && S.shown) travel(slid(camera(), dx), T.arrive, null, settle); else { stood.left = cover.left; stood.right = cover.right; lay(); }
    });
  }
  const middleMoved = () => (cover.left - cover.right - stood.left + stood.right) / 2;
  const screen = id => { const b = ready && g.W ? body(id) : null; if (!b) return null; measure(); const p = onScreen(b), r = box.getBoundingClientRect(); return { x: r.left + p.x + b.off.x, y: r.top + p.y + b.off.y, r: b.sr, seen: p.x > cover.left && p.y > cover.top && p.x < g.W - cover.right && p.y < g.H - cover.bottom }; };
  const zoom = by => { if (!ready) return; const z = clamp(map.getZoom() + by, 9.4, 18), k = 2 ** (map.getZoom() - z), u = (cover.left + g.W - cover.right) / 2, v = (cover.top + g.H - cover.bottom) / 2, c = map.unproject([u + (g.W / 2 - u) * k, v + (g.H / 2 - v) * k]); travel({ center: [c.lng, c.lat], zoom: z }, T.move * 1.2); }; // into the middle of what you can see

  return { init, show, prepare, open: openCafe, close, replayWalk, peek, hover, you, aim, flag, lit, surprise, skip, throwDisc, screen, resize, zoom, padding, get map() { return map; } };
})();
