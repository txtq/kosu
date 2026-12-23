/* The signs in use: the list, the seven buttons, one opened cafe, and a plain map drawn from the city's own street file.
   page.html#caffe-reggio opens a cafe, ?type=tea picks a type. A sketch to judge the signs in place, not the real app. */
(async () => {
  'use strict';
  const S = Signs, { esc, plates, STAR } = S, $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the type's palest tint washes over the water; parks keep a deeper green, so they never read as ponds
  const FAM = { coffee: ['#6b3412', '#fff', '#f5eee6'], tea: ['#a9cf6b', '#14181b', '#eff6da'], sweet: ['#f77fb6', '#14181b', '#fce9f2'], old: ['#dc1f1a', '#fff', '#fce9e4'], world: ['#1d4fd7', '#fff', '#deeaff'], todo: ['#ffc20a', '#14181b', '#fdf5da'], cause: ['#4ddad6', '#14181b', '#def5f4'] };
  const water = t => t ? FAM[t][2] : '';
  await S.symbols('../../icons/final/set.json'); await S.ready;
  const byId = Object.fromEntries(CAFES.map(c => [c.id, c]));
  const I = { search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.300 15.300 21 21', filter: 'M3 6h18M6.500 12h11M10 18h4', save: 'M6 3.500h12v17l-6-4.700-6 4.700z', back: 'M20.500 12h-16M11 5l-7 7 7 7', go: 'M4.500 20.500v-7c0-2.500 1.500-4 4-4H19M14 4.500l5.500 5-5.500 5', web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.500 12h17M12 3c-4.700 5-4.700 13 0 18M12 3c4.700 5 4.700 13 0 18', plus: 'M12 4.500v15M4.500 12h15', minus: 'M4.500 12h15', x: 'm5.500 5.500 13 13M18.500 5.500l-13 13', up: 'M12 21V4M5 11l7-7 7 7', map: 'M9 4.500 3.500 6.800V19.500L9 17.200l6 2.300 5.500-2.300V4.500L15 6.800zM9 4.500v12.700M15 6.800v12.700', list: 'M4 5.500h16M4 12h16M4 18.500h16' };
  const F = { near: 'M21 3 3 10.500l7.800 2.700L13.500 21z', pigeon: 'M2.200 7.200l3.200-1.500C5.900 3.600 7.500 2.500 9.300 2.700c2 .2 3.100 1.800 3.100 3.700 0 1.500 1 2.300 2.900 3.700 2.900 2.100 5 5.400 7.300 10.300l-4.300-1c-1.300-.3-2.300-.5-3.300-.6v2.700h1.500v1h-3v-3.600h-1.300v2.600h1.500v1H10.700v-3.700C7 18.200 4.500 15.300 4.600 11.800c0-1.700 1-2.700 1-4z' };
  const ic = n => F[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${F[n]}"/></svg>` : `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'x' ? 3.400 : 2.300}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const tool = (i, t, c = '') => `<button type="button" class="tool ${c}">${ic(i)}${t}</button>`, disc = c => `<span class="disc" style="--g:${FAM[c.type][0]};--on:${FAM[c.type][1]}">${S.icon(c.symbol, FAM[c.type][0]) || S.icon('type-' + c.type, FAM[c.type][0])}</span>`;
  const score = c => c.score ? `<b role="img" aria-label="Rated ${c.score.toFixed(1)} of 5">${STAR}${c.score.toFixed(1)}</b>` : '';
  let type = null, open = null;

  /* ---------------------------------------------------------------- the list */
  $('#list').innerHTML = `<div class="top"><label class="search">${ic('search')}<input type="search" placeholder="Name or street" aria-label="Search by name or street"></label>${tool('filter', 'Filter', 'f')}${tool('near', 'Near me')}${tool('pigeon', 'Surprise me')}${tool('save', 'Saved')}</div>
    <div id="rack"></div><h1 class="title"><button type="button" class="now" hidden aria-label="Show all kinds"><span id="hung"></span><span class="x">${ic('x')}</span></button><button type="button" class="w" id="all"><u>All cafes</u></button><em>in</em><button type="button" class="w"><u>New York</u></button><span class="n"></span></h1><div id="rows"></div>`;
  $('#bar').innerHTML = `<button type="button" class="tool" id="flip">${ic('map')}<span>Map</span></button>${tool('near', 'Near me')}${tool('pigeon', 'Surprise me')}${tool('save', 'Saved')}`;
  const shown = () => CAFES.filter(c => !type || c.type === type), end = s => s && !/[.!?]$/.test(s) ? s + '.' : s || '';
  const row = (c, i) => `<div class="row${i < 3 ? '' : ' s'}" data-id="${c.id}" style="--i:${Math.min(i, 12)}">${disc(c)}<h2><button type="button">${esc(c.name)}</button></h2><button type="button" class="save" aria-label="Save ${esc(c.name)}">${ic('save')}</button><p class="where"><span>${esc(c.line)}</span>${score(c)}</p><p class="txt">${i < 3 ? esc(`${end(c.place)} ${end(c.order)}`) : esc(c.place || c.order || '')}</p>${i < 3 && c.corner ? plates(c.corner) : ''}</div>`;
  function list(first) { const L = shown(), r = $('#rows'); $('.title .n').textContent = L.length; r.innerHTML = L.slice(0, 40).map(row).join(''); r.classList.remove('go-list'); if (!first) { void r.offsetWidth; r.classList.add('go-list'); } }
  const rack = S.buttons($('#rack'), { onPick: (t, from) => pick(t, from) });
  // the first sign is carried from its hook into the sentence. After that the sentence rolls over to the next one
  function pick(t, from) {
    const was = type; type = t || null; rack.set(type); $('.now').hidden = !type; $('#all').hidden = !!type;
    if (type) S.title($('#hung'), type, was ? null : from); else { $('#hung').replaceChildren(); $('#hung')._type = null; }
    list(); paint(true); fly(home());
  }

  /* ---------------------------------------------------------------- the map. City and streets share one camera, in metres */
  const G = GROUND.city, NSP = 'vector-effect="non-scaling-stroke"', m = $('#map');
  m.innerHTML = `<svg class="g" aria-hidden="true"><rect class="sea" width="100%" height="100%"/><g id="cam"><path d="${G.land}" fill="#fff" stroke="#cdd6db" stroke-width="1" ${NSP}/><path class="park" d="${G.parks}"/><g id="far"><path d="${G.roads}" fill="none" stroke="#e1e7ea" stroke-width="1.600" ${NSP}/><path d="${G.fast}" fill="none" stroke="#d2dbe0" stroke-width="2" ${NSP}/></g><g id="near"></g></g></svg>
    <div id="words">${G.names.map(([x, y, n, k]) => `<span class="wt ${k}" data-x="${x}" data-y="${y}">${n}</span>`).join('')}</div><div id="dots"></div><div id="pins"></div>
    <button type="button" class="up">${ic('up')}Uptown</button><div class="zoom"><button type="button" aria-label="Closer">${ic('plus')}</button><button type="button" aria-label="Further">${ic('minus')}</button></div><div class="attr">Streets, shoreline and parks: NYC Open Data</div>`;
  let cam = { x: 0, y: 0, k: .07 }, raf = 0, marks = [], mid = { x: 0, y: 0 }; const cl = v => Math.max(0, Math.min(1, v));
  const phone = () => innerWidth < 900, panelW = () => phone() ? 0 : open ? (open.photo ? Math.max(520, Math.min(760, innerWidth * .48)) : Math.max(440, Math.min(560, innerWidth * .38))) : Math.max(440, Math.min(640, innerWidth * .42));
  const place = () => { const { x, y, k } = cam; $('#cam').setAttribute('transform', `translate(${mid.x} ${mid.y}) scale(${k}) translate(${-x} ${-y})`);
    for (const e of marks) e.style.transform = `translate(${(mid.x + (e._x - x) * k).toFixed(1)}px,${(mid.y + (e._y - y) * k).toFixed(1)}px)`;
    // the city's streets stay until the near ones are fully there, so the way down is never blank
    $('#near').style.opacity = cl((k - .13) / .14); $('#dots').style.opacity = 1 - cl((k - .28) / .3); $('#words').style.opacity = k < .12 ? 1 : 0;
    for (const e of $('#words').children) { e.style.left = mid.x + (e.dataset.x - x) * k + 'px'; e.style.top = mid.y + (e.dataset.y - y) * k + 'px'; } };
  function fly(to, now) {
    cancelAnimationFrame(raf); const a = { ...cam, mx: mid.x }, W = panelW(), mx = W + (innerWidth - W) / 2; mid.y = innerHeight / 2;
    if (now || calm) { cam = to; mid.x = mx; return place(); }
    const t0 = performance.now(), D = 900, near = Math.max(a.k, to.k) / Math.min(a.k, to.k);
    const step = t => { const p = cl((t - t0) / D), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, k = a.k * (to.k / a.k) ** e, q = near > 1.050 ? (1 / a.k - 1 / k) / (1 / a.k - 1 / to.k) : e; cam = { k, x: a.x + (to.x - a.x) * q, y: a.y + (to.y - a.y) * q }; mid.x = a.mx + (mx - a.mx) * e; place(); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const at = (el, x, y) => { el._x = x; el._y = y; return el; }, make = (cls, html, host) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $(host).append(d); return d; };
  const home = () => { const h = phone() ? { x: -300, y: 1000, k: .052 } : { x: 300, y: 700, k: .064 }, T = shown().slice(0, 3); if (!T.length) return h;
    const W = innerWidth - panelW(), X = T.map(c => c.x), Y = T.map(c => c.y); if (X.every(x => Math.abs(x - h.x) * h.k < W / 2 - 130) && Y.every(y => Math.abs(y - h.y) * h.k < innerHeight / 2 - 30)) return h;
    const a = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; return { x: (a[0] + a[1]) / 2, y: (a[2] + a[3]) / 2, k: Math.min(.09, Math.max(.026, Math.min((W - (phone() ? 130 : 330)) / Math.max(1, a[1] - a[0]), (innerHeight - (phone() ? 300 : 180)) / Math.max(1, a[3] - a[2])))) }; };
  const train = c => `<span class="train">${esc(c.station.name)}${c.station.lines ? `<i>${esc(c.station.lines)}</i>` : ''}<small>${c.station.min} min walk</small></span>`;
  function paint(move) {
    m.querySelector('.sea').style.fill = water(open ? open.type : type); $('#pins').innerHTML = ''; $('#dots').innerHTML = ''; marks = []; const L = shown(), on = new Set(L.map(c => c.id)), T = L.slice(0, 3), top = new Set(T.map(c => c.id));
    for (const c of CAFES) if (!top.has(c.id)) marks.push(at(make('dot' + (on.has(c.id) ? '' : ' off'), '', '#dots'), c.x, c.y));
    if (!open) { const h = home(), k = h.k, xs = T.map(c => c.x); T.forEach((c, i) => { const left = phone() ? c.x > h.x : T.some(d => d !== c && c.x < d.x && Math.abs(c.y - d.y) * k < 44 && (d.x - c.x) * k < 230) || (T.length > 1 && c.x === Math.max(...xs) && c.x - Math.min(...xs) > 3500); const e = at(make('mk' + (left ? ' l' : '') + (move ? ' land' : ''), `<button type="button" data-id="${c.id}">${disc(c)}<span class="nm">${esc(c.name)}</span></button>`, '#pins'), c.x, c.y); e.style.setProperty('--i', i); marks.push(e); }); }
    else { const g = GROUND.local[open.id], door = g ? g.door : [0, 0]; marks.push(at(make('pin' + (move ? ' land' : '') + (open.station && open.station.y < door[1] - 40 ? ' low' : ''), `<div>${S.face(open.type, 1, open.name, open.symbol)}</div>`, '#pins'), open.x + door[0], open.y + door[1]));
      if (open.station) marks.push(at(make('stop' + (move ? ' land' : '') + (open.station.y < 0 ? ' high' : ''), train(open), '#pins'), open.x + open.station.x, open.y + open.station.y)); }
    place();
  }
  // the near streets fade out at their edge, so on the way down they grow out of the city and never sit on it as a card
  const SOFT = '<defs><linearGradient id="sx"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="sy" x2="0" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path fill="url(#sx)" d="M-764-624h200V624h-200z"/><path fill="url(#sx)" transform="scale(-1 1)" d="M-764-624h200V624h-200z"/><path fill="url(#sy)" d="M-764-624H764v150H-764z"/><path fill="url(#sy)" transform="scale(1 -1)" d="M-764-624H764v150H-764z"/>';
  const ground = (c, k, names = 1) => { const g = GROUND.local[c.id]; if (!g) return ''; const P = (d, w, col = '#fff', more = '') => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>` : '';
    return `<rect x="-760" y="-620" width="1520" height="1240" fill="#eef1f3"/><path class="lpark" d="${g.parks}"/>${P(g.foot, 2.500)}${P(g.small, 12)}${P(g.mid, 15)}${P(g.big, 23)}${P(g.route, 11)}${P(g.route, 6, '#14181b', 'stroke-dasharray=".1 11.500"')}${names ? (g.names || []).map(([x, y, a, n]) => `<text transform="translate(${x} ${y}) rotate(${a})" text-anchor="middle" dy="${(4.500 / k).toFixed(1)}" font-size="${(13.500 / k).toFixed(1)}" font-family="Overpass" fill="#55626a" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(n)}</text>`).join('') : ''}`; };
  // the phone's own small map: the door, the station and the walk between them
  function walk(c) { const g = GROUND.local[c.id], s = c.station; if (!g || !s) return ''; const W = innerWidth - 32, H = 250, [dx, dy] = g.door, k = Math.min(1.200, (W - 190) / Math.max(60, Math.abs(s.x - dx)), (H - 152) / Math.max(60, Math.abs(s.y - dy))), up = s.y < dy && (dy - s.y) * k >= 58, cx = (s.x + dx) / 2, cy = (s.y + dy) / 2, X = v => W / 2 + (v - cx) * k, Y = v => H / 2 + (v - cy) * k;
    const sx = Math.max(92, Math.min(W - 92, X(s.x)));
    return `<div class="walk" aria-label="The walk from the train"><svg viewBox="${cx - W / 2 / k} ${cy - H / 2 / k} ${W / k} ${H / k}" preserveAspectRatio="xMidYMid slice"><g id="wg">${ground(c, k)}</g></svg><div class="pin${up ? ' low' : ''}" style="transform:translate(${Math.max(80, Math.min(W - 80, X(dx)))}px,${Y(dy)}px)"><div>${S.face(c.type, 1, c.name.length > 16 ? c.name.split(' ').slice(0, 2).join(' ') : c.name, c.symbol)}</div></div><div class="stop ${up ? 'high' : ''}" style="transform:translate(${sx}px,${Y(s.y)}px)"><span class="train">${esc(s.name)}${s.lines ? `<i>${esc(s.lines.replace(/ /g, ''))}</i>` : ''}<small>${s.min} min walk</small></span></div></div>`; }

  /* ---------------------------------------------------------------- one cafe */
  function show(id, now) {
    const c = byId[id]; if (!c) return; open = c; const p = c.photo, el = $('#cafe');
    document.body.dataset.view = 'cafe'; document.body.toggleAttribute('data-photo', !!p); $('#list').hidden = true; el.hidden = false; el.scrollTop = 0;
    el.innerHTML = `<button type="button" class="back">${ic('back')}All cafes</button><div class="hang"></div>
      <div class="acts"><a class="act main" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.name + ', ' + c.addr + ', ' + c.boro)}">${ic('go')}Directions</a><button type="button" class="act">${ic('save')}Save</button>${/^https?:/.test(c.web || '') ? `<a class="act web" target="_blank" rel="noopener" href="${esc(c.web)}">${ic('web')}Website</a>` : ''}</div>
      <section><h3>The place</h3>${p ? `<img class="shot" referrerpolicy="no-referrer" decoding="async" src="${esc(p.src)}" alt="${esc(p.alt || c.name)}"><p class="credit">Photo: ${esc(p.credit)}</p>` : ''}${c.place ? `<p class="lead">${esc(c.place)}</p>` : ''}<p class="big">${esc(c.room || c.known)}</p></section>
      ${c.order ? `<section><h3>What to order</h3><p class="dish">${esc(c.order)}</p></section>` : ''}
      <section><h3>Get there</h3>${phone() ? walk(c) : ''}<div class="fact">${c.station && !(phone() && GROUND.local[c.id]) ? train(c) : ''}<span>${esc(c.addr)}, ${esc(c.boro)}</span></div></section>`;
    S.sign(el.querySelector('.hang'), { type: c.type, name: c.name, line: c.line, corner: c.corner, score: c.score, symbol: c.symbol, tag: 'h1', still: now });
    const st = c.station, k = Math.min(1.450, st ? 520 / Math.max(300, Math.hypot(st.x, st.y) * 1.500) : 1.200); $('#near').innerHTML = `<g transform="translate(${c.x} ${c.y})">${ground(c, k)}${GROUND.local[c.id] ? SOFT : ''}</g>`;
    paint(!now); fly({ x: c.x + (st ? st.x * .42 : 0), y: c.y + (st ? st.y * .42 : 0) - (phone() ? 0 : 20), k }, now); history.replaceState(null, '', '#' + id);
  }
  function close() { S.leave($('.hang')).then(() => { open = null; document.body.dataset.view = 'list'; document.body.removeAttribute('data-photo'); $('#cafe').hidden = true; $('#list').hidden = false; paint(false); fly(home()); history.replaceState(null, '', location.pathname + location.search); }); }

  document.addEventListener('click', e => { const q = s => e.target.closest(s); let t;
    if (q('.now')) return pick(null); if (q('.save')) return; if (q('.back')) return close(); if (t = q('.row,.mk button')) return show(t.dataset.id);
    if (q('#flip')) { const on = document.body.dataset.view !== 'map'; document.body.dataset.view = on ? 'map' : 'list'; $('#flip').innerHTML = ic(on ? 'list' : 'map') + `<span>${on ? 'List' : 'Map'}</span>`; fly(home(), true); } });
  document.addEventListener('pointerover', e => { const r = e.target.closest('.row'); for (const k of m.querySelectorAll('.mk')) k.classList.toggle('on', !!r && k.firstChild.dataset.id === r.dataset.id); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); }); addEventListener('resize', () => fly(open ? cam : home(), true));
  const q0 = new URLSearchParams(location.search).get('type'); if (q0 && Signs.TYPES[q0]) { type = q0; rack.set(type); $('.now').hidden = false; $('#all').hidden = true; S.title($('#hung'), type); }
  list(true); paint(false); fly(home(), true); const h = decodeURIComponent(location.hash.slice(1)); if (byId[h]) show(h, true);
  window.DEMO = { pick: t => { const b = rack.face(t); pick(t, b && b.getBoundingClientRect()); }, show, close, ready: true };
})();
