// Test bench: LAB mimics what app.js will ask of the map. LAB.<name>() is also what the films call.
const LAB = (() => {
  const $ = s => document.querySelector(s), log = t => { $('#log').textContent = t; }, best = [...CAFES].sort((a, b) => Core.rank(b) - Core.rank(a));
  let type = null, opened = null, saved = new Set(['caffe-reggio', 'kettl', 'le-phin'].filter(id => Core.byId[id])), me = null;
  const list = () => { let r = type ? best.filter(c => Site.typeOf(c)?.id === type) : best; if (me) r = [...r].sort((a, b) => Core.miles(a, me) - Core.miles(b, me)); return r.map(c => c.id); };
  const show = (more = {}) => { const r = list(); return Atlas.show({ results: r, top: r.slice(0, 3), saved, type, others: false, found: [], frame: true, origin: null, ...more }); };
  // the side panel, as app.js will move it: the shares and limits of SPEC.md
  const wide = matchMedia('(min-width: 900px)'), SHARE = { list: [.42, 440, 640], cafe: [.48, 520, 760], plain: [.38, 440, 560], play: [.34, 400, 500] };
  const panel = v => { if (!wide.matches) return Atlas.padding({ bottom: 72 }); const [k, lo, hi] = SHARE[v], w = Math.round(Math.min(hi, Math.max(lo, innerWidth * k))); $('#tools').style.width = w + 'px'; Atlas.padding(w); };
  const near = c => Core.nearby(c, 4).map(o => o.cafe.id);
  const open = (id, more = {}) => { const c = Core.byId[id], s = Core.station(c); opened = id; panel(window.MORE?.[id]?.photos ? 'cafe' : 'plain'); return Atlas.open(id, { station: s, minutes: s && s.walk, near: near(c), ...more }); };
  const pathTo = (n, seed = 1) => { const ids = list(); let k = seed * 7919; return Array.from({ length: Math.min(n, ids.length) }, () => { k = (k * 48271) % 2147483647; return ids.splice(k % ids.length, 1)[0]; }); };
  const api = { show, open, type: (id, origin) => { type = id; return show({ origin }); }, panel, lit: (ids, o) => { panel('play'); return Atlas.lit(ids, o); }, unlit: () => { panel('list'); return Atlas.lit(null); }, best, close: () => { opened = null; panel('list'); return Atlas.close(); }, near: (lat = 40.7265, lon = -73.9815) => { me = { lat, lon, label: 'You' }; const r = list(); Atlas.show({ results: r, top: r.slice(0, 3), saved, type, frame: true }).then(() => 0); return Atlas.you({ ...me, ring: true }); }, away: () => { me = null; Atlas.you(null); return show(); },
    surprise: async (n = 6, seed = 1, from = { x: 330, y: 28 }) => { const path = pathTo(n, seed), id = path[path.length - 1]; panel('play'); await Atlas.surprise({ path, from, short: n < 4 }); await open(id); return id; },
    toss: async (vx = 1.6, vy = 1.4, x = 330, y = 60) => { const id = await Atlas.throwDisc({ x, y, vx, vy }, list()); log('fell on ' + id); return open(id); }, get saved() { return saved; }, get opened() { return opened; } };
  Atlas.init($('#map'), { onPick: id => { log('pick ' + id); id ? open(id) : opened && api.close(); }, onHover: id => log('hover ' + id), onPlace: n => log('place ' + n), onDrop: p => { Atlas.aim(false); me = { ...p, label: 'Your pin' }; api.near(p.lat, p.lon); }, onYouMoved: p => { me = { ...me, ...p }; show({ frame: false }); }, onReady: () => { performance.mark('ready'); }, onFail: r => log('failed: ' + r) });
  panel('list'); show(); let off = false;
  const add = (t, f, cls) => { const b = document.createElement('button'); b.textContent = t; if (cls) b.className = cls; b.onclick = f; $('#tools').append(b); };
  add('All', () => api.type(null)); for (const t of Site.TYPES) add(t.label, e => api.type(t.id, { x: e.clientX, y: e.clientY }), 't-' + t.id);
  add('Open', () => open('te-company')); add('Walk', Atlas.replayWalk); add('Close', api.close); add('Near', () => api.near()); add('Aim', () => Atlas.aim(true)); add('Surprise', e => api.surprise(6, Date.now() % 97 + 1, { x: e.clientX, y: e.clientY })); add('Another', () => api.surprise(3, Date.now() % 97 + 1, null)); add('Toss', () => api.toss()); add('Quiz', () => { const ids = best.map(c => c.id), step = [41, 12, 4, 1]; api.q = (api.q ?? -1) + 1; if (api.q > 3) { api.q = -1; return api.unlit(); } api.lit(ids.filter((_, i) => i % 4 === 1).slice(0, step[api.q])); }); add('Others', () => show({ others: (off = !off), frame: false })); add('+', () => Atlas.zoom(1)); add('-', () => Atlas.zoom(-1));
  return api;
})();
