// Map layer: a real street map with a pin for every cafe. Leaflet draws the pins; MapLibre draws the streets underneath from
// OpenFreeMap (no key needed). If that cannot load or the browser has no WebGL, plain OpenStreetMap tiles are used instead.
(function () {
  'use strict';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const CDN = 'https://cdn.jsdelivr.net/npm/';
  const script = (path, integrity) => new Promise((ok, bad) => document.head.append(Object.assign(document.createElement('script'), { src: CDN + path, integrity, crossOrigin: 'anonymous', onload: ok, onerror: bad })));
  // loaded after the page is up, so the list and pins never wait for it
  const loadVector = () => script('maplibre-gl@5.24.2/dist/maplibre-gl.js', 'sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF')
    .then(() => script('@maplibre/maplibre-gl-leaflet@0.1.4/leaflet-maplibre-gl.js', 'sha384-tXYNKOHx4T02jMP7YYCtBxPIv1B5gaA5mcVPBzqMp6d7VzWzxJgI2aWF/nJLrQdS'));
  window.CafeMap = function (root, opts) {
    const stub = { setMarkers() {}, select() {}, hover() {}, setSpot() {}, setPick() {}, fit() {}, setRoute() {}, setStyle() {}, locate(cb) { cb(null, 'failed'); }, getView() { return null; }, setView() {} };
    if (!window.L) { root.querySelector('#leaf').append(el('p', 'mapfail', 'The map could not load. Check your internet connection and reload. The list still works.')); return stub; }
    const map = L.map(root.querySelector('#leaf'), { zoomControl: false, preferCanvas: true, minZoom: 10, maxZoom: 19, zoomSnap: 0.5,
      maxBounds: [[40.3, -74.5], [41.1, -73.45]], maxBoundsViscosity: 0.7 }).setView([40.72, -73.95], 11);
    L.control.zoom({ position: 'topright' }).addTo(map);
    L.control.scale({ imperial: true, metric: false, position: 'bottomright' }).addTo(map);
    const OSM = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    const ATTR = '<a href="https://openfreemap.org">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/">OpenMapTiles</a> ' + OSM;
    const STYLES = { bright: 'https://tiles.openfreemap.org/styles/bright', night: 'https://tiles.openfreemap.org/styles/fiord' };
    // quieter streets, so the cafe pins stand out: no shop, bus stop or road number symbols, and paler main roads
    const PALE = { '#e9ac77': '#ddd2c2', '#fc8': '#fbe3bd', '#fea': '#fff7e0' };
    const quiet = (prev, next) => ({ ...next, layers: next.layers.filter(l => !/^poi_r|shield/.test(l.id)).map(l => {
      if (l.id === 'poi_transit') return { ...l, filter: ['all', l.filter, ['!=', ['get', 'class'], 'bus']] };
      const c = l.paint && l.paint['line-color']; return PALE[c] ? { ...l, paint: { ...l.paint, 'line-color': PALE[c] } } : l;
    }) });
    let style = '', base = null, gl = null;
    function setStyle(s) { style = STYLES[s] ? s : 'bright'; root.dataset.style = style; if (gl) gl.setStyle(STYLES[style], { diff: false, transformStyle: quiet }); }
    function plainTiles() {
      if (root.dataset.base === 'plain') return;
      if (base) { try { base.remove(); } catch (e) { /* it never finished loading */ } }
      gl = null; root.dataset.base = 'plain';
      base = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: OSM }).addTo(map);
    }
    loadVector().then(() => {
      base = L.maplibreGL({ attributionControl: { customAttribution: ATTR } }).addTo(map);
      gl = base.getMaplibreMap();
      let styled = false;
      gl.on('style.load', () => { styled = true; root.dataset.base = 'streets'; });
      gl.on('error', () => { if (!styled) plainTiles(); });
      setStyle(style);
    }).catch(plainTiles);
    setStyle(opts.style || 'bright');
    const cityLayer = L.layerGroup().addTo(map), routeLayer = L.layerGroup().addTo(map), starLayer = L.layerGroup().addTo(map), topLayer = L.layerGroup().addTo(map);
    const pins = new Map(); // id -> { tier, mk, s, key, m }: pins are kept and updated, because rebuilding 2,200 of them on every keystroke is slow
    let pick = false, spotM = null, selM = null, hov = null;
    const tip = m => { const t = el('span', 'tipin'); t.append(el('b', null, m.name)); if (m.sub) t.append(el('small', null, m.sub + (m.rt ? ' · ★ ' + m.rt.toFixed(1) : ''))); return t; };

    map.on('click', e => { if (pick) opts.onPick && opts.onPick(e.latlng.lng, e.latlng.lat); });
    const zoomClass = () => { root.classList.toggle('z15', map.getZoom() >= 15); root.classList.toggle('z13', map.getZoom() >= 13); };
    map.on('zoomend', zoomClass); zoomClass();
    new ResizeObserver(() => map.invalidateSize()).observe(root);

    const tipFor = id => () => tip(pins.get(id).m);
    function dotPin(m) {
      const mk = L.circleMarker([m.lat, m.lon], { radius: m.tier === 2 ? 4.5 : 3.5, color: '#ffffff', weight: 1, fillOpacity: 0.95 })
        .bindTooltip(tipFor(m.id), { direction: 'top', offset: [0, -4] }).on('click', () => opts.onSelect && opts.onSelect(m.id));
      return { mk, layer: cityLayer };
    }
    function starPin(m) {
      const s = el('span'); s.append(el('i', null, m.icon), el('b', null, m.name));
      const mk = L.marker([m.lat, m.lon], { icon: L.divIcon({ className: 'starwrap', iconSize: [0, 0], html: s }), title: '', alt: m.name, keyboard: false })
        .bindTooltip(tipFor(m.id), { direction: 'top', offset: [0, -18] })
        .on('click', () => opts.onSelect && opts.onSelect(m.id))
        .on('mouseover', () => opts.onHover && opts.onHover(m.id)).on('mouseout', () => opts.onHover && opts.onHover(null));
      return { mk, s, layer: starLayer };
    }
    function paint({ mk, s, m }) {
      if (!s) return mk.setStyle({ fillColor: m.saved ? '#e0a400' : m.tier === 2 ? '#51629c' : '#9aa5c4' });
      s.className = 'star g-' + m.g + (m.dim ? ' dim' : '') + (m.saved ? ' saved' : '') + (m.lvl > 1 ? ' great' : '') + (hov === m.id ? ' hov' : '');
      mk.setZIndexOffset(m.dim ? 0 : m.lvl > 1 ? 600 : 300);
      mk.getTooltip().options.offset = L.point(0, m.dim ? -6 : -18);
    }

    return {
      setMarkers(list) {
        const keep = new Set();
        for (const m of list) {
          keep.add(m.id);
          const key = [m.saved, m.dim, m.lvl].join(), old = pins.get(m.id);
          if (old) { old.m = m; if (old.key !== key) { old.key = key; paint(old); } if (!old.layer.hasLayer(old.mk)) old.layer.addLayer(old.mk); continue; }
          const pin = m.tier > 1 ? dotPin(m) : starPin(m);
          pin.key = key; pin.m = m; pins.set(m.id, pin); paint(pin); pin.layer.addLayer(pin.mk);
        }
        for (const [id, pin] of pins) if (!keep.has(id) && pin.layer.hasLayer(pin.mk)) pin.layer.removeLayer(pin.mk);
      },
      select(m, fly) {
        if (selM) { selM.remove(); selM = null; }
        if (!m) return;
        selM = L.marker([m.lat, m.lon], { icon: L.divIcon({ className: 'starwrap', iconSize: [0, 0], html: el('span', 'selring') }), interactive: false, zIndexOffset: 900 }).addTo(topLayer);
        if (fly !== false) map.flyTo([m.lat, m.lon], Math.max(map.getZoom(), 16), { duration: 0.7 });
      },
      hover(id) { const star = i => { const p = i && pins.get(i); return p && p.s; }; if (star(hov)) star(hov).classList.remove('hov'); hov = id; if (star(id)) star(id).classList.add('hov'); },
      setSpot(lon, lat) {
        if (spotM) { spotM.remove(); spotM = null; }
        if (lon != null) spotM = L.marker([lat, lon], { icon: L.divIcon({ className: 'starwrap', iconSize: [0, 0], html: el('span', 'mypin', 'You') }), interactive: false, zIndexOffset: 800 }).addTo(topLayer);
      },
      setPick(on) { pick = !!on; root.classList.toggle('pick', pick); },
      setRoute(list) {
        routeLayer.clearLayers();
        if (!list || list.length < 2) return;
        L.polyline(list.map(p => [p.lat, p.lon]), { color: '#e0a400', weight: 4, dashArray: '2 9', lineCap: 'round' }).addTo(routeLayer);
        list.forEach((p, i) => L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'starwrap', iconSize: [0, 0], html: el('span', 'stopnum', String(i + 1)) }), interactive: false, zIndexOffset: 700 }).addTo(routeLayer));
      },
      fit(list, animate) {
        if (!list || !list.length) return;
        const b = L.latLngBounds(list.map(m => [m.lat, m.lon])).pad(0.08);
        if (animate === false) map.fitBounds(b, { maxZoom: 15 }); else map.flyToBounds(b, { maxZoom: 15, duration: 0.7 });
      },
      setStyle,
      // calls back with [lon, lat], or null and the reason: 'denied', 'failed' or 'away' (not in or near the city)
      locate(cb) {
        if (!navigator.geolocation) return cb(null, 'failed');
        navigator.geolocation.getCurrentPosition(p => { const at = [p.coords.latitude, p.coords.longitude]; if (map.options.maxBounds.contains(at)) cb([at[1], at[0]]); else cb(null, 'away'); },
          e => cb(null, e.code === 1 ? 'denied' : 'failed'), { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
      },
      flyTo(lon, lat, z) { map.flyTo([lat, lon], z || 15, { duration: 0.7 }); },
      getView() { const c = map.getCenter(); return { lon: c.lng, lat: c.lat, z: map.getZoom() }; },
      setView(v) { if (v && v.lat) map.setView([v.lat, v.lon], v.z || 12); }
    };
  };
})();
