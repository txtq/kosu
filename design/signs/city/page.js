/* The page in use: a list, one cafe, a drawn ground. Only enough to judge the signs in their place.
   #tea picks a type, #te-company opens a cafe. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), S = CitySigns, G = GROUND, calm = matchMedia('(prefers-reduced-motion: reduce)'), esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TYPES = [['coffee', 'Serious coffee', 'specialty', '#e9e0da', '#f5f0ec'], ['tea', 'Tea & matcha', 'tea japanese', '#d3e8b0', '#edf6dc'], ['sweet', 'Sweet tooth', 'dessert french', '#ffd3e6', '#ffeef6'], ['old', 'Old New York', 'oldschool italian', '#f6cfc4', '#fdeae4'],
    ['world', 'Around the world', 'mideast mediterranean latin african seasia southasia korean chinese nordic easteuro aussie', '#cddcff', '#e9f0ff'], ['todo', 'Something to do', 'games books animals plants music art hobby', '#ffe69a', '#fff5d3'], ['cause', 'Good cause', 'community vegan', '#b0ebe3', '#def8f4']];
  const KIND = { specialty: 'Specialty coffee', tea: 'Tea and matcha', japanese: 'Japanese cafe', dessert: 'Dessert and pastry', french: 'French cafe', oldschool: 'Historic cafe', italian: 'Italian cafe', mideast: 'Middle Eastern cafe', mediterranean: 'Mediterranean cafe', latin: 'Latin American cafe', african: 'African cafe', seasia: 'Southeast Asian cafe', southasia: 'Chai and South Asian', korean: 'Korean cafe', chinese: 'Chinese or Taiwanese cafe', nordic: 'Nordic cafe', easteuro: 'Central European cafe', aussie: 'Australian cafe', games: 'Games and play', books: 'Bookstore cafe', animals: 'Cat or dog cafe', plants: 'Plants and flowers', music: 'Vinyl and listening', art: 'Art, craft and making', hobby: 'Cafe and shop', community: 'Community cafe', vegan: 'Plant-based cafe' };
  const THE = /^(Bronx|East Village|West Village|Lower East Side|Upper (East|West) Side|Financial District)$/, line = c => `${KIND[c.c]} in ${THE.test(c.h) ? 'the ' : ''}${c.h}`;
  const typeOf = c => TYPES.find(t => t[2].split(' ').includes(c.c))[0], rank = c => c.s ? (c.s * c.v + 4.2 * 40) / (c.v + 40) : 4;
  CAFES.forEach(c => { c.t = typeOf(c); }); const sorted = [...CAFES].sort((a, b) => rank(b) - rank(a));
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.500l3.200 7 7.600.9-5.600 5.200 1.500 7.500L12 18.300l-6.700 3.800 1.500-7.500L1.200 9.400l7.600-.9z"/></svg>';
  const blades = (k, b) => k ? `<div class="blades" role="img" aria-label="Corner of ${esc(k.join(' and '))}" style="--b:${b}">${k.map(S.blade).join('')}</div>` : '';
  let type = null, open = null;

  function rows() {
    const list = type ? sorted.filter(c => c.t === type) : mixed();
    $('rows').innerHTML = list.slice(0, 24).map((c, i) => `<li class="row${i > 2 ? ' sm' : ''}"><button data-id="${c.id}"><h2><span>${esc(c.n)}</span>${c.s ? `<b>${STAR}${c.s.toFixed(1)}</b>` : ''}</h2><p class="w">${esc(line(c))}</p><p class="r">${esc(i < 3 ? c.r || c.o : c.o)}</p></button>${i < 3 ? blades(c.k, .8) : ''}</li>`).join('');
    document.querySelectorAll('.row .blades').forEach(b => b.parentNode.style.setProperty('--room', b.offsetWidth + 16 + 'px')); // words never run under the corner
    return list;
  }
  // three different types lead when nothing is chosen
  function mixed() { const lead = []; for (const id of ['te-company', 'the-hungarian-pastry-shop', 'principles-gi-coffee-house']) lead.push(CAFES.find(c => c.id === id)); return [...lead, ...sorted.filter(c => !lead.includes(c))]; }
  function title(n) {
    const t = TYPES.find(x => x[0] === type), h = $('title'), old = h.querySelector('.slot .strip:not(.gone)');
    if (!t) { h.innerHTML = `<span><u>All cafes</u> in <u>New York</u></span><span class="n">${n}</span>`; return; }
    let slot = h.querySelector('.slot'); if (!slot) { h.innerHTML = '<span class="slot"></span><span class="tie">in <u>New York</u> <span class="n"></span></span>'; slot = h.querySelector('.slot'); }
    h.querySelector('.n').textContent = n; const s = document.createElement('span'); slot.append(s); S.strip(s, { type, text: t[1] });
    if (old) { old.classList.add('gone'); if (calm.matches) old.remove(); else old.animate([{ transform: 'none' }, { transform: 'translateY(-60px)' }], { duration: 260, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).finished.then(() => old.remove()); }
    if (!calm.matches) s.animate([{ transform: 'translateY(60px)' }, { transform: 'translateY(-4px)', offset: .7 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' });
  }

  /* ---- the ground */
  const map = $('map'); let V = null;
  function city(list, wash = type) {
    const W = map.clientWidth, H = map.clientHeight; if (!W) return; const k = H / 1960, cx = 70, cy = 60, X = x => W / 2 + (x - cx) * k, Y = y => H / 2 + (y - cy) * k, t = TYPES.find(x => x[0] === wash), sea = t ? t[3] : '#dbe7ef', park = t ? t[4] : '#e3efdc', on = new Set(list.map(c => c.id));
    const seas = (b, p) => `<rect width="100%" height="100%" fill="${b}"/>`;
    let lay = map.querySelector('.city'); if (!lay) { lay = document.createElement('div'); lay.className = 'lay city'; map.prepend(lay); }
    const top = list.slice(0, 3).filter(c => X(c.x) > 20 && X(c.x) < W - 20 && Y(c.y) > 20 && Y(c.y) < H - 20), used = []; let lines = '';
    lay.innerHTML = `<svg class="g">${seas(sea)}<g transform="translate(${W / 2 - cx * k} ${H / 2 - cy * k}) scale(${k})">${Object.values(G.land).map(d => `<path d="${d}" fill="#fff"/>`).join('')}<path d="${G.parks}" fill="${park}"/><g fill="none" stroke-linejoin="round"><path d="${G.road}" stroke="#e3e8eb" stroke-width="2"/><path d="${G.way}" stroke="#ccd5da" stroke-width="3.200"/></g><path d="${G.nj}" fill="#fff"/></g>
      <g font-weight="700" fill="#8a959c" text-anchor="middle" font-size="21">${[['Manhattan', -95, -262], ['Brooklyn', 330, 830], ['Queens', 590, 40], ['The Bronx', 230, -800]].map(([n, x, y]) => `<text x="${X(x)}" y="${Y(y)}" stroke="#fff" stroke-width="5" paint-order="stroke">${n}</text>`).join('')}</g>
      ${CAFES.map(c => `<circle cx="${X(c.x).toFixed(1)}" cy="${Y(c.y).toFixed(1)}" r="${on.has(c.id) ? 4.500 : 3}" fill="${on.has(c.id) ? '#14181b' : '#b9c3c9'}" stroke="#fff" stroke-width="1.500"/>`).join('')}</svg>` +
      top.map(c => { // a pin and its name take the first place that is free: on the spot if they can, else beside it with a short line back
        const x0 = X(c.x), y0 = Y(c.y), w = c.n.length * 8.900 + 62; let best = null;
        for (const [dx, dy] of [[0, 0], [0, -58], [0, 58], [-56, -44], [56, 44], [56, -44], [-56, 44]]) for (const left of [false, true]) { const x = x0 + dx, y = y0 + dy, box = left ? [x - w, y - 27, x + 27, y + 27] : [x - 27, y - 27, x + w, y + 27]; if (best || box[0] < 6 || box[2] > W - 6 || used.some(u => box[0] < u[2] && box[2] > u[0] && box[1] < u[3] && box[3] > u[1])) continue; best = { x, y, left, box, dx, dy }; }
        const { x, y, left, box, dx, dy } = best || { x: x0, y: y0, left: false, box: [x0, y0, x0, y0], dx: 0, dy: 0 }; used.push(box);
        if (dx || dy) lines += `<svg class="g" style="pointer-events:none"><path d="M${x0} ${y0}L${x} ${y}" stroke="#14181b" stroke-width="2.500"/><circle cx="${x0}" cy="${y0}" r="5" fill="#14181b" stroke="#fff" stroke-width="1.500"/></svg>`; return `<div class="pin${left ? ' left' : ''}" style="left:${x}px;top:${y}px"><i class="tok" data-tok="${c.t}"></i><b>${esc(c.n)}</b></div>`; }).join('');
    lay.firstChild.insertAdjacentHTML('afterend', lines); lay.querySelectorAll('[data-tok]').forEach(n => S.token(n, n.dataset.tok));
  }
  function village() {
    const W = map.clientWidth, H = map.clientHeight, k = 2.6, cx = -1165, cy = 905, X = x => W / 2 + (x - cx) * k, Y = y => H / 2 + (y - cy) * k, v = G.village, lay = map.querySelector('.village') || document.createElement('div');
    lay.className = 'lay village'; map.prepend(lay); const CORNER = [-1133, 807], door = [-1178, 820], stn = [-1187, 974];
    const n = 9, steps = Array.from({ length: n }, (_, i) => { const f = (i + .9) / (n + .8), x = stn[0] + (door[0] - stn[0]) * f, y = stn[1] + (door[1] - stn[1]) * f, s = i % 2 ? 4 : -4; return `<ellipse cx="${X(x) + s}" cy="${Y(y)}" rx="3.600" ry="6.500" fill="#14181b"/>`; }).join('');
    lay.innerHTML = `<svg class="g"><rect width="100%" height="100%" fill="#f1f4f5"/><g transform="translate(${W / 2 - cx * k} ${H / 2 - cy * k}) scale(${k})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${v.parks}" fill="${TYPES[1][4]}"/><path d="${v.minor}" stroke="#fff" stroke-width="8"/><path d="${v.major}" stroke="#fff" stroke-width="14"/>
      <g font-size="6.800" fill="#66727a" stroke="none" font-weight="700">${v.labels.map(([name, d, L], i) => { const s = name.replace('Street', 'St').replace('Avenue', 'Av').replace('Place', 'Pl').replace(/^West (?=\d)/, 'W ').replace(/^East (?=\d)/, 'E ').replace(/(\d)(st|nd|rd|th)\b/, '$1').replace(/ South$/, ' S'); return L < s.length * 5 ? '' : `<path id="v${i}" d="${d}" fill="none"/><text dy="2.400" stroke="#fff" stroke-width="1.800" paint-order="stroke"><textPath href="#v${i}" startOffset="50%" text-anchor="middle">${esc(s)}</textPath></text>`; }).join('')}</g></g>${steps}</svg>
      <div class="stop" style="left:${X(stn[0])}px;top:${Y(stn[1])}px"></div><div style="position:absolute;left:${X(stn[0])}px;top:${Y(stn[1])}px" id="mst"></div>
      <div style="position:absolute;left:${X(CORNER[0])}px;top:${Y(CORNER[1])}px"><div class="blades" style="--b:.78;right:-4px;bottom:-4px">${['W 10 St', 'Waverly Pl'].map(S.blade).join('')}</div></div><div class="pin left" style="left:${X(door[0])}px;top:${Y(door[1])}px"><i class="tok" id="mtk" style="--d:58px"></i><b style="right:48px">Té Company</b></div>`;
    // a street's name stands where the street passes closest to the middle of the picture, clear of the pin, the plate and other names
    const taken = [[door[0] + 20, door[1]], [stn[0] + 55, stn[1]], [stn[0] + 95, stn[1]], [-1150, 790], [-1200, 820], [-1230, 820]];
    lay.querySelectorAll('path[id]').forEach(n => { const L = n.getTotalLength(); let best = null; for (let a = 26; a < L - 26; a += 6) { const q = n.getPointAtLength(a), sx = X(q.x), sy = Y(q.y); if (sx < 60 || sx > W - 60 || sy < 50 || sy > H - 60) continue; const room = Math.min(...taken.map(o => Math.hypot(o[0] - q.x, o[1] - q.y))); if (room < 34) continue; const d = Math.hypot(q.x - cx, q.y - cy); if (!best || d < best.d) best = { d, a, q }; }
      const tx = n.nextElementSibling; if (!best) { tx.remove(); return; } taken.push([best.q.x, best.q.y]); tx.firstChild.setAttribute('startOffset', best.a); });
    S.station($('mst'), { name: 'Christopher St-Stonewall', lines: '1', walk: '2 min walk' }); S.token($('mtk'), 'tea');
  }
  const credit = document.createElement('div'); credit.className = 'credit'; credit.textContent = '© OpenStreetMap contributors';

  function show(t, first) { type = t; document.querySelectorAll('.type').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t)); title(type ? CAFES.filter(c => c.t === type).length : CAFES.length); const l = rows(); city(l); $('list').scrollTop = 0; }
  const ACT = { back: 'M20.500 12h-16M11 5l-7 7 7 7', dir: 'M4.500 20.500v-7c0-2.500 1.500-4 4-4H19M14 4.500l5.500 5-5.500 5', save: 'M6 3.500h12v17l-6-4.500-6 4.500z' }, ic = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ACT[n]}" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function cafe(id) {
    const c = CAFES.find(x => x.id === id), te = id === 'te-company', p = $('cafe'); open = id; document.body.dataset.view = 'cafe'; $('list').hidden = true; p.hidden = false;
    p.innerHTML = `<div class="back"><button id="back">${ic('back')}<span>All cafes</span></button></div><div id="sign"></div><div class="acts"><button class="btn go">${ic('dir')}Directions</button><button class="btn">${ic('save')}Save</button><button class="btn">Website</button></div>
      ${c.r ? `<section><h2>The place</h2><p class="big">${esc(c.r)}</p>${te ? '<p class="more">Walk-in only, and they text you when a table opens. Best on weekdays, or before 1:30 on weekends.</p>' : ''}</section>` : ''}<section><h2>What to order</h2><p class="big">${esc(c.o)}</p></section>${te ? '<section><h2>Get there</h2><div class="get"><div id="st"></div><span>163 W 10th St, near Waverly</span></div></section>' : ''}`;
    S.sign($('sign'), { type: c.t, name: c.n, line: te ? 'Tea room in the West Village' : line(c), corner: c.k, score: c.s }); if (te) S.station($('st'), { name: 'Christopher St-Stonewall', lines: '1', walk: '2 min walk' });
    $('back').onclick = () => { history.replaceState(0, '', '#' + (type || '')); home(); }; if (te) { village(); map.querySelector('.city')?.classList.add('off'); } else city([c], c.t);
  }
  function home() { open = null; document.body.dataset.view = 'list'; $('cafe').hidden = true; $('list').hidden = false; map.querySelector('.village')?.remove(); show(type); map.querySelector('.city')?.classList.remove('off'); }

  S.ready.then(() => {
    $('types').innerHTML = TYPES.map(t => `<button class="type" data-t="${t[0]}" aria-pressed="false"><span class="tok"></span><span>${esc(t[1])}</span></button>`).join(''); document.querySelectorAll('.type').forEach(b => { S.token(b.querySelector('.tok'), b.dataset.t); b.onclick = () => show(type === b.dataset.t ? null : b.dataset.t); });
    $('rows').onclick = e => { const b = e.target.closest('[data-id]'); if (b) { history.replaceState(0, '', '#' + b.dataset.id); cafe(b.dataset.id); } };
    const h = location.hash.slice(1); map.append(credit); show(TYPES.some(t => t[0] === h) ? h : null); if (CAFES.some(c => c.id === h)) cafe(h);
    if (!CAFES.some(c => c.id === h)) S.warm(innerWidth < 900 ? innerWidth - 20 : Math.min(760, Math.max(520, innerWidth * .48)) - 40);
    let w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; open ? cafe(open) : show(type); });
  });
  window.PROTO = { open: cafe, home, type: show };
})();
