(() => {
  'use strict';
  const $ = id => document.getElementById(id), WIDE = matchMedia('(min-width: 1000px)');
  // h('p#id.cls', {attrs}, ...children): text always goes in as text
  function h(spec, attrs, ...kids) { const [name, ...cls] = spec.split('.'), [tag, id] = name.split('#'), e = document.createElement(tag); if (id) e.id = id; if (cls.length) e.className = cls.join(' '); if (tag === 'button') e.type = 'button';
    for (const [k, v] of Object.entries(attrs || {})) if (v === true) e.setAttribute(k, ''); else if (v !== false && v != null) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v);
    e.append(...kids.flat().filter(x => x != null && x !== false)); return e; }
  const tight = s => s.replace(/(\w)-(?=\w)/g, '$1-\u2060'); // never break a line inside fair-trade
  const safe = u => /^https?:\/\//.test(u || '') ? u : null;
  const out = (text, url, cls = 'do') => h('a.' + cls, { href: url, target: '_blank', rel: 'noopener' }, text);

  // ---------- words ----------
  // vibe label -> how it reads after "I want", its colour, its mark
  const VIBE = { 'Serious coffee': ['serious coffee', '#4B93FF', 'bean'], 'Tea & matcha': ['tea or matcha', '#2DB574', 'leaf'], 'Sweet tooth': ['something sweet', '#FF82B2', 'cherry'],
    'Old New York': ['old New York', '#FFC61A', 'tower'], 'Travel by cup': ['a trip in a cup', '#17B8B2', 'boat'], 'Something to do': ['something to do', '#FF8F26', 'die'],
    'Night owl': ['a late night', '#62B8EE', 'moon'], 'Laptop day': ['to get work done', '#C9BC0A', 'laptop'], 'Sit outside': ['to sit outside', '#6CC244', 'shade'], 'Good cause': ['to do some good', '#F55F83', 'heart'] };
  const HOME = ['a good cafe', '#FF6038', 'cup'], LUCK = 'surprise';
  const PICKS = Object.fromEntries(Core.MOODS), vibeOf = cat => Core.MOODS.find(m => m[1].includes(cat))?.[0];
  const WANT = { specialty: 'specialty coffee', japanese: 'something Japanese', tea: 'tea', korean: 'something Korean', chinese: 'something Chinese or Taiwanese', seasia: 'something Southeast Asian', southasia: 'chai',
    mideast: 'Yemeni or Middle Eastern coffee', mediterranean: 'Turkish or Greek coffee', italian: 'Italian espresso', french: 'French pastry', nordic: 'something Nordic', easteuro: 'Central European cake', latin: 'Latin American coffee',
    african: 'Ethiopian coffee', aussie: 'a flat white', books: 'books', games: 'board games', animals: 'cats and dogs', plants: 'plants', music: 'vinyl', art: 'art and craft', hobby: 'bikes and shops', oldschool: 'old-school charm',
    dessert: 'dessert', vegan: 'something vegan', community: 'a good cause' };
  const KIND = { specialty: 'Specialty coffee', japanese: 'Japanese cafe', tea: 'Tea and matcha', korean: 'Korean cafe', chinese: 'Chinese, Taiwanese or Hong Kong cafe', seasia: 'Southeast Asian cafe', southasia: 'Chai and South Asian cafe',
    mideast: 'Middle Eastern cafe', mediterranean: 'Turkish, Greek or Balkan cafe', italian: 'Italian espresso bar', french: 'French cafe', nordic: 'Nordic cafe', easteuro: 'Central or Eastern European cafe', latin: 'Latin American or Caribbean cafe',
    african: 'African cafe', aussie: 'Australian or Kiwi cafe', books: 'Bookstore cafe', games: 'Games cafe', animals: 'Cat or dog cafe', plants: 'Plant and flower cafe', music: 'Music cafe', art: 'Art and craft cafe', hobby: 'Shop with a cafe',
    oldschool: 'Old-school cafe', dessert: 'Dessert and pastry', vegan: 'Vegan cafe', community: 'Community cafe' };
  // feature -> as said in the sentence, as said about a cafe
  const FEAT = { late: ['open late', 'open late'], laptop: ['laptop friendly', 'laptop friendly'], outdoor: ['with outdoor seats', 'garden or patio'], alcohol: ['with wine or beer', 'wine, beer or cocktails too'],
    roasts: ['roasting its own', 'roasts its own beans'], cashonly: ['cash only', 'cash only'], nolaptop: ['without laptops', 'no laptops'] };
  const LOSE = { late: 'late hours', laptop: 'a laptop', outdoor: 'outdoor seats', alcohol: 'wine or beer', roasts: 'house-roasted beans', cashonly: 'the cash only rule', nolaptop: 'the no laptop rule' };
  const THE = new Set(['Bronx', 'East Village', 'West Village', 'Lower East Side', 'Upper East Side', 'Upper West Side', 'Financial District', 'Meatpacking District', 'South Street Seaport']);
  const inPlace = n => (/Island$/.test(n) ? 'on ' : 'in ') + (THE.has(n) ? 'the ' : '') + n, the = n => (THE.has(n) ? 'the ' : '') + n;
  const orList = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' or ' + a.at(-1);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1), num = n => n.toLocaleString('en-US'), many = n => num(n) + (n === 1 ? ' cafe' : ' cafes');

  // ---------- drawn marks: one weight, solid shapes, cut lines in the ground colour ----------
  const cut = 'fill="none" stroke="var(--cut)" stroke-width="3.4" stroke-linecap="round"', line = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
  const MARK = {
    cup: `<path d="M7 13h27v13a13 13 0 0 1-13 13h-1A13 13 0 0 1 7 26z"/><path ${line} d="M34 18h2.500a5 5 0 0 1 0 10.500H33"/>`,
    bean: `<g transform="rotate(38 24 24)"><ellipse cx="24" cy="24" rx="13" ry="19"/><path ${cut} d="M24 4c-6 9 6 13 0 20s6 11 0 20"/></g>`,
    leaf: `<path d="M9 39C3 19 17 7 41 7c1 23-9 38-32 32z"/><path ${cut} d="M6 42 27 21"/>`,
    cherry: `<circle cx="14" cy="34" r="9"/><circle cx="34" cy="32" r="9"/><path ${line} d="M14 28C15 18 20 11 29 6c-1 8 1 14 4 20"/>`,
    tower: `<path d="M24 2 42 15v4H6v-4z"/><path d="M10 21h28v13H10z"/><path ${cut} stroke-linecap="butt" d="M10 27.5h28"/><path ${line} stroke-linecap="butt" d="M13 33v14M35 33v14M14 45l20-10M34 45 14 35"/>`,
    boat: `<path d="M5 29h38a19 15 0 0 1-38 0z"/><path d="M26 4c8 5 13 12 14 21H26zM22 10v15H10c2-7 6-12 12-15z"/>`,
    die: `<rect x="6" y="6" width="36" height="36" rx="8"/><g fill="var(--cut)"><circle cx="15.5" cy="15.5" r="3.6"/><circle cx="32.5" cy="15.5" r="3.6"/><circle cx="24" cy="24" r="3.6"/><circle cx="15.5" cy="32.5" r="3.6"/><circle cx="32.5" cy="32.5" r="3.6"/></g>`,
    moon: `<path d="M27 5a19.5 19.5 0 1 0 16 27A17 17 0 0 1 27 5z"/><circle cx="37" cy="14" r="4"/>`,
    laptop: `<rect x="9" y="9" width="30" height="22" rx="4"/><path ${cut} d="m18 16 4.5 4-4.5 4M26 24.500h5"/><rect x="3" y="34" width="42" height="6" rx="3"/>`,
    shade: `<path d="M4 24a20 18 0 0 1 40 0z"/><path ${line} d="M24 22v21M15 43h18"/>`,
    heart: `<path d="M24 43C12 34 3 27 3 17A11 11 0 0 1 24 12.5 11 11 0 0 1 45 17c0 10-9 17-21 26z"/>`,
    ask: `<path fill="none" stroke="currentColor" stroke-width="7.5" d="M12.5 17.500C12.5 10 17.5 6.5 24 6.500S36 10.5 36 17c0 8-12 7.5-12 16"/><circle cx="24" cy="41" r="4.6"/>`,
    star: `<path fill="none" stroke="currentColor" stroke-width="var(--sw,5)" d="M24 7v34M9.3 15.500l29.4 17M38.7 15.500l-29.4 17"/>` };
  const mark = (name, cls = 'mark') => { const s = h('span.' + cls, { 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 48 48" fill="currentColor">${MARK[name]}</svg>`; return s; };
  const pinMark = n => { const s = h('span.comma', { 'aria-hidden': 'true' }); s.innerHTML = '<svg viewBox="0 0 34 46"><path d="M17 0a17 17 0 1 0 2.6 33.800C18.6 38.6 15.4 42.4 9.4 45.6 24 43.6 34 33.4 34 17A17 17 0 0 0 17 0z"/></svg>'; s.append(h('b', null, String(n))); return s; };

  // ---------- what you want ----------
  const blank = () => ({ mood: '', cats: [], q: '', kind: 'all', place: '', from: null, feats: [], saved: false, luck: null });
  let S = blank(), seen = new Set(), all = [], answers = [], shown = 24, at = { v: 'home' }, picked = null, dropping = false, city = false, mapDown = false;
  const scrolls = {};
  const HOODS = {}; for (const c of CAFES) { const k = HOODS[c.hood] ||= { name: c.hood, boro: c.boro, kind: 'hood', n: 0, lat: 0, lon: 0 }; k.n++; k.lat += c.lat; k.lon += c.lon; }
  for (const k of Object.values(HOODS)) { k.lat /= k.n; k.lon /= k.n; }
  const BOROS = [['Manhattan', 40.788, -73.963], ['Brooklyn', 40.643, -73.948], ['Queens', 40.716, -73.812], ['Bronx', 40.857, -73.862], ['Staten Island', 40.579, -74.153]].map(([name, lat, lon]) => ({ name, lat, lon, kind: 'boro', n: 100 }));

  const picksOf = s => s.mood && s.mood !== LUCK ? PICKS[s.mood] : s.cats;
  function fits(s) {
    const q = { q: s.q, boro: s.kind === 'boro' ? s.place : '', picks: picksOf(s), only: s.saved ? Core.saved.all : null, from: s.from };
    let r = Core.find(q); if (s.saved) r = r.concat(Core.find({ ...q, city: true }));
    if (s.kind === 'hood') r = r.filter(c => c.hood === s.place);
    if (s.feats.length) r = r.filter(c => s.feats.every(f => c.feat.includes(f)));
    if (s.from) r = r.map(c => [Core.miles(c, s.from), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    return r;
  }
  const count = change => fits({ ...S, ...change }).length;
  const WHAT = { mood: '', cats: [], q: '', saved: false, luck: null }, WHERE = { kind: 'all', place: '', from: null };
  const touched = () => S.mood || S.cats.length || S.q || S.kind !== 'all' || S.feats.length || S.saved;
  function whatWord(s = S) { if (s.saved) return 'the ones I saved'; if (s.q) return '“' + s.q + '”'; if (s.mood === LUCK) return 'a surprise'; if (s.mood) return VIBE[s.mood][0];
    if (s.cats.length) return orList(s.cats.slice(0, 3).map(c => WANT[c])); return HOME[0]; }
  const whereWord = (s = S) => s.kind === 'all' ? 'anywhere in New York' : s.kind === 'me' ? 'near me' : s.kind === 'spot' ? 'near this spot' : inPlace(s.place);
  const vibeNow = () => S.mood === LUCK ? S.luck.vibe : S.mood || (S.cats.length ? vibeOf(S.cats[0]) : '');
  const look = v => VIBE[v] || HOME;
  // a cafe wears the vibe you asked for if it fits it, otherwise its own
  function lookOf(c) { const v = vibeNow(); if (c.city) return HOME; if (v && S.mood !== LUCK && Core.match(c, picksOf(S)).level) return VIBE[v]; return VIBE[vibeOf(c.cats[0])]; }
  function paint(color) { document.documentElement.style.setProperty('--vibe', color); document.documentElement.style.setProperty('--wash', Atlas.mix(color, .2)); }

  function pickThree(list) {
    const pool = list.filter(c => !seen.has(c.id)), src = pool.length ? pool : (seen.clear(), list);
    if (S.mood === LUCK) { const p = [...src], r = []; while (p.length && r.length < 3) r.push(p.splice(Math.floor(Math.random() * p.length), 1)[0]); return r; }
    if (picksOf(S).length || S.q || S.from || S.saved) return src.slice(0, 3);
    const r = []; // nothing asked yet: three different sorts of place, best first
    for (const c of src) { if (r.length < 3 && !r.some(o => vibeOf(o.cats[0]) === vibeOf(c.cats[0]) || o.hood === c.hood && S.kind !== 'hood')) r.push(c); }
    for (const c of src) if (r.length < 3 && !r.includes(c)) r.push(c);
    return r;
  }
  function solve() { all = fits(S); answers = pickThree(all); shown = 24; picked = answers[0] || null; }

  // the opening of a cafe's own description, when it is short and stands alone: this is what tells three tea rooms apart
  function gistOf(c) { const k = c.known || '', ends = /[.;:](?=\s|$)|,(?= (?:with|where|from|run|known|serving|open|plus|which|whose|now|founded|opened|started|by|in|on|at|since|built|set|home) )|(?<!known|famous|named|best|made|out|away|up|back|room|open)(?: and is)? (?=(?:with|where|that|which|known for|famous for|beside|near|inside|behind|brewed|for|from|under|on|above|beneath) )/g;
    let m, best = ''; while ((m = ends.exec(k)) && m.index <= 76) { const t = k.slice(0, m.index), stop = /[.,;:]/.test(m[0]); if (t.includes(',')) break; if (/ (?:steps|filled|brewed|run|built|sits|sourced|largely|directly|St|down|team|family|couple|beans|one)$/.test(t) && !(stop && m[0] !== '.')) continue; if (stop || t.length > 34 || !best) best = t; if (stop) break; }
    return best.length >= 24 && !/ (?:a|an|the|of|and|from|with|to|in)$/.test(best) ? best : ''; }
  // why this one, in a few words
  function why(c) {
    if (c.city) return 'Address and health grade only';
    const bits = [];
    if (S.q) { const fold = s => s.toLowerCase().replace(/ø/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), w = fold(S.q), has = t => t && fold(t).includes(w);
      if (has(c.order)) bits.push('“' + S.q + '” is what to order'); else if (has(c.name)) { /* plain to see */ } else if (has(c.addr) || has(c.hood)) bits.push('“' + S.q + '” is in the address'); else if (has(c.known)) bits.push('Known for “' + S.q + '”'); }
    if (S.from) bits.push(Core.fmtMiles(Core.miles(c, S.from)) + ' away');
    const picks = picksOf(S), hits = Core.match(c, picks).hits, gist = gistOf(c);
    if (gist) { const f = hits.find(k => FEAT[k]); if (f) bits.push(FEAT[f][1]); return bits.length ? cap(bits.map((b, i) => i ? b.charAt(0).toLowerCase() + b.slice(1) : b).join(', ')) + '. ' + gist : gist; }
    if (hits.length) bits.push(...hits.slice(0, 3).map(k => KIND[k] || FEAT[k][1])); else bits.push(KIND[c.cats[0]]);
    for (const f of S.feats) if (!hits.includes(f)) bits.push(FEAT[f][1]);
    if (bits.length < 3 && c.since && c.since < 1990) bits.push('since ' + c.since);
    for (const f of c.feat) if (bits.length < 3 && !hits.includes(f) && !S.feats.includes(f)) bits.push(FEAT[f][1]);
    return cap(bits.map((b, i) => i && !/^(Italian|French|Japanese|Korean|Chinese|South|Turkish|Nordic|Central|Latin|African|Australian|Middle)/.test(b) ? b.charAt(0).toLowerCase() + b.slice(1) : b).join(', '));
  }

  // ---------- the sentence ----------
  let lastWords = {};
  function sentence(small) {
    const word = (slot, text, filled) => { const fresh = !small && filled && lastWords[slot] !== text; if (!small) lastWords[slot] = filled ? text : '';
      const open = at.v === 'choose' && at.slot === slot && !(slot === 'and' && filled);
      return h('button.word' + (filled ? '.filled' : '.blank') + (fresh ? '.fresh' : '') + (open ? '.open' : ''), { 'aria-expanded': String(open), 'aria-label': text === 'and…' ? 'and… add a detail' : null, onclick: () => open ? leave() : go({ v: 'choose', slot }) }, text); };
    // the comma belongs to the word before it, so it never starts a line
    const words = [word('what', whatWord(), whatWord() !== HOME[0]), word('where', small && S.kind === 'all' ? 'anywhere' : whereWord(), S.kind !== 'all'), ...S.feats.map(f => word('and', FEAT[f][0], true))], parts = ['I want ', words[0], ' '];
    words.slice(1).forEach(w => parts.push(h('span.tie', null, w, ','), ' ')); parts.push(word('and', 'and…', false));
    return parts;
  }
  function drawSentence() { $('sentence').replaceChildren(...sentence());
    $('bar').replaceChildren(...(dropping && at.v === 'map' ? [h('p', null, 'Tap where you will be'), h('button.do', { onclick: leave }, 'Cancel')] : [h('div', null, ...sentence(true))]));
    document.title = 'I want ' + whatWord() + ' ' + whereWord();
    const n = Core.saved.all.size;
    $('under').replaceChildren(
      at.v === 'choose' ? h('button.do', { onclick: leave }, 'Done') : touched() ? h('button.do', { onclick: reset }, 'Start over') : h('button.do', { onclick: () => choose({ ...WHAT, mood: LUCK, luck: roll() }) }, 'Surprise me'),
      h('span.gap'), h('button.do', { onclick: () => go({ v: 'choose', slot: 'what', type: true }) }, 'Search'),
      h('button.do' + (S.saved ? '.on' : ''), { onclick: () => S.saved ? reset() : choose({ ...WHAT, ...WHERE, feats: [], saved: true }), 'aria-pressed': String(S.saved) }, mark('star', 'star inline'), 'Saved' + (n ? ' ' + n : ''))); }
  const roll = () => { const v = Object.keys(VIBE).filter(k => VIBE[k][1] !== look(vibeNow())[1]); return { vibe: v[Math.floor(Math.random() * v.length)] }; };
  function reset() { choose({ ...blank() }); }
  // every change to the sentence passes through here
  function choose(change, stay) { const from = snap(); Object.assign(S, change); seen.clear(); solve(); scrolls.home = 0; mapDown = true;
    if (stay) { paint(look(vibeNow())[1]); drawSentence(); drawResults(); syncMap(); }
    else if (at.v === 'choose') leave(); else if (at.v === 'map') { at = { ...at, s: JSON.parse(snap()) }; history.replaceState(at, '', url()); render(at); }
    else if (at.v !== 'home' || from !== snap()) go({ v: 'home' }); else render(at); }

  // ---------- choosers: the page under the sentence becomes the choices for that word ----------
  const option = (label, o) => h('button.opt' + (o.on ? '.on' : '') + (o.n === 0 ? '.none' : ''), { onclick: o.go, 'aria-pressed': String(!!o.on), style: o.color ? '--tile:' + o.color + ';--cut:' + o.color : null,
    onmouseenter: () => o.color && WIDE.matches && (paint(o.color), Atlas.tint(o.color)), onmouseleave: () => o.color && WIDE.matches && at.v === 'choose' && (paint(look(vibeNow())[1]), Atlas.tint(look(vibeNow())[1])) },
    o.mark && mark(o.mark, 'tile'), h('span.what', null, label), o.n != null && h('span.n', null, String(o.n)));
  const wordList = (label, items) => h('p.words', null, h('span.lead', null, label), ' ', ...items.flatMap(([text, on, n, act], i) => [h('button.w' + (on ? '.on' : '') + (n === 0 ? '.none' : ''), { onclick: act, 'aria-pressed': String(on) }, text), i < items.length - 1 ? h('span.sep', null, ', ') : '']));

  const CHOOSE = {
    what() {
      const body = h('div'), field = h('input', { type: 'search', id: 'field', placeholder: WIDE.matches ? 'croissant, Avenue A, Reggio' : 'croissant, Avenue A', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'done', 'aria-label': 'Search by dish, name, street or neighborhood' });
      field.value = S.q;
      const draw = () => { if (S.q) { const others = cityHits(12); body.replaceChildren(h('p.lead', null, all.length ? many(all.length) + ' with “' + S.q + '”' : 'None of the 172 picks has “' + S.q + '”'), rows(all.slice(0, 12)), all.length > 12 && h('p.act', null, h('button.do', { onclick: leave }, 'Show all ' + all.length)) || '', cityBlock(others) || '', all.length || others.length ? '' : h('div.ways', null, ...loosen())); return; }
        const more = h('details.exact', { open: S.cats.length > 0 }, h('summary', null, 'Be more exact'), ...Core.GROUPS.map(g => wordList(g.label, g.cats.map(([id, label]) => [label, S.cats.includes(id), count({ ...WHAT, cats: [id] }), () => {
          const cats = S.cats.includes(id) ? S.cats.filter(x => x !== id) : [...S.cats, id]; choose({ ...WHAT, cats }, true); draw(); body.querySelector('details').open = true; }]))));
        body.replaceChildren(h('div.opts', null, option(HOME[0], { on: !S.mood && !S.cats.length && !S.saved, mark: HOME[2], color: HOME[1], n: count(WHAT), go: () => choose(WHAT) }),
          ...Core.MOODS.map(([label]) => option(VIBE[label][0], { on: S.mood === label, mark: VIBE[label][2], color: VIBE[label][1], n: count({ ...WHAT, mood: label }), go: () => choose({ ...WHAT, mood: label }) })),
          option('a surprise', { on: S.mood === LUCK, mark: 'ask', color: '#e9e9e7', go: () => choose({ ...WHAT, mood: LUCK, luck: roll() }) })), more); };
      field.addEventListener('input', () => { choose({ ...WHAT, q: field.value.trimStart().slice(0, 40) }, true); draw(); });
      draw();
      return [h('form.say', { onsubmit: e => { e.preventDefault(); field.blur(); leave(); } }, h('label', { for: 'field' }, 'Say it yourself'), field), body];
    },
    where() {
      const note = h('p.note', { hidden: true });
      const locate = () => { note.hidden = false; note.textContent = 'Finding you…'; const no = t => { note.textContent = t; };
        if (!navigator.geolocation) return no('This browser cannot share where you are. Choose a spot on the map instead.');
        navigator.geolocation.getCurrentPosition(p => { const from = { lat: p.coords.latitude, lon: p.coords.longitude }; if (Core.miles(from, { lat: 40.73, lon: -73.95 }) > 35) return no('You are a long way from New York. Choose the spot where you will be instead.');
          if (at.v === 'choose') choose({ kind: 'me', place: '', from }); }, () => no('Your location is not shared with this page. Choose a spot on the map instead.'), { timeout: 9000, maximumAge: 120000 }); };
      const byBoro = Core.BOROUGHS.map(b => [b, Object.values(HOODS).filter(k => k.boro === b).sort((a, z) => a.name.localeCompare(z.name))]);
      return [h('div.opts.plain', null, option('near me', { on: S.kind === 'me', go: locate }), option('near a spot I choose on the map', { on: S.kind === 'spot', go: startDrop })), note,
        h('div.opts.plain', null, option('anywhere in New York', { on: S.kind === 'all', n: count(WHERE), go: () => choose(WHERE) }), ...Core.BOROUGHS.map(b => option(inPlace(b), { on: S.place === b, n: count({ ...WHERE, kind: 'boro', place: b }), go: () => choose({ ...WHERE, kind: 'boro', place: b }) }))),
        h('details.exact', { open: S.kind === 'hood' }, h('summary', null, 'Name a neighborhood'), ...byBoro.map(([b, list]) => wordList(b, list.map(k => [k.name, S.place === k.name, count({ ...WHERE, kind: 'hood', place: k.name }), () => choose({ ...WHERE, kind: 'hood', place: k.name })]))))];
    },
    and() {
      const box = h('div'), draw = () => box.replaceChildren(h('div.opts.plain', null, ...Core.FEATS.map(([id]) => { const on = S.feats.includes(id), feats = on ? S.feats.filter(x => x !== id) : [...S.feats, id];
        return option(FEAT[id][0], { on, n: on ? null : count({ feats }), go: () => { choose({ feats }, true); draw(); } }); })), h('p.act', null, h('button.solid', { onclick: leave }, all.length ? 'Show ' + many(all.length) : 'Done')));
      draw(); return [box];
    } };
  function startDrop() { dropping = true; if (WIDE.matches) { $('cityon').hidden = true; tell('Click the map where you will be.'); mapNote('Click the map where you will be'); if (at.v === 'choose') leave(); } else go({ v: 'map' }); }
  function endDrop() { dropping = false; mapNote(''); if (at.v !== 'detail') drawSentence(); $('cityon').hidden = !WIDE.matches && at.v !== 'map'; }

  // ---------- cafes ----------
  const score = c => c.score ? h('span.score', { 'aria-label': c.score + ' out of 5' }, c.score.toFixed(1)) : null;
  function saveBtn(c, words) { const on = Core.saved.has(c.id), b = h('button.save' + (on ? '.on' : ''), { 'aria-pressed': String(on), 'aria-label': (on ? 'Saved: ' : 'Save ') + c.name, 'data-save': c.id, onclick: e => { e.stopPropagation(); keep(c); } }, mark('star', 'star'), words ? h('span', null, on ? 'Saved' : 'Save') : null); return b; }
  function keep(c) { const on = Core.saved.toggle(c.id); tell(on ? 'Saved ' + c.name : 'Removed ' + c.name);
    document.querySelectorAll('[data-save]').forEach(b => { if (b.dataset.save !== c.id) return; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (on ? 'Saved: ' : 'Save ') + c.name); const t = b.querySelector('span:not(.star)'); if (t) t.textContent = on ? 'Saved' : 'Save'; });
    drawSentence(); if (at.v !== 'detail') syncMap(true); }
  const where = c => c.hood || c.boro;
  function answer(c, i) { const own = c.photos?.own[0];
    return h('section.ans' + (own ? '.pic' : ''), { 'data-id': c.id }, h('h2', null, i != null && pinMark(i + 1), h('button.name', { onclick: () => go({ v: 'detail', id: c.id }) }, c.name)), saveBtn(c),
      h('div.body', null, h('p.meta', null, where(c), c.score ? ', ' : '', c.score ? h('b', null, c.score.toFixed(1)) : ''), c.order ? h('p.hook', null, tight(c.order)) : c.known ? h('p.hook', null, c.known) : h('p.hook', null, c.addr), h('p.why', null, mark(c.city ? 'cup' : lookOf(c)[2]), h('span', null, why(c)))),
      own && picture(own, 'small')); }
  function picture(p, size) { const img = h('img', { src: safe(p[size]) || '', alt: '', loading: 'lazy' }), f = h('span.shot', null, img); img.onerror = () => { f.closest('.pic')?.classList.remove('pic'); f.remove(); }; return f; }
  function rows(list, from) { return h('div.rows', null, ...list.map(c => h('div.row', { 'data-id': c.id }, h('button.name', { onclick: () => go({ v: 'detail', id: c.id }) }, c.name), h('span.hook', null, c.city ? c.addr : KIND[c.cats[0]]),
    h('span.at', null, (from || S.from ? Core.fmtMiles(Core.miles(c, from || S.from)) + ', ' : '') + (WIDE.matches ? '' : (c.city ? c.addr : KIND[c.cats[0]]) + ', ') + where(c)), score(c) || h('span.score'), saveBtn(c)))); }
  const cityHits = n => S.q ? Core.find({ q: S.q, city: true, boro: S.kind === 'boro' ? S.place : '', from: S.from }).slice(0, n) : [];
  const cityBlock = list => list.length ? h('section.others', null, h('h3', null, 'Not checked by us'), h('p.lead', null, 'Licensed coffee shops from city records. We only know the address and health grade.'), rows(list)) : null;

  function drawResults() {
    const A = $('answers'), M = $('more'); $('band').hidden = !all.length;
    if (!all.length) { A.replaceChildren(...empty()); M.replaceChildren(cityBlock(cityHits(12)) || ''); return; }
    const rest = all.filter(c => !answers.includes(c));
    A.replaceChildren(h('p.lead', null, S.saved ? many(all.length) + ' saved' : all.length <= 3 ? (all.length === 1 ? 'One cafe fits' : cap(['', '', 'two', 'three'][all.length]) + ' cafes fit') : S.mood === LUCK ? 'Three out of ' + all.length + ', by luck' : S.from ? 'The three nearest of ' + all.length : 'Start with these three of ' + all.length),
      ...answers.map(answer), all.length > 3 ? h('p.act', null, h('button.do', { onclick: others }, 'Three others')) : S.saved || !touched() ? '' : h('div.ways', null, h('p.lead', null, 'For more, you could'), ...loosen()));
    M.replaceChildren(...(rest.length ? [h('h3', null, 'More like this'), rows(rest.slice(0, shown)), rest.length > shown ? h('p.act', null, h('button.do', { onclick: () => { shown = 999; drawResults(); } }, 'Show all ' + rest.length)) : ''] : []), cityBlock(cityHits(12)) || '');
  }
  function others() { answers.forEach(c => seen.add(c.id)); answers = pickThree(all); picked = answers[0]; if (S.mood === LUCK) S.luck = roll(); render(at); $('answers').classList.remove('turn'); void $('answers').offsetWidth; $('answers').classList.add('turn');
    const y = $('sentence').offsetHeight + $('under').offsetHeight; if (scrollY > y) scrollTo({ top: Math.max(0, (WIDE.matches ? $('answers') : $('band')).offsetTop - 70), behavior: 'smooth' }); }
  // nothing fits: say so, then offer the one word to let go of
  function empty() {
    if (S.saved && !Core.saved.all.size) return [h('h2.big', null, 'You have not saved any yet.'), h('p.note', null, 'Tap ', mark('star', 'star inline'), ' beside a cafe and it will be kept here, on this device.'), h('p.act', null, h('button.solid', { onclick: reset }, 'Show me good cafes'))];
    return [h('h2.big', null, S.q ? 'None of our cafes has “' + S.q + '”.' : 'Nothing fits all of that.'), h('p.lead', null, S.q ? 'Check the spelling, or' : 'You could'),
      h('div.ways', null, ...loosen())];
  }
  // for a dead end or a very short list: each single word you could let go of, and how many cafes that gives
  function loosen() {
    const ways = [], add = (text, change) => { const n = count(change); if (n > all.length) ways.push([text, n, change]); };
    for (const f of S.feats) add(['do without ', LOSE[f]], { feats: S.feats.filter(x => x !== f) });
    if (S.kind !== 'all') add(['look ', 'anywhere in New York'], WHERE); if (whatWord() !== HOME[0]) add(['go back to ', 'a good cafe'], WHAT);
    if (!ways.length && S.feats.length > 1) add(['settle for ', whatWord() + ' ' + whereWord()], { feats: [] });
    if (!ways.length && S.feats.length) add(['settle for ', whatWord() + ' anywhere in New York'], { ...WHERE, feats: [] });
    if (!ways.length) ways.push([['go back to ', 'a good cafe anywhere in New York'], CAFES.length, blank()]);
    return ways.map(([[a, b], n, change]) => h('button.way', { onclick: () => choose(change) }, a, h('u', null, b), h('span.n', null, many(n))));
  }

  // ---------- one cafe ----------
  function drawDetail(c) {
    const D = $('detail'), L = lookOf(c), G = Core.links(c), st = Core.station(c), own = c.photos?.own || [], near = c.photos?.near || [], sec = (label, ...kids) => h('section.part', null, h('h2', null, label), h('div', null, ...kids));
    const list = (a, n) => a.slice(0, n).map(t => h('p.if', null, t.replace(/^you /, '')));
    const via = r => { try { const host = new URL(r.url).hostname.replace('www.', '').split('.')[0]; return r.site.toLowerCase().replace(/\W/g, '').includes(host) ? '' : ' via ' + ({ mapquest: 'MapQuest', wanderlog: 'Wanderlog', tripadvisor: 'Tripadvisor' }[host] || cap(host)); } catch (e) { return ''; } };
    const credit = (p, i) => h('span', null, i ? ' ' : '', out('Photo: ' + p.credit, safe(p.page)));
    const fig = (p, cls) => { const f = h('figure.' + cls, null, picture(p, 'src'), h('figcaption', null, credit(p, 0))); f.querySelector('img').addEventListener('error', () => { const H = f.closest('.hero'); f.remove(); if (H) { H.classList.remove('with'); H.append(mark(L[2])); } }); return f; };
    const go2 = h('div.go', null, h('a.solid', { href: G.directions, target: '_blank', rel: 'noopener' }, 'Directions'), out('Google Maps', G.google), safe(c.web) && out('Website', c.web));
    if (c.city) { D.replaceChildren(top(c), h('header.hero', null, h('h1', null, c.name), h('p', null, 'Licensed coffee shop in ' + the(c.boro)), mark('cup')),
      sec('We have not checked this one', h('p.known', null, 'It comes from city records, so all we know is the address' + (c.grade ? ' and its health grade, ' + c.grade : '') + '.')), sec('Get there', h('p.known', null, c.addr + ', ' + c.boro + ' ' + (c.zip || '')), st && walk(st), h('div#dband.slot'), go2), closeBy(c)); return; }
    D.replaceChildren(top(c),
      h('header.hero' + (c.name.length > 26 ? '.long' : '') + (own[0] ? '.with' : ''), null, h('h1', null, c.name), h('p', null, KIND[c.cats[0]] + ' ' + inPlace(c.hood) + (c.since ? ', since ' + c.since : ''), c.score ? h('b', null, c.score.toFixed(1) + ' out of 5') : ''), own[0] ? fig(own[0], 'own') : mark(L[2])),
      c.order ? sec('Order', h('p.order', null, tight(c.order))) : '', sec('Known for', h('p.known', null, c.known)),
      sec('You will like it if you', ...list(Core.likes(c), 3)), Core.skips(c).length ? sec('Skip it if you', ...list(Core.skips(c), 2)) : '',
      sec('Get there', h('p.known', null, c.addr + ', ' + c.hood + (c.boro === c.hood ? '' : ', ' + c.boro)), st && walk(st), h('div#dband.slot'), go2),
      sec('Score', c.score ? h('div.rate', null, h('b', null, c.score.toFixed(1)), h('div', null, h('p', null, 'out of 5, from ' + num(c.votes) + ' ratings'), h('p', null, ...c.reviews.flatMap((r, i) => [i ? h('br') : '', safe(r.url) ? out(r.site + ' ' + r.score, r.url) : r.site + ' ' + r.score, via(r)])))) : h('p.known.soft', null, 'No ratings found yet.')),
      c.feat.length || c.cats.length > 1 ? sec('Also', h('p.known', null, cap([...c.cats.slice(1).map(k => KIND[k].toLowerCase().replace(/\b(japanese|korean|chinese|taiwanese|hong kong|southeast asian|south asian|middle eastern|turkish|greek|balkan|italian|french|nordic|central|eastern european|latin american|caribbean|african|australian|kiwi)\b/g, m => m.replace(/\b\w/g, x => x.toUpperCase()))), ...c.feat.map(f => FEAT[f][1])].join(', ')))) : '',
      own.length > 1 ? sec('More photos', h('div.pair', null, ...own.slice(1, 3).map(p => fig(p, 'street')))) : '',
      near.length ? sec('The street', h('p.note', null, 'Taken on the blocks nearby. Not the cafe itself.'), h('div.pair', null, ...near.slice(0, 2).map(p => fig(p, 'street')))) : '',
      closeBy(c));
    D.querySelector('header.hero').style.setProperty('--cut', L[1]);
  }
  const walk = st => h('p.known', null, st.walk + ' min walk from ' + st.name);
  const top = c => h('div.dtop', null, h('button.do.back', { onclick: () => history.state?.deep ? history.back() : go({ v: 'home' }) }, 'Back to ' + (at.label || 'the list')), saveBtn(c, true));
  const closeBy = c => { const near = Core.nearby(c, 4); return h('section.nearby', null, h('h3', null, near.at(-1).miles < .7 ? 'A short walk on' : 'The nearest others'), rows(near.map(x => x.cafe), c)); };

  // ---------- moving between views; the browser's own back button always works ----------
  const key = s => s.v === 'detail' ? 'detail' + s.id : 'home';
  const labelNow = () => at.v === 'detail' ? Core.byId[at.id].name : S.saved ? 'saved' : touched() ? whatWord() + ' ' + whereWord() : 'the list';
  function go(next) { if (at.v === 'home' || at.v === 'detail') scrolls[key(at)] = scrollY; history.replaceState({ ...at, s: JSON.parse(snap()) }, ''); next = { ...next, deep: true, label: labelNow(), over: at.v, base: snap(), s: JSON.parse(snap()) };
    if (next.v === 'detail') scrolls[key(next)] = 0; if (next.v === 'home') scrolls.home = 0;
    history.pushState(next, '', url(next.v === 'detail' ? next.id : '')); render(next); }
  // each step remembers the sentence as it was, so Back undoes a word instead of leaving the site
  const snap = () => JSON.stringify(S);
  function recall(st) { if (st?.s && JSON.stringify(st.s) !== snap()) { S = { ...blank(), ...st.s }; seen.clear(); solve(); mapDown = true; } }
  // the sentence is also in the address, except where you are: that stays on this device
  const slug = v => VIBE[v][0].replace(/ /g, '-');
  function url(id) { const p = new URLSearchParams(); if (VIBE[S.mood]) p.set('want', slug(S.mood)); if (S.cats.length) p.set('kind', S.cats.join(' ')); if (S.q) p.set('q', S.q); if (S.place) p.set('in', S.place); if (S.feats.length) p.set('and', S.feats.join(' ')); if (S.saved) p.set('saved', '1');
    return location.pathname + (p.size ? '?' + p : '') + (id ? '#' + id : ''); }
  function readUrl() { const p = new URLSearchParams(location.search), s = blank(), words = k => (p.get(k) || '').split(' ');
    s.mood = Object.keys(VIBE).find(v => slug(v) === p.get('want')) || ''; s.cats = words('kind').filter(k => KIND[k]); s.feats = words('and').filter(k => FEAT[k]); s.q = (p.get('q') || '').slice(0, 40); s.saved = p.has('saved');
    const place = p.get('in'); if (HOODS[place]) Object.assign(s, { kind: 'hood', place }); else if (Core.BOROUGHS.includes(place)) Object.assign(s, { kind: 'boro', place }); return s; }
  // close a chooser or the map: step back if nothing changed, otherwise the new sentence is a new step
  function leave() { if (at.deep && at.base === snap()) return history.back(); const next = { v: at.v === 'choose' && at.over === 'map' ? 'map' : 'home', deep: true, base: at.base, s: JSON.parse(snap()) }; scrolls.home = 0; mapDown = true; history.replaceState(next, '', url()); render(next); }
  function render(next) {
    const was = at; at = next; if (at.v === 'detail' && !Core.byId[at.id]) at = { v: 'home' }; const v = at.v; if (was.v === 'map' && v !== 'map' && dropping) endDrop();
    document.body.dataset.view = v; $('home').hidden = v === 'detail'; $('detail').hidden = v !== 'detail'; $('choose').hidden = v !== 'choose'; $('results').hidden = v === 'choose';
    if (was.v !== 'home' || v !== 'home') $('sentence').classList.remove('first');
    if ($('detail').contains($('map'))) $('side').append($('map')); // the page below is about to be redrawn; the map is not
    const c = v === 'detail' ? Core.byId[at.id] : null; const on = Core.byId[at.id]; paint(on ? lookOf(on)[1] : look(vibeNow())[1]);
    if (c) { drawDetail(c); document.title = c.name + ', ' + c.hood; } else drawSentence();
    if (v === 'choose') { $('choose').replaceChildren(...CHOOSE[at.slot]()); $('choose').dataset.slot = at.slot; } else if (!c) drawResults();
    if (v === 'map') drawPeek(); $('peek').hidden = v !== 'map';
    hover(null); placeMap(); syncMap(was.v === 'choose' && v === 'home' && !mapDown);
    if (v === 'map' && picked && !dropping) Atlas.glow(picked.id);
    scrollTo({ top: v === 'choose' || v === 'map' ? 0 : scrolls[key(at)] || 0, behavior: 'instant' }); onscroll();
    if (v === 'choose' && at.type) $('field').focus({ preventScroll: true });
    if (v === 'choose') { const o = $('sentence').querySelector('.open'); if (o && !at.type && navigator.userActivation?.hasBeenActive) o.focus({ preventScroll: true }); }
    if (c && was.v !== 'detail' && navigator.userActivation?.hasBeenActive) $('detail').querySelector('.back').focus({ preventScroll: true });
    if (was.v === 'detail' && v === 'home') { const e = document.querySelector('#results [data-id="' + CSS.escape(was.id) + '"] .name'); e && e.focus({ preventScroll: true }); }
  }
  addEventListener('popstate', e => { if (at.v === 'home' || at.v === 'detail') scrolls[key(at)] = scrollY; recall(e.state); render(e.state || (location.hash.length > 1 ? { v: 'detail', id: decodeURIComponent(location.hash.slice(1)) } : { v: 'home' })); });
  function placeMap() { if (at.v === 'map' && !WIDE.matches) { $('peek').hidden = dropping; $('side').style.bottom = $('peek').offsetHeight + 'px'; } else $('side').style.bottom = ''; const m = $('map'), slot = WIDE.matches || at.v === 'map' ? $('side') : at.v === 'detail' ? $('dband') : $('band'); if (slot && m.parentNode !== slot) slot.append(m); $('canvas').inert = slot !== $('side'); // the small map is one button
     Atlas.resize(); }
  function syncMap(quiet) {
    const c = (at.v === 'detail' || at.v === 'map') && Core.byId[at.id]; mapDown = false;
    $('grow').hidden = WIDE.matches || at.v === 'map' || document.body.classList.contains('nomap'); $('cityon').hidden = !WIDE.matches && at.v !== 'map' || dropping; $('cityon').textContent = city ? 'Hide the ' + num(CITY.length) + ' other coffee shops' : 'Show ' + num(CITY.length) + ' other coffee shops'; $('cityon').setAttribute('aria-pressed', city);
    if (c) { const st = Core.station(c), s = st && STATIONS.filter(x => x[2] === st.name).map(([lon, lat, name]) => ({ lon, lat, name })).sort((a, b) => Core.miles(c, a) - Core.miles(c, b))[0];
      Atlas.one(c, { all: CAFES, on: all.filter(x => !x.city), saved: Core.saved.all, color: lookOf(c)[1], station: s, from: S.from }); if (!quiet) Atlas.fit([c, ...(s && st.miles < .8 ? [s] : [])], 110, 15.4); return; }
    Atlas.show({ all: CAFES, on: all.filter(x => !x.city), saved: Core.saved.all, answers, from: S.from, color: look(vibeNow())[1], place: S.place });
    if (quiet) return;
    const wide = S.kind === 'boro' || S.kind === 'hood' || S.saved; Atlas.fit(answers.length ? [...(wide ? all : answers), ...(S.from ? [S.from] : []), ...(!touched() ? [{ lat: 40.68, lon: -73.99 }, { lat: 40.8, lon: -73.94 }] : [])] : [{ lat: 40.6, lon: -74.05 }, { lat: 40.85, lon: -73.8 }], WIDE.matches ? 70 : 34, 14.2, at.v === 'map' ? 50 : 0);
  }
  function drawPeek() { const P = $('peek'), back = h('button.do', { onclick: leave }, 'Back to ' + (at.id && at.label || 'the list')); P.replaceChildren(picked ? answer(picked, !at.id && answers.includes(picked) ? answers.indexOf(picked) : null) : h('p.hook', null, 'Tap a dot to see what it is.'), back); }
  let sayT; function tell(t) { $('say').textContent = ''; clearTimeout(sayT); sayT = setTimeout(() => { $('say').textContent = t; }, 60); }
  function mapNote(t) { $('mapnote').textContent = t; $('mapnote').hidden = !t; }
  function hover(id) { document.querySelectorAll('.hot[data-id]').forEach(e => e.dataset.id !== id && e.classList.remove('hot')); if (id) document.querySelectorAll('[data-id="' + CSS.escape(id) + '"]').forEach(e => e.classList.add('hot')); Atlas.glow(id || null); }
  for (const ev of ['mouseover', 'focusin']) $('page').addEventListener(ev, e => { if (ev === 'mouseover' && !matchMedia('(hover: hover)').matches) return; const r = e.target.closest?.('[data-id]'); hover(r ? r.dataset.id : null); });

  function onscroll() { const v = at.v, past = $('sentence').getBoundingClientRect().bottom < 8; $('bar').hidden = !(v === 'map' || (v === 'home' || v === 'choose') && past);
    const band = $('band').getBoundingClientRect(), t = $('tomap'); t.hidden = WIDE.matches || document.body.classList.contains('nomap') || v !== 'home' || !all.length || band.bottom > 70; t.textContent = 'Map';
    const d = $('godir'), g = v === 'detail' && $('detail').querySelector('.go .solid'); d.hidden = !g || WIDE.matches; if (g) d.href = g.href; }
  addEventListener('scroll', onscroll, { passive: true });
  $('tomap').onclick = () => go({ v: 'map' });
  $('grow').onclick = () => { if (at.v === 'detail') picked = Core.byId[at.id]; go(at.v === 'detail' ? { v: 'map', id: at.id } : { v: 'map' }); };
  $('cityon').onclick = () => { city = !city; Atlas.city(city); $('cityon').textContent = city ? 'Hide the ' + num(CITY.length) + ' other coffee shops' : 'Show ' + num(CITY.length) + ' other coffee shops'; };
  WIDE.addEventListener('change', () => { if (WIDE.matches && at.v === 'map') return history.back(); render(at); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { if (dropping && WIDE.matches) return endDrop(); if (at.v === 'choose' || at.v === 'map') leave(); else if (at.v !== 'home') history.state?.deep ? history.back() : go({ v: 'home' }); }
    if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName)) { e.preventDefault(); go({ v: 'choose', slot: 'what', type: true }); } });

  // wait for the typeface, because the map draws its own labels with it
  Promise.race([Promise.all(['400', '700'].map(w => document.fonts.load(w + ' 48px "Schibsted Grotesk"', 'Aé'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}).then(() => Atlas.init({ color: HOME[1], places: [...BOROS, ...Object.values(HOODS)], ready() { $('map').classList.add('ready'); placeMap(); syncMap(); }, fail() { document.body.classList.add('nomap'); mapNote('The map did not load. The list still works.'); }, dropping: () => dropping, hover,
    drop(from) { endDrop(); const change = { kind: 'spot', place: '', from }; if (at.v !== 'map') return choose(change); Object.assign(S, change); seen.clear(); solve(); mapDown = true; leave(); },
    pick(id) { if (!id) return; if (WIDE.matches) return go({ v: 'detail', id }); if (at.v === 'map') { picked = Core.byId[id]; drawPeek(); Atlas.glow(id); placeMap(); } else $('grow').click(); },
    place(p) { choose({ ...WHERE, kind: p.kind, place: p.name }); } }));
  history.scrollRestoration = 'manual';
  const first = decodeURIComponent(location.hash.slice(1)); 
  if (history.state?.s) { recall(history.state); solve(); render(history.state.v === 'map' && WIDE.matches ? { ...history.state, v: 'home' } : history.state); }
  else { S = readUrl(); solve(); history.replaceState({ v: 'home', s: JSON.parse(snap()) }, '', url()); render({ v: 'home' }); setTimeout(() => $('sentence').classList.remove('first'), 1400); if (Core.byId[first]) go({ v: 'detail', id: first }); }

  window.PROTO = { open: id => go({ v: 'detail', id }), home: () => { Object.assign(S, blank()); seen.clear(); solve(); go({ v: 'home' }); },
    mood: label => { Object.assign(S, WHAT, { mood: label }); seen.clear(); solve(); go({ v: 'home' }); }, search: text => { Object.assign(S, WHAT, { q: text }); seen.clear(); solve(); go({ v: 'home' }); }, choose: slot => go({ v: 'choose', slot }), set: c => { Object.assign(S, c); solve(); go({ v: 'home' }); }, map: () => go({ v: 'map' }) };
})();
