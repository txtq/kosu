/* Only for this test page: a map of plain dots that can go out, and a page that shows a sign. The same names as the real Atlas and window.Page. */
window.Atlas = (() => {
  const el = document.getElementById('map'), S = { lit: null, open: null, type: null, bottom: 0 }; el.style.cssText += ';overflow:hidden;transition:background var(--scene)';
  const list = CAFES.map(c => { const i = document.createElement('i'); i.style.cssText = 'position:absolute;border-radius:50%;transform:translate(-50%,-50%);transition:all var(--move) var(--glide)'; el.append(i); return [c, i]; });
  const draw = () => { const wide = innerWidth > 899, W = innerWidth, H = innerHeight - (wide ? 0 : S.bottom), left = wide ? W * .34 : 0, k = Math.min((W - left) / .3, H / .24), off = document.getElementById('mapside').getBoundingClientRect(), t = Site.TYPES.find(x => x.id === S.type); el.style.background = t ? t.water : Site.REST.water;
    for (const [c, i] of list) { const on = !S.lit || S.lit.has(c.id), one = S.lit?.size === 1 && on, d = one ? 34 : on ? 11 : 6; i.style.left = left + (W - left) / 2 + (c.lon + 73.93) * k - off.left + 'px'; i.style.top = H / 2 - (c.lat - 40.74) * k * 1.3 - off.top + 'px'; i.style.width = i.style.height = d + 'px'; i.style.background = one ? Site.typeOf(c)?.color : on ? '#14181b' : '#c3ccd2'; } };
  addEventListener('resize', draw); setTimeout(draw);
  return { S, lit(ids, o = {}) { S.lit = ids && new Set(ids); if ('type' in o) S.type = o.type; draw(); return Promise.resolve(); }, padding(p) { S.bottom = p.bottom || 0; draw(); }, you() {} };
})();
window.Page = (() => {
  const box = document.getElementById('pages'); let now = null;
  const width = v => { document.body.className = document.body.className.replace(/\bview-\S+/g, '').trim() + ' view-' + v; };
  const draw = () => { const id = decodeURIComponent(location.hash.slice(1)), c = CAFES.find(x => x.id === id) || null; if (c?.id === now?.id) return; now = c; box.replaceChildren(); if (!c) return;
    const m = MORE[id] || {}; width(m.photos ? 'cafe' : 'cafe-plain'); const p = document.createElement('article'); p.className = 'page t-' + (Site.typeOf(c)?.id || 'none') + (m.photos ? '' : ' plain'); p.dataset.id = id; const put = (tag, cls, text, to) => { const n = document.createElement(tag); n.className = cls; n.textContent = text; to.append(n); return n; };
    const s = put('div', 'p-scroll', '', p); s.tabIndex = -1; const sign = put('div', 'sign', '', s), body = put('div', 'body', '', s); put('h1', '', c.name, sign).style.fontSize = '40px'; put('p', '', c.known, body).style.padding = '20px'; const near = put('a', 'bar', 'Another cafe', body); near.href = '#abraco'; near.onclick = e => { e.preventDefault(); show('abraco'); }; put('p', '', '', body).style.height = '900px'; box.append(p); p.animate([{ opacity: 0 }, { opacity: 1 }], 200); };
  const show = id => { history.pushState({ from: 'test' }, '', location.pathname + location.search + '#' + id); draw(); };
  addEventListener('popstate', draw); width('list'); draw(); return { show, panel: width, list() {}, title() {} };
})();
