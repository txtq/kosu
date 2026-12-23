/* The page in use: the list, the seven small signs, one opened cafe, and a plain map drawn from the city's own street file.
   Try page.html#te-company, or ?type=tea. A sketch to judge the signs in place, not the real app. */
(() => {
  'use strict';
  const { tag, chip, plates, STAR, esc } = Street, $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FAM = [['coffee', ['Serious', 'coffee'], 'specialty', '#ead5bd', '#f6ede2'], ['tea', ['Tea &', 'matcha'], 'tea japanese', '#dcebc2', '#eef6de'], ['sweet', ['Sweet', 'tooth'], 'dessert french', '#ffcbe6', '#ffeaf5'],
    ['old', ['Old', 'New York'], 'oldschool italian', '#ffc6b8', '#ffe8e1'], ['world', ['Around', 'the world'], 'mideast mediterranean latin african seasia southasia korean chinese nordic easteuro aussie', '#bcd3ff', '#e4edff'],
    ['todo', ['Something', 'to do'], 'games books animals plants music art hobby', '#ffe69a', '#fff5d3'], ['cause', ['Good', 'cause'], 'community vegan', '#a6edec', '#dcf9f7']]
    .map(([id, two, cats, water, park]) => ({ id, two, name: two.join(' '), cats: cats.split(' '), water, park }));
  const KIND = { specialty: 'Coffee bar', tea: 'Tearoom', japanese: 'Japanese cafe', dessert: 'Dessert shop', french: 'French bakery', oldschool: 'Old-school cafe', italian: 'Italian cafe', mideast: 'Middle Eastern cafe', mediterranean: 'Mediterranean cafe', latin: 'Latin American cafe', african: 'African cafe', seasia: 'Southeast Asian cafe', southasia: 'South Asian cafe', korean: 'Korean cafe', chinese: 'Chinese cafe', nordic: 'Nordic cafe', easteuro: 'Eastern European cafe', aussie: 'Australian cafe', games: 'Board game cafe', books: 'Bookstore cafe', animals: 'Animal cafe', plants: 'Plant shop cafe', music: 'Music cafe', art: 'Art cafe', hobby: 'Shop and cafe', community: 'Community cafe', vegan: 'Vegan cafe' };
  // the place in a few words, each taken from the cafe's checked description
  const PLACE = { 'principles-gi-coffee-house': 'A coffeehouse in a garage', 'te-company': 'Small and hushed', 'the-hungarian-pastry-shop': 'No wifi. People read, write and argue for hours', 'venieros-pasticceria-caffe': 'Sit-down room under an ornate glass ceiling', 'caffe-reggio': 'Dark oil paintings, open deep into the night', 'the-uncommons': 'More than 750 games to play at your table', 'sey-coffee': 'Skylit and hung with plants', abraco: 'A sociable little coffee bar', 'church-of-sweden-cafe': 'Beside a tall library with stained glass', 'the-lot-radio-kiosk': 'A kiosk outdoors, with DJs playing live', phe: 'Small, with a backyard', 'yafa-cafe': 'Books and art on brick walls', 'lappartement-4f': 'Bakery by day, wine bar at night', 'kam-hing-coffee-shop': 'A family-run counter, since the 1980s', 'dominique-ansel-bakery': 'The original SoHo bakery' };
  const FIRST = ['te-company', 'the-hungarian-pastry-shop', 'the-uncommons', 'venieros-pasticceria-caffe', 'sey-coffee', 'lappartement-4f', 'principles-gi-coffee-house', 'church-of-sweden-cafe', 'caffe-reggio', 'kam-hing-coffee-shop', 'phe', 'yafa-cafe', 'abraco', 'dominique-ansel-bakery', 'the-lot-radio-kiosk'];
  for (const c of CAFES) { c.fam = FAM.find(f => f.cats.includes(c.cat)); c.rank = FIRST.indexOf(c.id) + 1 || 99 - (c.votes > 100 ? c.score : 0); const h = /^(East Village|West Village|Upper|Lower East|Financial|Flatiron|Garment|Meatpacking|Columbia Street)/.test(c.hood) ? 'the ' + c.hood : c.hood; c.line = `${KIND[c.cat]} in ${h}`; }
  CAFES.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)); const byId = Object.fromEntries(CAFES.map(c => [c.id, c]));

  const I = { search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.300 15.300 21 21', filter: 'M3 6h18M6.500 12h11M10 18h4', save: 'M6 3.500h12v17l-6-4.700-6 4.700z', back: 'M20.500 12h-16M11 5l-7 7 7 7', go: 'M4.500 20.500v-7c0-2.500 1.500-4 4-4H19M14 4.500l5.500 5-5.500 5', web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.500 12h17M12 3c-4.700 5-4.700 13 0 18M12 3c4.700 5 4.700 13 0 18', plus: 'M12 4.500v15M4.500 12h15', minus: 'M4.500 12h15', x: 'm5.500 5.500 13 13M18.500 5.500l-13 13', up: 'M12 21V4M5 11l7-7 7 7', map: 'M9 4.500 3.500 6.800V19.500L9 17.200l6 2.300 5.500-2.300V4.500L15 6.800zM9 4.500v12.700M15 6.800v12.700', list: 'M4 5.500h16M4 12h16M4 18.500h16' };
  const F = { near: 'M21 3 3 10.500l7.800 2.700L13.500 21z', pigeon: 'M2.200 7.200l3.200-1.500C5.900 3.600 7.500 2.500 9.300 2.700c2 .2 3.100 1.800 3.100 3.700 0 1.500 1 2.300 2.900 3.700 2.900 2.100 5 5.400 7.300 10.300l-4.300-1c-1.300-.3-2.300-.5-3.300-.6v2.700h1.500v1h-3v-3.600h-1.300v2.600h1.500v1H10.700v-3.700C7 18.200 4.500 15.300 4.600 11.800c0-1.700 1-2.700 1-4z' };
  const ic = n => F[n] ? `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${F[n]}"/></svg>` : `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n === 'x' ? 4 : 2.300}" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${I[n]}"/></svg>`;
  const tool = (i, t) => `<button type="button" class="tool">${ic(i)}${t}</button>`;
  let type = null, open = null;

  /* ------------------------------------------------------------ the list */
  $('#list').innerHTML = `<div class="top"><label class="search">${ic('search')}<input type="search" placeholder="Name or street" aria-label="Search by name or street"></label>${tool('filter', 'Filter')}${tool('near', 'Near me')}${tool('pigeon', 'Surprise me')}${tool('save', 'Saved')}</div>
    <div class="rack" role="group" aria-label="Kinds of cafe">${FAM.map(f => `<button type="button" class="hook" data-t="${f.id}" aria-pressed="false" aria-label="${f.name}">${tag(f.id, f.two)}<i aria-hidden="true">${f.two.map(esc).join('<br>')}</i></button>`).join('')}</div>
    <h1 class="title" id="title"></h1><div id="rows"></div>`;
  $('#bar').innerHTML = `<button type="button" class="tool" id="flip">${ic('map')}<span>Map</span></button>${tool('near', 'Near me')}${tool('pigeon', 'Surprise me')}${tool('save', 'Saved')}`;
  const shown = () => CAFES.filter(c => !type || c.fam.id === type);
  const score = c => c.score ? `<b role="img" aria-label="Rated ${c.score.toFixed(1)} of 5">${STAR}${c.score.toFixed(1)}</b>` : '';
  const row = (c, i) => i < 3
    ? `<div class="row" data-id="${c.id}" style="--i:${i};--r:${[-3, 2, -2][i]}deg">${chip(c.fam.id)}<h2><button type="button">${esc(c.name)}</button></h2><button type="button" class="save" aria-label="Save ${esc(c.name)}">${ic('save')}</button><p class="where"><span>${esc(c.line)}</span>${score(c)}</p><p class="place">${esc(PLACE[c.id] ? PLACE[c.id] + '.' : '')} ${esc(c.order || '')}.</p>${c.corner ? plates(c.corner) : ''}</div>`
    : `<div class="row s" data-id="${c.id}" style="--i:${Math.min(i, 12)}">${chip(c.fam.id)}<h2><button type="button">${esc(c.name)}</button></h2><button type="button" class="save" aria-label="Save ${esc(c.name)}">${ic('save')}</button><p class="where"><span>${esc(c.line)}</span>${score(c)}</p><p class="place">${esc(PLACE[c.id] || c.order || '')}</p></div>`;
  function list(first) {
    const L = shown(), f = FAM.find(x => x.id === type);
    $('#title').innerHTML = (f ? `<button type="button" class="now" aria-label="${f.name}. Take it down">${tag(f.id, f.name)}<span class="x">${ic('x')}</span></button>` : '<button type="button"><u>All cafes</u></button>') + `<em>in</em><button type="button"><u>New York</u></button><span class="n">${L.length}</span>`;
    const r = $('#rows'); r.innerHTML = L.slice(0, 40).map(row).join(''); r.classList.remove('go-list'); if (!first) { void r.offsetWidth; r.classList.add('go-list'); }
    for (const b of document.querySelectorAll('.hook')) b.setAttribute('aria-pressed', b.dataset.t === type);
  }
  // the sign you press is the sign that goes up: it is carried from its hook to the title, and the last one is carried back
  const carry = (el, from, turn) => { if (calm || !el || !from.width) return; const to = el.getBoundingClientRect(); el.style.zIndex = 4;
    el.animate([{ transform: `translate(${from.left - to.left}px,${from.top - to.top}px) scale(${Math.min(from.width / to.width, from.height / to.height)})`, transformOrigin: '0 0' }, { transform: `translate(${(from.left - to.left) * .35}px,${(from.top - to.top) * .35 - 14}px) scale(1.04) rotate(${turn}deg)`, transformOrigin: '0 0', offset: .55 }, { transform: 'none', transformOrigin: '0 0' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); };
  function pick(t) {
    const old = type, next = t === type ? null : t, hook = id => $(`.hook[data-t=${id}] .tg`), a = next && hook(next).getBoundingClientRect(), b = old && $('.now .tg').getBoundingClientRect();
    type = next; list(); if (next) carry($('.now .tg'), a, 3); if (old) carry(hook(old), b, -3); paint(true); fly(home());
  }

  /* ------------------------------------------------------------ the map. City and streets share one camera, in metres */
  const G = GROUND.city, NSP = 'vector-effect="non-scaling-stroke"', m = $('#map');
  m.innerHTML = `<svg class="g" aria-hidden="true"><rect class="sea" width="100%" height="100%"/><g id="cam"><path d="${G.land}" fill="#fff"/><path class="park" d="${G.parks}"/><g id="far"><path d="${G.roads}" fill="none" stroke="#e1e7ea" stroke-width="1.600" ${NSP}/><path d="${G.fast}" fill="none" stroke="#d2dbe0" stroke-width="2" ${NSP}/></g><g id="near"></g></g></svg>
    <div id="words">${G.names.map(([x, y, n, k]) => `<span class="wt ${k}" data-x="${x}" data-y="${y}">${n}</span>`).join('')}</div><div id="dots"></div><div id="pins"></div>
    <button type="button" class="up">${ic('up')}Uptown</button><div class="zoom"><button type="button" aria-label="Closer">${ic('plus')}</button><button type="button" aria-label="Further">${ic('minus')}</button></div><div class="attr">Streets, shoreline and parks: NYC Open Data</div>`;
  let cam = { x: 0, y: 0, k: .07 }, raf = 0, marks = [];
  const phone = () => innerWidth < 900, panelW = () => phone() ? 0 : parseFloat(getComputedStyle($('#sheet')).getPropertyValue('width')) && (open ? (open.photo ? Math.max(520, Math.min(760, innerWidth * .48)) : Math.max(440, Math.min(560, innerWidth * .38))) : Math.max(440, Math.min(640, innerWidth * .42)));
  let mid = { x: 0, y: 0 };
  const place = () => { const { x, y, k } = cam; $('#cam').setAttribute('transform', `translate(${mid.x} ${mid.y}) scale(${k}) translate(${-x} ${-y})`);
    for (const e of marks) e.style.transform = `translate(${(mid.x + (e._x - x) * k).toFixed(1)}px,${(mid.y + (e._y - y) * k).toFixed(1)}px)`;
    const near = Math.max(0, Math.min(1, (k - .28) / .4)); $('#near').style.opacity = near; $('#far').style.opacity = 1 - near; $('#dots').style.opacity = 1 - near; $('#words').style.opacity = k < .12 ? 1 : 0;
    for (const e of $('#words').children) { e.style.left = mid.x + (e.dataset.x - x) * k + 'px'; e.style.top = mid.y + (e.dataset.y - y) * k + 'px'; } };
  function fly(to, now) {
    cancelAnimationFrame(raf); const a = { ...cam, mx: mid.x }, W = panelW(), mx = W + (innerWidth - W) / 2, my = innerHeight / 2; mid.y = my;
    if (now || calm) { cam = to; mid.x = mx; return place(); }
    const t0 = performance.now(), D = 900, near = Math.max(a.k, to.k) / Math.min(a.k, to.k);
    const step = t => { const p = Math.min(1, (t - t0) / D), e = p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, k = a.k * (to.k / a.k) ** e, q = near > 1.050 ? (1 / a.k - 1 / k) / (1 / a.k - 1 / to.k) : e;
      cam = { k, x: a.x + (to.x - a.x) * q, y: a.y + (to.y - a.y) * q }; mid.x = a.mx + (mx - a.mx) * e; place(); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const at = (el, x, y) => { el._x = x; el._y = y; return el; }, make = (cls, html, host) => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; $(host).append(d); return d; };
  // the first three are always in view
  const home = () => { const h = phone() ? { x: -300, y: 1000, k: .052 } : { x: 300, y: 700, k: .064 }, T = shown().slice(0, 3); if (!T.length) return h;
    const W = innerWidth - panelW(), X = T.map(c => c.x), Y = T.map(c => c.y), fits = X.every(x => Math.abs(x - h.x) * h.k < W / 2 - 130) && Y.every(y => Math.abs(y - h.y) * h.k < innerHeight / 2 - 30); if (fits) return h;
    const a = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)]; return { x: (a[0] + a[1]) / 2 + 60 / h.k * .5, y: (a[2] + a[3]) / 2, k: Math.min(.09, (W - 330) / Math.max(1, a[1] - a[0]), (innerHeight - 180) / Math.max(1, a[3] - a[2])) }; };
  function paint(move) {
    const f = open ? open.fam : FAM.find(x => x.id === type); m.querySelector('.sea').style.fill = f ? f.water : ''; m.querySelector('.park').style.fill = f ? f.park : ''; for (const p of m.querySelectorAll('.lpark')) p.style.fill = f ? f.park : '#e3efdc';
    $('#pins').innerHTML = ''; $('#dots').innerHTML = ''; marks = []; const L = shown(), on = new Set(L.map(c => c.id)), top = new Set(L.slice(0, 3).map(c => c.id));
    for (const c of CAFES) if (!top.has(c.id)) marks.push(at(make('dot' + (on.has(c.id) ? '' : ' off'), '', '#dots'), c.x, c.y));
    const T = L.slice(0, 3), far = T.length > 1 && T.reduce((a, b) => b.x > a.x ? b : a), left = c => (c === far && T.every(d => d === c || c.x - d.x > 3500 || Math.abs(c.y - d.y) > 1500) && T.some(d => c.x - d.x > 3500)) || T.some(d => d !== c && c.x < d.x && Math.abs(c.y - d.y) * .064 < 44 && (d.x - c.x) * .064 < 230);
    if (!open) T.forEach((c, i) => { const e = at(make('mk' + (left(c) ? ' l' : '') + (move ? ' land' : ''), `<button type="button" data-id="${c.id}">${chip(c.fam.id, 44)}<span class="nm">${esc(c.name)}</span></button>`, '#pins'), c.x, c.y); e.style.setProperty('--i', i); marks.push(e); });
    else {
      const p = make('post' + (move ? ' land' : ''), `<div>${tag(open.fam.id, open.name)}</div>`, '#pins'), g = GROUND.local[open.id], door = g ? g.door : [0, 0]; marks.push(at(p, open.x + door[0], open.y + door[1]));
      if (open.station) marks.push(at(make('stop' + (move ? ' land' : '') + (open.station.y < 0 ? ' high' : ''), `<span class="train">${esc(open.station.name)}<span>${open.station.min} min walk</span></span>`, '#pins'), open.x + open.station.x, open.y + open.station.y));
    }
    place();
  }
  function streets(c, k) {
    const g = GROUND.local[c.id]; if (!g) { $('#near').innerHTML = ''; return; } const f = c.fam;
    const S = (d, w, col) => d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>` : '';
    $('#near').innerHTML = `<g transform="translate(${c.x} ${c.y})"><clipPath id="disc"><rect x="-760" y="-620" width="1520" height="1240"/></clipPath><g clip-path="url(#disc)"><rect x="-760" y="-620" width="1520" height="1240" fill="#eef1f3"/><path class="lpark" d="${g.parks}" style="fill:${f.park}"/>
      ${S(g.foot, 2.500, '#fff')}${S(g.small, 12, '#fff')}${S(g.mid, 15, '#fff')}${S(g.big, 23, '#fff')}
      <path d="${g.route}" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${g.route}" fill="none" stroke="var(--ink)" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 11.500"/>
      ${(g.names || []).map(([x, y, a, n]) => `<text transform="translate(${x} ${y}) rotate(${a})" text-anchor="middle" dy="${(4.500 / k).toFixed(1)}" font-size="${(13.500 / k).toFixed(1)}" font-family="Overpass" fill="#55626a" stroke="#fff" stroke-width="3" paint-order="stroke">${esc(n)}</text>`).join('')}</g></g>`;
  }

  /* ------------------------------------------------------------ one cafe */
  const DAY = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  function show(id, now) {
    const c = byId[id]; if (!c) return; open = c; const p = c.photo;
    document.body.dataset.view = 'cafe'; document.body.toggleAttribute('data-photo', !!p); $('#list').hidden = true; const el = $('#cafe'); el.hidden = false; el.scrollTop = 0;
    const span = c.hours && [...new Set(Object.values(c.hours))].map(h => h.replace('-', ' to ')).length === 1 ? Object.values(c.hours)[0] : '';
    el.innerHTML = `<button type="button" class="back">${ic('back')}All cafes</button><div class="hang"></div>
      <div class="acts"><a class="act main" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(c.name + ', ' + c.addr + ', ' + c.boro)}">${ic('go')}Directions</a><button type="button" class="act">${ic('save')}Save</button>${/^https?:/.test(c.web || '') ? `<a class="act web" target="_blank" rel="noopener" href="${esc(c.web)}">${ic('web')}Website</a>` : ''}</div>
      <section><h3>The place</h3>${p ? `<img class="shot" src="${esc(p.src)}" alt="${esc(c.name)}"><p class="credit">Photo: ${esc(p.credit)}, Wikimedia Commons</p>` : ''}<p class="big">${esc(c.known)}</p></section>
      <section><h3>What to order</h3><p class="dish">${esc(c.order || '')}</p></section>
      <section><h3>Get there</h3><div class="fact">${c.station ? `<span class="train">${esc(c.station.name)}<span>${c.station.min} min walk</span></span>` : ''}<span>${esc(c.addr)}, ${esc(c.boro)}</span></div></section>
      ${c.reviews && c.reviews.length ? `<section><h3>Rated ${c.score.toFixed(1)} of 5</h3><p class="src">${c.reviews.map(([s, v, n]) => `${esc(s)} ${v} from ${n.toLocaleString('en-US')} people`).join('. ')}</p></section>` : ''}`;
    sign(el.querySelector('.hang'), { type: c.fam.id, name: c.name, line: c.line, corner: c.corner, score: c.score, tag: 'h1', still: now });
    const st = c.station, k = Math.min(1.450, st ? 520 / Math.max(300, Math.hypot(st.x, st.y) * 1.500) : 1.200);
    streets(c, k); paint(!now); fly({ x: c.x + (st ? st.x * .42 : 0), y: c.y + (st ? st.y * .42 : 0) - (phone() ? 0 : 20), k }, now); history.replaceState(null, '', '#' + id);
  }
  function close() { open = null; document.body.dataset.view = 'list'; document.body.removeAttribute('data-photo'); $('#cafe').hidden = true; $('#list').hidden = false; paint(false); fly(home()); history.replaceState(null, '', location.pathname + location.search); }

  document.addEventListener('click', e => { const q = s => e.target.closest(s); let t;
    if (t = q('.hook')) return pick(t.dataset.t); if (q('.now')) return pick(type); if (q('.save')) return; if (q('.back')) return close();
    if (t = q('.row,.mk button')) return show(t.dataset.id);
    if (q('#flip')) { const on = document.body.dataset.view !== 'map'; document.body.dataset.view = on ? 'map' : 'list'; $('#flip').innerHTML = ic(on ? 'list' : 'map') + `<span>${on ? 'List' : 'Map'}</span>`; fly(home(), true); } });
  document.addEventListener('pointerover', e => { const r = e.target.closest('.row'); for (const k of m.querySelectorAll('.mk')) k.classList.toggle('on', !!r && k.firstChild.dataset.id === r.dataset.id); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) close(); });
  addEventListener('resize', () => fly(open ? cam : home(), true));

  const q0 = new URLSearchParams(location.search).get('type'); type = FAM.some(f => f.id === q0) ? q0 : null; list(true); paint(false); fly(home(), true);
  const h = decodeURIComponent(location.hash.slice(1)); if (byId[h]) show(h, true);
  window.DEMO = { pick, show, close };
})();
