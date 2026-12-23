// The map. Near monochrome; the vibe colour owns the water and the full pins. Exposes window.Atlas.
window.Atlas = (() => {
  'use strict'; // no glyphs url in the style: MapLibre then draws labels in the page's own typeface ('Bold' in a font list only sets the weight)
  const mix = (hex, k) => { const n = parseInt(hex.slice(1), 16); // k = share of colour, rest white
    return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(255 + (v - 255) * k).toString(16).padStart(2, '0')).join(''); };
  const sea = c => ['interpolate', ['linear'], ['zoom'], 9, mix(c, .17), 12.5, mix(c, .27)]; // paler when there is a lot of it
  const NONE = { type: 'FeatureCollection', features: [] }, soft = { duration: 450 };
  const pt = (c, p) => ({ type: 'Feature', properties: { id: c.id, name: c.name, ...p }, geometry: { type: 'Point', coordinates: [c.lon, c.lat] } });
  const road = (id, classes, color, w, min = 0) => ({ id, type: 'line', source: 'osm', 'source-layer': 'transportation', minzoom: min,
    filter: ['all', ['in', ['get', 'class'], ['literal', classes]], ['!=', ['get', 'brunnel'], 'tunnel']], layout: { 'line-cap': 'round', 'line-join': 'round' },
    paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.6], ['zoom'], ...w] } });
  const style = color => ({ version: 8, transition: soft,
    sources: { osm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }, cafes: { type: 'geojson', data: NONE, promoteId: 'id' }, city: { type: 'geojson', data: NONE } },
    layers: [
      { id: 'land', type: 'background', paint: { 'background-color': '#ffffff' } },
      { id: 'park', type: 'fill', source: 'osm', 'source-layer': 'park', paint: { 'fill-color': mix(color, .15), 'fill-color-transition': soft } },
      { id: 'green', type: 'fill', source: 'osm', 'source-layer': 'landcover', filter: ['in', ['get', 'class'], ['literal', ['grass', 'wood']]], paint: { 'fill-color': mix(color, .15), 'fill-color-transition': soft } },
      { id: 'building', type: 'fill', source: 'osm', 'source-layer': 'building', minzoom: 14.5, paint: { 'fill-color': '#f5f5f4' } },
      road('minor', ['minor', 'service'], '#ececea', [12, .4, 15, 2.4, 18, 12], 12.3),
      road('mid', ['secondary', 'tertiary'], '#e4e4e2', [10, .4, 14, 2.4, 18, 16], 10.5),
      road('main', ['motorway', 'trunk', 'primary'], '#dbdbd8', [8, .5, 12, 1.4, 15, 4.5, 18, 20]),
      { id: 'water', type: 'fill', source: 'osm', 'source-layer': 'water', paint: { 'fill-color': sea(color), 'fill-color-transition': soft } },
      { id: 'street', type: 'symbol', source: 'osm', 'source-layer': 'transportation_name', minzoom: 14, layout: { 'symbol-placement': 'line', 'text-field': ['get', 'name'],
        'text-font': ['Schibsted Grotesk'], 'text-size': 12.5, 'symbol-spacing': 340 }, paint: { 'text-color': '#8a8a86', 'text-halo-color': '#fff', 'text-halo-width': 1.6 } },
      { id: 'city', type: 'circle', source: 'city', layout: { visibility: 'none' }, paint: { 'circle-color': '#b9b9b5', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 1.1, 14, 2.6, 17, 5] } },
      { id: 'off', type: 'circle', source: 'cafes', filter: ['!', ['get', 'on']], paint: { 'circle-color': '#c4c4c0', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 1.8, 14, 3.2, 17, 6] } },
      { id: 'on', type: 'circle', source: 'cafes', filter: ['get', 'on'], paint: { 'circle-color': '#111', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, ['case', ['boolean', ['feature-state', 'hot'], false], 7, 3], 14, ['case', ['boolean', ['feature-state', 'hot'], false], 9, 5.5], 17, 8] } },
      { id: 'kept', type: 'symbol', source: 'cafes', filter: ['get', 'saved'], layout: { 'icon-image': 'star', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, .62, 14, 1] } },
      { id: 'name', type: 'symbol', source: 'cafes', minzoom: 14.6, filter: ['get', 'on'], layout: { 'text-field': ['get', 'name'], 'text-font': ['Bold', 'Schibsted Grotesk'], 'text-size': 14, 'text-anchor': 'left', 'text-offset': [.9, 0],
        'text-max-width': 9, 'text-justify': 'left' }, paint: { 'text-color': '#111', 'text-halo-color': '#fff', 'text-halo-width': 2 } }
    ] });
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  // a full pin is a comma: the round head carries the number, the tail touches the door
  const comma = '<svg viewBox="0 0 34 46" aria-hidden="true"><path d="M17 0a17 17 0 1 0 2.6 33.8C18.6 38.6 15.4 42.4 9.4 45.6 24 43.6 34 33.4 34 17A17 17 0 0 0 17 0z"/></svg>';
  let map, ready = false, hooks = {}, pins = [], extra = [], places = [], last = { all: [], on: new Set(), saved: new Set() }, hot = null, tip, slowT;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const when = f => ready ? f() : map && map.once('load', f);

  function init(opts) {
    hooks = opts;
    if (!window.maplibregl) return hooks.fail();
    try {
      map = new maplibregl.Map({ container: 'canvas', style: style(opts.color), center: [-73.955, 40.727], zoom: 10.6, minZoom: 8.6, maxZoom: 18, attributionControl: false,
        maxBounds: [[-75.1, 40.1], [-72.9, 41.3]], dragRotate: false, pitchWithRotate: false, touchPitch: false });
    } catch (e) { return hooks.fail(); }
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');
    slowT = setTimeout(() => ready || hooks.fail(), 12000);
    map.on('load', () => { ready = true; clearTimeout(slowT); addStar(); paintDots(); map.getSource('city').setData({ type: 'FeatureCollection', features: CITY.map(c => pt(c)) }); layLabels(); hooks.ready(); });
    map.on('move', layLabels);
    map.on('click', e => {
      if (hooks.dropping()) return hooks.drop({ lat: e.lngLat.lat, lon: e.lngLat.lng });
      const r = 14, f = ready && map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['kept', 'on', 'off', 'city'] });
      if (f && f.length) { const near = f.map(x => [Math.hypot(...['x', 'y'].map(k => map.project(x.geometry.coordinates)[k] - e.point[k])) + (x.layer.id === 'city' ? 9 : 0), x]).sort((a, b) => a[0] - b[0])[0][1]; hooks.pick(near.properties.id); }
      else hooks.pick(null);
    });
    map.on('mousemove', e => { if (!ready) return; const r = 5, f = map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ['kept', 'on', 'off', 'city'] })[0];
      map.getCanvas().style.cursor = hooks.dropping() ? 'crosshair' : f ? 'pointer' : ''; hooks.hover(f ? f.properties.id : null); });
    map.on('mouseout', () => hooks.hover(null));
    // places are words on the map; tapping one puts it in the sentence
    for (const p of opts.places) { const b = el('button', 'place ' + p.kind, p.name); b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-label', p.name); b.onclick = e => { e.stopPropagation(); hooks.dropping() ? hooks.drop({ lat: p.lat, lon: p.lon }) : hooks.place(p); };
      p.el = b; p.mark = new maplibregl.Marker({ element: b, anchor: 'center', offset: [0, p.kind === 'hood' ? -15 : 0] }).setLngLat([p.lon, p.lat]).addTo(map); }
    places = opts.places;
  }
  function addStar() { const s = 52, c = el('canvas'); c.width = c.height = s; const g = c.getContext('2d'); g.translate(26, 26); g.lineCap = 'butt';
    for (const [w, col, len] of [[17, '#fff', 24], [8, '#111', 20]]) { g.strokeStyle = col; g.lineWidth = w; for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI / 3; g.beginPath(); g.moveTo(-Math.cos(a) * len, -Math.sin(a) * len); g.lineTo(Math.cos(a) * len, Math.sin(a) * len); g.stroke(); } }
    map.addImage('star', g.getImageData(0, 0, s, s), { pixelRatio: 2 }); }
  function paintDots() { if (ready) map.getSource('cafes').setData({ type: 'FeatureCollection', features: last.all.map(c => pt(c, { on: last.on.has(c.id), saved: last.saved.has(c.id) })) }); }
  // keep words from colliding: chosen place, then boroughs or neighbourhoods by how many cafes they hold
  function layLabels() {
    if (!map) return; const z = map.getZoom(), W = map.getContainer().clientWidth, H = map.getContainer().clientHeight, o = map.getContainer().getBoundingClientRect();
    // the map's own words, buttons and credit line come first
    const used = [...document.querySelectorAll('.maplibregl-ctrl-group, .maplibregl-ctrl-attrib, #cityon, #grow span')].map(e => e.getBoundingClientRect()).filter(r => r.width).map(r => [r.left - o.left, r.top - o.top, r.right - o.left, r.bottom - o.top]);
    const hit = b => used.some(u => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]);
    for (const p of pins) { const q = map.project(p.getLngLat()); used.push([q.x - 24, q.y - 50, q.x + 26, q.y + 4]); }
    for (const p of extra) { const q = map.project(p.getLngLat()), t = p.getElement().querySelector('span'); used.push([q.x - 12, q.y - 11, q.x + 14 + (t ? t.offsetWidth : 0), q.y + 11]); }
    const words = list => { for (const p of list) { let show = p.on || (p.kind === 'boro' ? z < 11.3 : z >= 11.3 && z < 15.6);
      if (show) { const q = map.project([p.lon, p.lat]); if (p.kind === 'hood') q.y -= 15; const w = (p.kind === 'boro' ? 5.4 : 4.2) * p.name.length + 8, b = [q.x - w, q.y - 15, q.x + w, q.y + 15];
        if (q.x < 0 || q.y < 0 || q.x > W || q.y > H || (hit(b) && !p.on)) show = false; else used.push(b); }
      p.el.classList.toggle('show', show); } };
    words(places.filter(p => p.on || p.kind === 'boro'));
    for (const p of pins) { const t = p.getElement().querySelector('span'); if (!t) continue; const q = map.project(p.getLngLat()), w = t.offsetWidth + 6; let show = false;
      for (const left of [false, true]) { const x = left ? q.x - 22 - w : q.x + 30, b = [x, q.y - 44, x + w, q.y - 14]; if (!hit(b) && b[0] > 4 && b[2] < W - 4) { p.getElement().classList.toggle('left', left); used.push(b); show = true; break; } }
      t.style.visibility = show ? '' : 'hidden'; }
    words(places.filter(p => !p.on && p.kind !== 'boro'));
  }
  const pinAt = (c, label, big) => { const b = el('button', 'pin' + (big ? ' big' : '')); b.type = 'button'; b.innerHTML = comma; b.setAttribute('aria-label', c.name); b.dataset.id = c.id;
    const n = el('b', '', label); b.append(n, el('span', '', c.name)); b.onclick = e => { e.stopPropagation(); hooks.dropping() ? hooks.drop({ lat: c.lat, lon: c.lon }) : hooks.pick(c.id); };
    b.onmouseenter = () => hooks.hover(c.id); b.onmouseleave = () => hooks.hover(null);
    return new maplibregl.Marker({ element: b, anchor: 'bottom', offset: [8, 0] }).setLngLat([c.lon, c.lat]).addTo(map); };
  const wipe = () => { [...pins, ...extra].forEach(m => m.remove()); pins = []; extra = []; };
  function show({ all, on, saved, answers, from, color, place }) {
    if (!map) return; last = { all, on: new Set(on.map(c => c.id)), saved }; paintDots(); wipe(); pins = answers.map((c, i) => pinAt(c, i + 1)); if (from) extra.push(spot(from, 'you'));
    for (const p of places) { p.on = place === p.name; p.el.classList.toggle('on', p.on); } places.sort((a, b) => b.on - a.on || b.n - a.n); tint(color); unname(answers); layLabels(); }
  function one(c, { all, on, saved, color, station, from }) { if (!map) return; last = { all, on: new Set(on.map(x => x.id)), saved }; paintDots(); wipe(); pins = [pinAt(c, '', true)]; if (station) extra.push(spot(station, 'stop', station.name)); if (from) extra.push(spot(from, 'you')); tint(color); unname([c]); layLabels(); }
  function spot(p, cls, text) { const e = el('div', 'spot ' + cls); e.append(el('i')); if (text) e.append(el('span', '', text)); return new maplibregl.Marker({ element: e, anchor: 'center' }).setLngLat([p.lon, p.lat]).addTo(map); }
  const tint = color => when(() => { map.setPaintProperty('water', 'fill-color', sea(color)); for (const l of ['park', 'green']) map.setPaintProperty(l, 'fill-color', mix(color, .15)); });
  const unname = list => when(() => map.setFilter('name', ['all', ['get', 'on'], ['!', ['in', ['get', 'id'], ['literal', list.map(c => c.id)]]]])); // pins carry their own names
  function fit(points, pad = 60, maxZoom = 14.2, under = 0) { if (!map || !points.length) return; const b = new maplibregl.LngLatBounds(); points.forEach(p => b.extend([p.lon, p.lat])); map.resize();
    const { clientWidth: w, clientHeight: h } = map.getContainer(); if (w < 50 || h < 50) return; const k = Math.min(pad, h / 4.5, w / 5);
    map.fitBounds(b, { padding: { top: k + Math.min(34, h / 8) + under, bottom: k, left: k, right: k + (h > 400 ? 34 : 0) }, maxZoom, duration: still() ? 0 : 700 }); }
  function glow(id) { if (!map || hot === id) return; if (ready && hot) map.setFeatureState({ source: 'cafes', id: hot }, { hot: false }); hot = id; if (ready && id) map.setFeatureState({ source: 'cafes', id }, { hot: true });
    for (const p of pins) p.getElement().classList.toggle('hot', p.getElement().dataset.id === id);
    if (tip) { tip.remove(); tip = null; } const c = id && Core.byId[id]; if (c && !pins.some(p => p.getElement().dataset.id === id)) tip = new maplibregl.Marker({ element: el('div', 'tip', c.name), anchor: 'bottom', offset: [0, -13] }).setLngLat([c.lon, c.lat]).addTo(map); }
  return { init, show, one, fit, glow, tint, mix, resize: () => map && map.resize(), city: on => when(() => map.setLayoutProperty('city', 'visibility', on ? 'visible' : 'none')),
    ease: (c, zoom) => { if (map) { map.resize(); map.easeTo({ center: [c.lon, c.lat], zoom: Math.max(map.getZoom(), zoom), duration: still() ? 0 : 600 }); } }, get map() { return map; } };
})();
