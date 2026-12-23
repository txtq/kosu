// NYC cafe finder: vibe matching, ratings, photos, the full city licence list, saved list and crawl. The map lives in map.js.
(function () {
  'use strict';

  // [id, label, pictogram]
  const GROUPS = [
    { id: 'craft', label: 'Coffee craft', cats: [['specialty', 'Specialty coffee & roasters', '☕']] },
    { id: 'asia', label: 'Asia', cats: [['japanese', 'Japanese & kissaten', '🍡'], ['tea', 'Tea houses & matcha', '🍵'], ['korean', 'Korean', '🍧'],
      ['chinese', 'Chinese, Taiwanese & Hong Kong', '🧋'], ['seasia', 'Vietnamese & Southeast Asian', '🥥'], ['southasia', 'Chai & South Asian', '🫖']] },
    { id: 'mideast', label: 'Middle East & Mediterranean', cats: [['mideast', 'Yemeni & Middle Eastern', '🏺'], ['mediterranean', 'Turkish, Greek & Balkan', '🫒']] },
    { id: 'europe', label: 'Europe', cats: [['italian', 'Italian espresso bars', '🍨'], ['french', 'French cafes & patisseries', '🥐'], ['nordic', 'Nordic', '❄️'],
      ['easteuro', 'Eastern & Central European', '🥟']] },
    { id: 'world', label: 'Latin America, Africa & Oceania', cats: [['latin', 'Latin American & Caribbean', '🌺'], ['african', 'Ethiopian & African', '🌍'],
      ['aussie', 'Australian & Kiwi', '🥑']] },
    { id: 'concept', label: 'Cafe plus something', cats: [['books', 'Bookstore cafes', '📚'], ['games', 'Board games & play', '🎲'], ['animals', 'Cat & dog cafes', '🐾'],
      ['plants', 'Plants & flowers', '🪴'], ['music', 'Vinyl & listening', '🎧'], ['art', 'Art, craft & makers', '🎨'], ['hobby', 'Bike, moto & shop hybrids', '🚲']] },
    { id: 'character', label: 'Character', cats: [['oldschool', 'Historic & old-school', '🕰️'], ['dessert', 'Dessert & pastry', '🍰'], ['vegan', 'Vegan & plant-based', '🥬'],
      ['community', 'Mission-driven & community', '🤝']] }
  ];
  // [id, short note, pictogram]
  const FEATS = [['late', 'Open late (9pm+)', '🌙'], ['laptop', 'Laptop friendly', '💻'], ['outdoor', 'Garden or patio', '🌿'], ['alcohol', 'Wine, beer or cocktails too', '🍷'],
    ['roasts', 'Roasts its own beans', '🔥'], ['cashonly', 'Cash only', '💵'], ['nolaptop', 'No laptops', '📵']];
  // quick vibes: each switches on a bundle of tastes and traits
  const MOODS = [['Serious coffee', '☕', ['specialty', 'roasts']], ['Tea & matcha', '🍵', ['tea', 'japanese']], ['Sweet tooth', '🍰', ['dessert', 'french']],
    ['Old New York', '🕰️', ['oldschool', 'italian']],
    ['Travel by cup', '🌍', ['mideast', 'mediterranean', 'latin', 'african', 'seasia', 'southasia', 'korean', 'chinese', 'nordic', 'easteuro', 'aussie']],
    ['Something to do', '🎲', ['games', 'books', 'animals', 'plants', 'music', 'art', 'hobby']], ['Night owl', '🌙', ['late', 'alcohol']],
    ['Laptop day', '💻', ['laptop']], ['Sit outside', '🌿', ['outdoor']], ['Good cause', '🤝', ['community', 'vegan']]];
  const LIKE = { specialty: 'you care where the beans come from and how they are brewed', japanese: 'you like Japanese cafe culture and careful sweets',
    tea: 'you would rather have tea or matcha than coffee', korean: 'you like Korean cafe style and desserts', chinese: 'you want Hong Kong milk tea, Taiwanese bakes or Chinese tea',
    seasia: 'you like Southeast Asian flavors in your cup', southasia: 'you want proper chai', mideast: 'you want Yemeni or Middle Eastern coffee, spiced and made to share',
    mediterranean: 'you like Turkish, Greek or Balkan coffee and a slow table', italian: 'you like your espresso short and Italian', french: 'you are here for the pastry case',
    nordic: 'you like light roasts, cardamom buns and calm rooms', easteuro: 'you like old-world cakes and Central or Eastern European comfort',
    latin: 'you want Latin American or Caribbean coffee and baking', african: 'you want Ethiopian or other African coffee traditions', aussie: 'you like a flat white and a good brunch plate',
    books: 'you like to browse shelves with a drink in hand', games: 'you want something to play while you sip', animals: 'you want animal company with your visit',
    plants: 'you like being surrounded by plants and flowers', music: 'you care what is playing and how it sounds', art: 'you like art, craft or making things around you',
    hobby: 'you like a shop to poke around alongside the coffee', oldschool: 'you like places with decades of history', dessert: 'you have a sweet tooth',
    vegan: 'you eat plant-based', community: 'you like your money going to a cause or a neighborhood', late: 'you want somewhere open in the evening',
    laptop: 'you need to get some work done', outdoor: 'you want to sit outside', alcohol: 'you might switch to wine or a cocktail', roasts: 'you want beans roasted in-house' };
  const SKIP = { nolaptop: 'you need to work on a laptop', cashonly: 'you only carry a card', animals: 'you are allergic to pets or just want a quick coffee to go' };
  const BOROUGHS = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'];
  const CAT = {}, CAT_GROUP = {}, ICON = {}, FEAT = {};
  for (const g of GROUPS) for (const [id, label, icon] of g.cats) { CAT[id] = label; CAT_GROUP[id] = g.id; ICON[id] = icon; }
  for (const [id, label, icon] of FEATS) { FEAT[id] = label; ICON[id] = icon; }
  const LABEL = id => CAT[id] || FEAT[id];
  const SAVE_KEY = 'nycCafes.saved.v1', BEEN_KEY = 'nycCafes.been.v1', CITY_KEY = 'nycCafes.city.v1';
  const CITY_API = 'https://data.cityofnewyork.us/resource/43nn-pn8j.json';
  const CHAINS = /starbucks|dunkin|gregorys|blue bottle|joe coffee|joe the art|bluestone lane|think coffee|birch coffee|paris baguette|maman|la colombe|variety coffee|partners coffee|blank street|pret a manger|tim hortons|le pain quotidien|kung fu tea|gong cha|tiger sugar|coco fresh|vivi bubble|peet'?s|caffe bene|for five|black fox|787 coffee|qahwah house|haraz|moka & co|mokafe|bean & bean|coffee bean|tous les jours|krispy kreme|panera|au bon pain|capital one|ralph'?s coffee|oren'?s|culture espresso|cha cha matcha|matchaful|chalait|boba guys|yaya tea|happy lemon|mccafe|7-eleven|cafe grumpy|stumptown|intelligentsia|devocion|sweetleaf|butler|daily provisions|financier|zucker|baked by melissa|angelina bakery|spot dessert|grace street|tea magic|teazzi|moge tee|heytea|chicha san chen|wanpo|xing fu tang|truedan|machi machi|jooy tea|the alley|sharetea|yi fang|prince tea house|bibble & sip|lady m|magnolia bakery|levain|breads bakery|eataly|whole foods|juice generation|pressed|joe & the juice/i;

  const $ = id => document.getElementById(id);
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
    return el;
  }
  const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter(k => k != null && k !== false));
  const dot = gid => h('span', { class: 'dot', style: 'color:var(--g-' + gid + ');background:currentColor', 'aria-hidden': 'true' });
  const orb = (c, big) => h('span', { class: 'orb' + (big ? ' big' : ''), style: 'color:var(--g-' + CAT_GROUP[c.cats[0]] + ')', 'aria-hidden': 'true' }, h('span', { text: ICON[c.cats[0]] }));
  const miles = (a, b, c, d) => { const R = 3958.8, p = Math.PI / 180, x = (d - b) * p * Math.cos((a + c) * p / 2), y = (c - a) * p; return Math.sqrt(x * x + y * y) * R; };
  const fmtMi = m => m < 0.1 ? Math.round(m * 5280 / 50) * 50 + ' ft' : m.toFixed(m < 10 ? 1 : 0) + ' mi';
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const safeUrl = u => typeof u === 'string' && u.startsWith('https://') ? u : null;
  const ascii = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const titleCase = s => String(s || '').toLowerCase().replace(/(^|[\s\-\/(&.])([a-z])/g, (m, p, ch) => p + ch.toUpperCase()).replace(/'S\b/g, "'s");
  // most scores were read second-hand; name the page a link really opens when it is not the review site itself
  const VIA = [['mapquest.com', 'MapQuest'], ['wanderlog.com', 'Wanderlog'], ['pos.do', 'pos.do'], ['cremaapp.com', 'Crema'], ['tryperdiem.com', 'Per Diem']];
  const via = r => { const d = host(r.u), v = VIA.find(x => d === x[0] || d.endsWith('.' + x[0])); return v && v[1] !== r.s ? ' via ' + v[1] : ''; };
  // one score out of five from several review sites
  function blend(list) {
    const seen = {}, out = [];
    for (const r of list || []) {
      const s = String(r.source || '').trim(), v = Number(r.rating), sc = Number(r.scale) || 5, key = s.toLowerCase();
      if (!s || !(v > 0) || v > sc || seen[key] || !safeUrl(r.url)) continue;
      seen[key] = 1; out.push({ s, v, sc, n: Number(r.count) || 0, u: r.url, five: v / sc * 5 });
    }
    // sites with more reviews count for more, on a log scale so one giant site cannot drown the rest
    const wt = r => r.n ? Math.log10(r.n + 10) : 1, tw = out.reduce((t, r) => t + wt(r), 0);
    return out.length ? { avg: out.reduce((t, r) => t + r.five * wt(r), 0) / tw, list: out } : null;
  }
  const load = k => { try { return new Set(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) { return new Set(); } };
  const store = (k, set) => { try { localStorage.setItem(k, JSON.stringify([...set])); } catch (e) { /* keep in memory */ } };
  const copy = (btn, txt, ok) => { const done = good => { btn.textContent = good ? ok : 'Copying is blocked here'; };
    try { navigator.clipboard.writeText(txt).then(() => done(true), () => done(false)); } catch (e) { done(false); } };

  let cafes = [], city = [], cityShown = 60, cityNote = 'Loading every licensed cafe from the city', byId = {}, stations = null, map = null, listScroll = 0;
  const narrow = () => window.matchMedia('(max-width:820px)').matches;
  const scroller = () => narrow() ? document.querySelector('.panel') : $('scroll');
  const state = { q: '', boro: '', picks: [], only: false, saved: false, hideBeen: false, all: true, sort: 'best', sel: '', spot: null };
  const saved = load(SAVE_KEY), been = load(BEEN_KEY);

  // ---------- matching: how well a cafe fits the picked vibe
  function rate(c) {
    c.hits = state.picks.filter(k => c.cats.includes(k) || c.feat.includes(k));
    c.score = c.hits.reduce((s, k) => s + (c.cats[0] === k ? 3 : 2), 0);
    c.lvl = !c.hits.length ? 0 : (c.hits.length > 1 || c.hits.includes(c.cats[0])) ? 2 : 1;
  }
  function lists() {
    const toks = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    const pool = cafes.filter(c => (!state.boro || c.boro === state.boro) && (!state.saved || saved.has(c.id)) && (!state.hideBeen || !been.has(c.id)) && toks.every(t => c.hay.includes(t)));
    pool.forEach(rate);
    const byName = (a, b) => a.sortName.localeCompare(b.sortName);
    const cmp = state.sort === 'dist' && state.spot ? (a, b) => a.dist - b.dist
      : state.sort === 'hood' ? (a, b) => BOROUGHS.indexOf(a.boro) - BOROUGHS.indexOf(b.boro) || a.hood.localeCompare(b.hood) || byName(a, b)
      : state.sort === 'saved' ? (a, b) => saved.has(b.id) - saved.has(a.id) || byName(a, b)
      : state.sort === 'rating' ? (a, b) => (b.rt ? b.rank : 0) - (a.rt ? a.rank : 0) || byName(a, b)
      : state.sort === 'name' ? byName
      : (a, b) => b.score - a.score || (state.spot ? a.dist - b.dist : 0) || b.rank - a.rank || byName(a, b);
    const more = (state.all || state.saved || toks.length) && !(state.picks.length && state.only)
      ? city.filter(c => !c.dup && (!state.boro || c.boro === state.boro) && (!state.saved || saved.has(c.id)) && (!state.hideBeen || !been.has(c.id)) && toks.every(t => c.hay.includes(t)))
        .sort((a, b) => a.tier - b.tier || (state.spot ? a.dist - b.dist : 0) || a.sortName.localeCompare(b.sortName)) : [];
    if (!state.picks.length) return { top: pool.sort(cmp), rest: [], city: more, vibe: false };
    return { top: pool.filter(c => c.lvl).sort(cmp), rest: state.only ? [] : pool.filter(c => !c.lvl).sort(cmp), city: more, vibe: true };
  }
  const anyFilter = () => !!(state.q || state.boro || state.picks.length || state.saved || state.hideBeen);

  // ---------- photos: free-license pictures from Wikimedia Commons. Hand-picked cafes come from data/photos.json, checked by eye;
  // any other cafe is looked up live when it is opened
  const GENERIC = new Set(['cafe', 'caffe', 'coffee', 'the', 'and', 'bar', 'shop', 'house', 'bakery', 'tea', 'roasters', 'roastery', 'co', 'nyc', 'new', 'york', 'of', 'at', 'pastry', 'patisserie', 'books', 'cafe', 'espresso', 'kitchen', 'company']);
  const PLACE = /^(manhattan|brooklyn|queens|bronx|staten|island|beach|studio)$/; // alone, these do not show that a photo is of the cafe
  const nameTokens = c => ascii(c.name).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(t => t.length > 2 && !GENERIC.has(t));
  const commons = f => { const n = encodeURIComponent(f.split('/').pop()); return { thumb: w => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + f.split('/').slice(0, 2).join('/') + '/' + n + '/' + w + 'px-' + n, page: 'https://commons.wikimedia.org/wiki/File:' + n }; };
  const shipped = r => { const u = commons(r.f); return { t: u.thumb(500), small: u.thumb(250), p: u.page, title: r.f.split('/').pop().replace(/\.[a-z]+$/i, '').replace(/_/g, ' '), a: r.a, l: r.l, y: r.y }; };
  // a photo taken nearby is only shown if its title says it is a street scene, or it could be a stranger's party
  const STREET = /\b(sts?|street|avs?|aves?|avenue|blvd|boulevard|broadway|road|sq|square|plaza|place|corner|storefront|shops)\b|\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec) 20\d\d \d+/i;
  const NOT_STREET = /mapillary|kiss|party|sing|perform|parade|protest|rally|crash|fire|station|train|subway|\bbus|license|wedding|portrait|marathon|nycm|festival|concert|plaque|interior|td \(/i;
  const photoJobs = {};
  function photos(c) {
    const own = (window.PHOTOS || {})[c.id];
    if (own) return Promise.resolve({ named: own.own.map(shipped), nearby: own.near.map(shipped) });
    if (photoJobs[c.id]) return photoJobs[c.id];
    const url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord=' + c.lat + '%7C' + c.lon
      + '&ggsradius=150&ggslimit=40&ggsnamespace=6&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=500&iiextmetadatafilter=LicenseShortName%7CArtist%7CDateTimeOriginal';
    // Commons is often busy, and says so inside a normal 200 answer
    const ask = () => fetch(url).then(r => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(j => { if (j.error) throw new Error(j.error.code); return j; });
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const plain = v => new DOMParser().parseFromString(v || '', 'text/html').body.textContent.trim();
    return photoJobs[c.id] = ask().catch(() => wait(1500).then(ask)).catch(() => wait(3000).then(ask)).then(j => {
      const toks = nameTokens(c).filter(t => !PLACE.test(t)), items = [];
      for (const p of Object.values((j.query && j.query.pages) || {})) {
        const ii = p.imageinfo && p.imageinfo[0];
        if (!ii || !safeUrl(ii.thumburl) || !safeUrl(ii.descriptionurl) || !/\.(jpe?g|png|webp)$/i.test(p.title)) continue;
        const md = ii.extmetadata || {}, val = k => plain(md[k] && md[k].value), title = p.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ');
        const y = Number((val('DateTimeOriginal').match(/(19|20)\d\d/) || [])[0]) || 0;
        items.push({ t: ii.thumburl, p: ii.descriptionurl, title, a: val('Artist').slice(0, 60) || 'Wikimedia Commons contributor', l: val('LicenseShortName') || 'free license', y, i: p.index,
          street: ii.thumbwidth >= ii.thumbheight && y >= 2015 && STREET.test(title) && !NOT_STREET.test(title), named: toks.length > 0 && toks.every(t => ascii(title).includes(t)) });
      }
      items.sort((x, y) => x.i - y.i);
      return { named: items.filter(x => x.named).slice(0, 4), nearby: items.filter(x => !x.named && x.street).slice(0, 2) };
    }).catch(() => { delete photoJobs[c.id]; return { named: [], nearby: [], failed: true }; });
  }
  function pic(c) {
    const o = orb(c), r = (window.PHOTOS || {})[c.id], p = r && r.own[0] && shipped(r.own[0]);
    if (p) { o.classList.add('photo'); o.style.backgroundImage = 'url("' + p.small + '")'; o.title = 'Photo by ' + p.a + ', ' + p.l + ', via Wikimedia Commons'; }
    return o;
  }
  function gallery(c, box) {
    photos(c).then(r => {
      if (state.sel !== c.id) return;
      const fig = x => h('a', { class: 'shot', href: x.p, target: '_blank', rel: 'noopener', title: 'Open on Wikimedia Commons' }, h('img', { src: x.t, alt: x.title, loading: 'lazy', referrerpolicy: 'no-referrer' }),
        h('span', { text: x.title + (x.y && !x.title.includes(x.y) ? ', ' + x.y : '') + ' · ' + x.a + ' · ' + x.l }));
      const kids = [];
      if (r.named.length) kids.push(h('div', { class: 'shots' }, r.named.map(fig)));
      if (r.nearby.length) kids.push(h('h3', { class: 'sub', text: r.named.length ? 'Street photos nearby' : 'No free-license photo of the cafe itself yet. Street photos nearby:' }), h('div', { class: 'shots small' }, r.nearby.map(fig)));
      if (!kids.length) kids.push(h('p', { class: 'ph-none', text: r.failed ? 'Photos could not load right now.' : 'No free-license photos of this spot yet.' }));
      box.replaceChildren(...kids);
    });
  }

  // a walking order for saved cafes: start at the pin (or the far end) and keep going to the nearest next stop
  function crawl(list) {
    const left = list.slice(); let cur;
    if (state.spot) cur = left.sort((a, b) => a.dist - b.dist).shift();
    else { const cx = left.reduce((s, c) => s + c.lon, 0) / left.length, cy = left.reduce((s, c) => s + c.lat, 0) / left.length;
      cur = left.sort((a, b) => miles(cy, cx, b.lat, b.lon) - miles(cy, cx, a.lat, a.lon)).shift(); }
    const order = [cur]; let total = 0;
    while (left.length) { left.sort((a, b) => miles(cur.lat, cur.lon, a.lat, a.lon) - miles(cur.lat, cur.lon, b.lat, b.lon)); total += miles(cur.lat, cur.lon, left[0].lat, left[0].lon); cur = left.shift(); order.push(cur); }
    return { order, total };
  }

  // ---------- list
  function heart(c) {
    const on = saved.has(c.id);
    const b = h('button', { class: 'heart', 'aria-pressed': on ? 'true' : 'false', 'aria-label': (on ? 'Remove ' : 'Save ') + c.name, title: on ? 'Saved' : 'Save',
      onclick: e => { e.stopPropagation(); toggle(saved, SAVE_KEY, c.id); } });
    b.innerHTML = '<svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 13.6S2.2 10.2 2.2 6.1A3.1 3.1 0 0 1 8 4.6a3.1 3.1 0 0 1 5.8 1.5c0 4.1-5.8 7.5-5.8 7.5Z" stroke-linejoin="round"/></svg>';
    return b;
  }
  const facts = c => h('div', { class: 'facts' },
    c.order ? h('span', { class: 'fact order' }, h('b', { text: 'Order ' }), c.order) : null,
    c.feat.map(k => h('span', { class: 'fact' + (c.hits && c.hits.includes(k) ? ' hit' : '') }, h('i', { text: ICON[k], 'aria-hidden': 'true' }), FEAT[k])));
  const catline = c => h('div', { class: 'cats' }, c.cats.map(k => h('span', { class: c.hits && c.hits.includes(k) ? 'hit' : null }, dot(CAT_GROUP[k]), CAT[k])));
  function row(c, i, dim, n) {
    const where = c.hood + ', ' + c.boro + (state.spot ? ' · ' + fmtMi(c.dist) + ' from my pin' : '');
    return h('li', { class: 'row' + (dim ? ' dim' : ''), 'data-id': c.id, style: '--i:' + Math.min(i, 14), onclick: () => select(c.id),
      onmouseenter: () => map && map.hover(c.id), onmouseleave: () => map && map.hover(null) },
      n ? h('span', { class: 'stop', text: n }) : pic(c),
      h('div', { class: 'main' },
        h('div', { class: 'head' },
          h('div', null, h('h2', null, h('button', { text: c.name, onclick: e => { e.stopPropagation(); select(c.id); } })), h('div', { class: 'where', text: where })),
          h('div', { class: 'side' }, c.rt ? h('span', { class: 'stars', title: c.rt.list.length > 1 ? 'Average of ' + c.rt.list.length + ' review sites' : 'On ' + c.rt.list[0].s, text: '★ ' + c.rt.avg.toFixed(1) }) : null, state.picks.length && c.lvl ? h('span', { class: 'match l' + c.lvl, text: c.lvl > 1 ? '✦ Great match' : 'Match' }) : null,
            been.has(c.id) ? h('span', { class: 'beenmark', title: 'You have been here', text: '✓' }) : null, heart(c))),
        h('p', { text: c.known }), facts(c), catline(c)));
  }
  const gradeText = c => c.grade ? 'Grade ' + c.grade + (c.gdate ? ', ' + c.gdate : '') : (c.last ? 'Not graded yet, inspected ' + c.last : null);
  function rowCity(c, i) {
    return h('li', { class: 'row cityrow', 'data-id': c.id, style: '--i:' + Math.min(i, 14), onclick: () => select(c.id) },
      h('span', { class: 'cdot t' + c.tier, 'aria-hidden': 'true' }),
      h('div', { class: 'main' }, h('div', { class: 'head' },
        h('div', null, h('h2', null, h('button', { text: c.name, onclick: e => { e.stopPropagation(); select(c.id); } })),
          h('div', { class: 'where', text: c.addr + ', ' + c.boro + (state.spot ? ' · ' + fmtMi(c.dist) + ' away' : '') })),
        h('div', { class: 'side' }, c.tier === 3 ? h('span', { class: 'match l1', text: 'Chain' }) : null, c.grade ? h('span', { class: 'grade', title: 'City health grade', text: c.grade }) : null,
          been.has(c.id) ? h('span', { class: 'beenmark', title: 'You have been here', text: '✓' }) : null, heart(c)))));
  }
  function render() {
    const L = lists(), all = L.top.concat(L.rest), kids = [], C = L.city;
    let route = null, top = L.top;
    if (state.saved && top.length > 1 && !L.vibe) {
      const cr = crawl(top); top = cr.order; route = top;
      kids.push(h('li', { class: 'crawl' }, h('b', { text: 'Saved crawl · ' + top.length + ' stops' }),
        h('span', { text: fmtMi(cr.total) + ' between stops in a straight line, starting ' + (state.spot ? 'nearest your pin' : 'at ' + top[0].name) + '. The gold line on the map follows this order.' }),
        h('button', { class: 'linkbtn', text: 'Copy this list', onclick: e => copy(e.currentTarget, top.map((c, i) => (i + 1) + '. ' + c.name + ' · ' + c.addr + ', ' + c.hood + ', ' + c.boro).join('\n'), 'Copied ' + top.length + ' cafes') })));
    }
    if (L.vibe) kids.push(h('li', { class: 'sec' }, h('b', { text: 'Your vibe' }), ' ' + top.length + (top.length === 1 ? ' cafe' : ' cafes') + ', best match first'));
    top.forEach((c, i) => kids.push(row(c, i, false, route ? i + 1 : 0)));
    if (L.vibe && L.rest.length) kids.push(h('li', { class: 'sec' }, h('b', { text: 'Everything else' }), ' ' + L.rest.length + ' that sit outside it'));
    L.rest.forEach((c, i) => kids.push(row(c, top.length + i, true)));
    if (C.length) {
      kids.push(h('li', { class: 'sec' }, h('b', { text: 'Every other licensed cafe' }), ' ' + C.length.toLocaleString() + ' from city records, independents first'));
      C.slice(0, cityShown).forEach((c, i) => kids.push(rowCity(c, i)));
      if (C.length > cityShown) kids.push(h('li', { class: 'morerow' }, h('button', { class: 'pill', text: 'Show 60 more of ' + (C.length - cityShown).toLocaleString(), onclick: () => { cityShown += 60; render(); } })));
    } else if (state.all && !city.length) kids.push(h('li', { class: 'sec', text: cityNote }));
    $('list').replaceChildren(...kids);
    $('empty').hidden = all.length + C.length > 0;
    $('count').textContent = L.vibe ? top.length + ' match your vibe' : (all.length + C.length).toLocaleString() + (all.length + C.length === 1 ? ' cafe' : ' cafes') + ' · ' + all.length + ' hand-picked';
    $('btn-all').setAttribute('aria-pressed', state.all ? 'true' : 'false');
    $('btn-clear').hidden = !anyFilter();
    $('btn-only').hidden = !L.vibe; $('btn-only').setAttribute('aria-pressed', state.only ? 'true' : 'false');
    $('n-tune').textContent = state.picks.length || '';
    $('n-saved').textContent = saved.size;
    $('btn-saved').setAttribute('aria-pressed', state.saved ? 'true' : 'false');
    for (const b of $('boroughs').children) b.setAttribute('aria-pressed', (b.dataset.b || '') === state.boro ? 'true' : 'false');
    for (const b of document.querySelectorAll('.chip[data-k]')) b.setAttribute('aria-pressed', state.picks.includes(b.dataset.k) ? 'true' : 'false');
    for (const b of $('moods').children) b.setAttribute('aria-pressed', b.picks.every(k => state.picks.includes(k)) ? 'true' : 'false');
    $('chip-been').setAttribute('aria-pressed', state.hideBeen ? 'true' : 'false');
    const tags = [];
    const tag = (label, remove) => tags.push(h('span', { class: 'tag' }, label, h('button', { 'aria-label': 'Remove ' + label, text: '×', onclick: remove })));
    if (state.q) tag('“' + state.q + '”', () => { state.q = ''; $('q').value = ''; render(); });
    if (state.boro) tag(state.boro, () => { state.boro = ''; render(); });
    for (const k of state.picks.slice(0, 4)) tag(ICON[k] + ' ' + LABEL(k), () => { state.picks = state.picks.filter(x => x !== k); render(); });
    if (state.picks.length > 4) tags.push(h('button', { class: 'tag more', text: '+' + (state.picks.length - 4) + ' more in Fine-tune', onclick: () => togglePop(true) }));
    if (state.saved) tag('Saved', () => { state.saved = false; render(); });
    if (state.hideBeen) tag('Not been yet', () => { state.hideBeen = false; render(); });
    $('active').replaceChildren(...tags);
    if (!$('sort').querySelector('[value="' + state.sort + '"]')) state.sort = 'best';
    $('sort').value = state.sort;
    $('sort').querySelector('[value="dist"]').disabled = !state.spot;
    if (map) { map.setMarkers(C.map(cityMarker).concat(all.map(c => marker(c, L.vibe)))); map.setRoute(route); }
  }
  const marker = (c, vibe) => ({ id: c.id, tier: 1, name: c.name, sub: c.hood, icon: ICON[c.cats[0]], rt: c.rt && c.rt.avg, g: CAT_GROUP[c.cats[0]], saved: saved.has(c.id), dim: !!vibe && !c.lvl, lvl: vibe ? c.lvl : 1, lon: c.lon, lat: c.lat });
  const cityMarker = c => ({ id: c.id, tier: c.tier, name: c.name, sub: c.addr + (c.grade ? ' · grade ' + c.grade : ''), saved: saved.has(c.id), lon: c.lon, lat: c.lat });
  const shownMarkers = () => { const L = lists(); return (L.vibe && L.top.length ? L.top : L.top.concat(L.rest)).map(c => marker(c, false)); };

  function toggle(set, key, id) {
    if (set.has(id)) set.delete(id); else set.add(id);
    store(key, set); render();
    if (state.sel) renderDetail();
  }

  // ---------- detail
  function nearestStation(c) {
    if (!stations) return null;
    let best = null, bd = 1e9;
    for (const s of stations) { const d = miles(c.lat, c.lon, s[1], s[0]); if (d < bd) { bd = d; best = s; } }
    return best && bd < 1.5 ? { name: best[2], d: bd } : null;
  }
  function renderDetail() {
    const c = byId[state.sel], el = $('detail');
    if (!c) { el.hidden = true; $('listview').hidden = false; return; }
    if (c.city) return renderCity(c, el);
    rate(c);
    const shots = h('div', { class: 'photos' }, h('p', { class: 'ph-none', text: 'Looking for photos' }));
    gallery(c, shots);
    const line = (k, v) => v ? h('div', null, h('dt', { text: k }), h('span', { class: 'lead', 'aria-hidden': 'true' }), h('dd', null, v)) : null;
    const st = nearestStation(c);
    const near = cafes.filter(o => o !== c).map(o => [miles(c.lat, c.lon, o.lat, o.lon), o]).sort((a, b) => a[0] - b[0]).slice(0, 4);
    const place = c.name + ', ' + c.addr + ', ' + (c.boro === 'Manhattan' ? 'New York' : c.boro) + ', NY ' + (c.zip || '');
    const gq = encodeURIComponent(place);
    const src = (c.src || []).map(safeUrl).filter(Boolean);
    const like = c.cats.concat(c.feat).map(k => LIKE[k]).filter(Boolean).slice(0, 4);
    const skip = c.feat.concat(c.cats).map(k => SKIP[k]).filter(Boolean);
    const isSaved = saved.has(c.id), isBeen = been.has(c.id);
    put(el,
      h('button', { class: 'back', text: '← All cafes', onclick: () => select('') }),
      h('div', { class: 'hero' }, orb(c, true), h('div', null, catline(c), h('h2', { text: c.name, tabindex: '-1', id: 'detail-title' }), h('div', { class: 'where', text: c.hood + ', ' + c.boro }))),
      state.picks.length ? h('div', { class: 'fit l' + c.lvl }, c.lvl ? (c.lvl > 1 ? '✦ Great match for your vibe: ' : 'Matches your vibe on ') + c.hits.map(LABEL).join(', ') : 'Outside the vibe you picked, but here is why people go.') : null,
      c.rt ? h('div', { class: 'rating' }, h('b', { text: '★ ' + c.rt.avg.toFixed(1) }),
        h('span', { text: c.rt.list.length > 1 ? 'average across ' + c.rt.list.length + ' review sites' : 'on ' + c.rt.list[0].s }),
        h('div', { class: 'srcs' }, c.rt.list.map(r => h('a', { href: r.u, target: '_blank', rel: 'noopener', text: r.s + ' ' + r.v + (r.sc !== 5 ? '/' + r.sc : '') + (r.n ? ' (' + r.n.toLocaleString() + ')' : '') + via(r) + ' ↗' }))),
        h('small', { text: 'Scores collected in December 2026. “Via” means the score was read on that listing page, so the original site may have moved on.' })) : null,
      h('p', { class: 'lede', text: c.known }), shots,
      h('div', { class: 'verdict' },
        h('div', { class: 'yes' }, h('h3', { text: 'You will like it if' }), h('ul', null, like.map(t => h('li', { text: t })))),
        skip.length ? h('div', { class: 'no' }, h('h3', { text: 'Maybe skip it if' }), h('ul', null, skip.map(t => h('li', { text: t })))) : null),
      h('dl', { class: 'menu' },
        line('Order', c.order),
        line('Pouring since', c.since ? String(c.since) : null),
        line('Address', c.addr + ', ' + c.boro + (c.zip ? ' ' + c.zip : '')),
        line(c.boro === 'Staten Island' ? 'Nearest train' : 'Nearest subway', st ? st.name + ', about ' + fmtMi(st.d) + (st.d < 1 ? ' (' + Math.max(1, Math.round(st.d * 20)) + ' min walk)' : '') : null),
        c.rec ? line('City health grade', gradeText(c.rec)) : null,
        c.feat.length ? line('Good to know', h('span', { class: 'facts' }, c.feat.map(k => h('span', { class: 'fact' }, h('i', { text: ICON[k], 'aria-hidden': 'true' }), FEAT[k])))) : null,
        state.spot ? line('From my pin', fmtMi(c.dist) + ' in a straight line') : null),
      h('div', { class: 'actions' },
        h('button', { class: 'btn save', 'aria-pressed': isSaved ? 'true' : 'false', text: isSaved ? '♥ Saved' : '♡ Save', onclick: () => toggle(saved, SAVE_KEY, c.id) }),
        h('button', { class: 'btn been', 'aria-pressed': isBeen ? 'true' : 'false', text: isBeen ? '✓ Been here' : 'Mark as been', onclick: () => toggle(been, BEEN_KEY, c.id) }),
        safeUrl(c.web) ? h('a', { class: 'btn primary', href: c.web, target: '_blank', rel: 'noopener', text: (/instagram|facebook/.test(host(c.web)) ? 'Their page' : 'Website') + ' ↗' }) : null,
        h('a', { class: 'btn', href: 'https://www.google.com/maps/search/?api=1&query=' + gq, target: '_blank', rel: 'noopener', text: 'Photos & reviews on Google Maps ↗' }),
        h('a', { class: 'btn', href: 'https://www.google.com/maps/dir/?api=1&destination=' + gq, target: '_blank', rel: 'noopener', text: 'Directions ↗' }),
        h('button', { class: 'btn', text: 'Copy address', onclick: e => copy(e.currentTarget, place, 'Copied') })),
      h('h3', { class: 'sub', text: 'Also nearby' }),
      h('ul', { class: 'near' }, near.map(([d, o]) => h('li', null, h('button', { onclick: () => select(o.id) }, h('i', { text: ICON[o.cats[0]] + ' ', 'aria-hidden': 'true' }), o.name), h('span', { text: fmtMi(d) })))),
      h('p', { class: 'checked' }, (c.chk > 1 ? 'Checked open twice, independently,' : 'Checked open') + ' in December 2026' + (src.length ? ' against ' : '.'),
        src.flatMap((u, i) => [i ? ', ' : '', h('a', { href: u, target: '_blank', rel: 'noopener', text: host(u) })]),
        src.length ? '. ' : ' ', 'Hours change often, so look at the cafe’s own page before you go.'));
    $('listview').hidden = true; el.hidden = false;
  }

  function renderCity(c, el) {
    const line = (k, v) => v ? h('div', null, h('dt', { text: k }), h('span', { class: 'lead', 'aria-hidden': 'true' }), h('dd', null, v)) : null;
    const st = nearestStation(c), place = c.name + ', ' + c.addr + ', ' + (c.boro === 'Manhattan' ? 'New York' : c.boro) + ', NY ' + (c.zip || ''), gq = encodeURIComponent(place);
    const isSaved = saved.has(c.id), isBeen = been.has(c.id);
    const shots = h('div', { class: 'photos' }, h('p', { class: 'ph-none', text: 'Looking for photos' }));
    gallery(c, shots);
    put(el,
      h('button', { class: 'back', text: '← All cafes', onclick: () => select('') }),
      h('div', { class: 'hero' }, h('span', { class: 'cdot big t' + c.tier, 'aria-hidden': 'true' }), h('div', null, h('h2', { text: c.name, tabindex: '-1', id: 'detail-title' }), h('div', { class: 'where', text: c.boro + (c.tier === 3 ? ' · chain' : '') }))),
      h('div', { class: 'fit' }, 'From the city’s list of licensed coffee and tea shops. It has not been hand-reviewed for this guide, so there is no write-up yet.'),
      shots,
      h('dl', { class: 'menu' }, line('Address', c.addr + ', ' + c.boro + (c.zip ? ' ' + c.zip : '')), line('City health grade', gradeText(c)), line('Last inspected', c.last),
        line(c.boro === 'Staten Island' ? 'Nearest train' : 'Nearest subway', st ? st.name + ', about ' + fmtMi(st.d) + (st.d < 1 ? ' (' + Math.max(1, Math.round(st.d * 20)) + ' min walk)' : '') : null),
        state.spot ? line('From my pin', fmtMi(c.dist) + ' in a straight line') : null),
      h('div', { class: 'actions' },
        h('button', { class: 'btn save', 'aria-pressed': isSaved ? 'true' : 'false', text: isSaved ? '♥ Saved' : '♡ Save', onclick: () => toggle(saved, SAVE_KEY, c.id) }),
        h('button', { class: 'btn been', 'aria-pressed': isBeen ? 'true' : 'false', text: isBeen ? '✓ Been here' : 'Mark as been', onclick: () => toggle(been, BEEN_KEY, c.id) }),
        h('a', { class: 'btn primary', href: 'https://www.google.com/maps/search/?api=1&query=' + gq, target: '_blank', rel: 'noopener', text: 'Photos & reviews on Google Maps ↗' }),
        h('a', { class: 'btn', href: 'https://www.google.com/maps/dir/?api=1&destination=' + gq, target: '_blank', rel: 'noopener', text: 'Directions ↗' }),
        h('button', { class: 'btn', text: 'Copy address', onclick: e => copy(e.currentTarget, place, 'Copied') })),
      h('p', { class: 'checked', text: 'Source: NYC Department of Health restaurant inspection records, which list places with an active permit.' }));
    $('listview').hidden = true; el.hidden = false;
  }

  // ---------- every licensed coffee and tea shop, live from NYC Open Data
  // Starbucks, Dunkin' and other corporate chains are left out altogether (data/corporate.json); smaller chains stay
  const plain = s => ' ' + ascii(s).replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  const corporate = name => { const n = plain(name); return window.CORPORATE.some(c => n.includes(' ' + c + ' ')); };
  function useCity(rows) {
    city = rows.filter(r => !corporate(r.n)).map(r => {
      const name = titleCase(r.n), addr = titleCase(r.a);
      return { id: 'nyc-' + r.c, city: true, name, addr, boro: r.b, zip: r.z || '', lat: r.y, lon: r.x, grade: r.g || '', gdate: r.gd || '', last: r.l || '', tier: CHAINS.test(r.n) ? 3 : 2,
        cats: [], feat: [], dist: 0, sortName: name.toLowerCase(), hay: ascii(name + ' ' + addr + ' ' + r.b + ' ' + (r.z || '')) };
    });
    // a hand-picked cafe that is also in the city list is shown once, with its health grade attached
    for (const c of cafes) {
      const toks = nameTokens(c); let best = null, bd = 0.045;
      for (const r of city) { const d = miles(c.lat, c.lon, r.lat, r.lon); if (d < bd && (d < 0.012 || toks.some(t => r.hay.includes(t)))) { bd = d; best = r; } }
      if (best) { best.dup = true; c.rec = best; }
    }
    for (const r of city) if (!r.dup) byId[r.id] = r;
    if (state.spot) for (const r of city) r.dist = miles(state.spot[1], state.spot[0], r.lat, r.lon);
    render(); if (state.sel && byId[state.sel]) renderDetail();
    const want = decodeURIComponent(location.hash.slice(1)); if (!state.sel && byId[want]) select(want, { quiet: true });
  }
  function loadCity() {
    try { const c = JSON.parse(localStorage.getItem(CITY_KEY) || 'null'); if (c && Date.now() - c.t < 6048e5 && c.rows && c.rows.length > 500) return useCity(c.rows); } catch (e) { /* refetch */ }
    const q = s => CITY_API + '?' + s.split('&').map(p => { const i = p.indexOf('='); return p.slice(0, i) + '=' + encodeURIComponent(p.slice(i + 1)); }).join('&');
    const w = "cuisine_description='Coffee/Tea'";
    Promise.all([
      fetch(q('$select=camis,dba,boro,building,street,zipcode,latitude,longitude,max(inspection_date) as last&$where=' + w + '&$group=camis,dba,boro,building,street,zipcode,latitude,longitude&$limit=20000')).then(r => r.json()),
      fetch(q("$select=camis,grade,grade_date&$where=" + w + " AND grade in('A','B','C')&$order=grade_date DESC&$limit=50000")).then(r => r.json())
    ]).then(([rows, grades]) => {
      if (!Array.isArray(rows) || !Array.isArray(grades)) throw new Error('bad response');
      const g = {}; for (const x of grades) if (!g[x.camis]) g[x.camis] = x;
      const day = s => s && s.slice(0, 4) > '1901' ? new Date(s).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
      const out = [];
      for (const r of rows) {
        const y = Number(r.latitude), x = Number(r.longitude);
        if (!r.dba || !(y > 40.4 && y < 41 && x > -74.3 && x < -73.6) || !BOROUGHS.includes(r.boro)) continue;
        out.push({ c: r.camis, n: r.dba, a: ((r.building || '') + ' ' + (r.street || '')).replace(/\s+/g, ' ').trim(), b: r.boro, z: r.zipcode, y: +y.toFixed(6), x: +x.toFixed(6),
          g: g[r.camis] ? g[r.camis].grade : '', gd: g[r.camis] ? day(g[r.camis].grade_date) : '', l: day(r.last) });
      }
      try { localStorage.setItem(CITY_KEY, JSON.stringify({ t: Date.now(), rows: out })); } catch (e) { /* too big to cache, fine */ }
      useCity(out);
    }).catch(() => { cityNote = 'The city’s licence list could not load right now, so only the hand-picked cafes are shown. Reload to try again.'; render(); });
  }

  function select(id, opts) {
    opts = opts || {};
    if (id && !byId[id]) id = '';
    if (!state.sel && id) listScroll = scroller().scrollTop;
    const was = state.sel;
    state.sel = id;
    if (id) {
      renderDetail(); const box = scroller(); box.scrollTop = narrow() ? box.scrollTop + $('scroll').getBoundingClientRect().top - box.getBoundingClientRect().top : 0;
      if (map) map.select(byId[id].city ? cityMarker(byId[id]) : marker(byId[id], false), opts.fly);
      if (!opts.quiet) { const t = $('detail-title'); if (t) t.focus({ preventScroll: true }); }
    } else {
      $('detail').hidden = true; $('listview').hidden = false; scroller().scrollTop = listScroll;
      if (map) map.select(null);
    }
    if (!opts.fromHash && was !== id) {
      try { if (id) location.hash = id; else if (location.hash) history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* hash is a nicety */ }
    }
  }

  // ---------- controls
  const pick = keys => { const on = keys.every(k => state.picks.includes(k));
    state.picks = on ? state.picks.filter(k => !keys.includes(k)) : state.picks.concat(keys.filter(k => !state.picks.includes(k)));
    if (state.picks.length && state.sort !== 'dist') state.sort = 'best';
    if (state.sel) select(''); render(); };
  const chip = (key, label, n) => h('button', { class: 'chip', 'data-k': key, 'aria-pressed': 'false', disabled: n === 0, onclick: () => pick([key]) },
    h('i', { text: ICON[key] + ' ', 'aria-hidden': 'true' }), label, h('span', { class: 'n', text: n }));
  function buildControls() {
    const count = f => cafes.filter(f).length;
    $('moods').replaceChildren(...MOODS.map(([label, icon, picks]) => { const b = h('button', { class: 'mood', 'aria-pressed': 'false', onclick: () => pick(picks) }, h('i', { text: icon, 'aria-hidden': 'true' }), label); b.picks = picks; return b; }));
    $('pop-tune').replaceChildren(...GROUPS.flatMap(g => [h('h3', null, dot(g.id), g.label),
      h('div', { class: 'chips' }, g.cats.map(([id, label]) => chip(id, label, count(c => c.cats.includes(id)))))]),
      h('h3', { text: 'Good to know' }), h('div', { class: 'chips' }, FEATS.map(([id, label]) => chip(id, label, count(c => c.feat.includes(id))))),
      h('h3', { text: 'Your list' }), h('div', { class: 'chips' }, h('button', { class: 'chip', id: 'chip-been', 'aria-pressed': 'false', onclick: () => { state.hideBeen = !state.hideBeen; render(); } }, 'Hide places I have been')),
      h('div', { class: 'popfoot' }, h('button', { class: 'linkbtn', text: 'Clear my vibe', onclick: () => { state.picks = []; render(); } }), h('button', { class: 'linkbtn', text: 'Done', onclick: () => togglePop(false) })));
    $('boroughs').replaceChildren(h('button', { class: 'pill', 'data-b': '', text: 'All five', onclick: () => { state.boro = ''; render(); } }),
      ...BOROUGHS.map(b => h('button', { class: 'pill', 'data-b': b, onclick: () => { state.boro = state.boro === b ? '' : b; render(); if (state.boro) map.fit(shownMarkers()); } },
        b === 'Bronx' ? 'The Bronx' : b, h('span', { class: 'n', text: count(c => c.boro === b) }))));
    $('legend').replaceChildren(...GROUPS.map(g => h('span', null, dot(g.id), g.label)));
  }
  function togglePop(open) {
    open = open == null ? $('pop-tune').hidden : open;
    $('pop-tune').hidden = !open; $('btn-tune').setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function setSpot(spot) {
    state.spot = spot;
    for (const c of cafes.concat(city)) c.dist = spot ? miles(spot[1], spot[0], c.lat, c.lon) : 0;
    if (spot && !state.picks.length) state.sort = 'dist'; else if (!spot && state.sort === 'dist') state.sort = 'best';
    if (map) { map.setSpot(spot ? spot[0] : null, spot ? spot[1] : null); map.setPick(false); }
    const b = $('btn-pin'); b.textContent = spot ? 'Remove my pin' : 'Drop my pin'; b.setAttribute('aria-pressed', 'false');
    render(); if (state.sel) renderDetail();
  }

  // ---------- boot
  function start(snap) {
    snap = snap || {};
    for (const k of ['q', 'boro', 'saved', 'sort', 'sel', 'only', 'hideBeen', 'all']) if (snap[k] != null) state[k] = snap[k];
    if (Array.isArray(snap.picks)) state.picks = snap.picks;
    let style = 'bright'; try { style = localStorage.getItem('nycCafes.style') || 'bright'; } catch (e) { /* default */ }
    map = window.CafeMap($('map'), { style,
      onSelect: id => select(id, { fly: false }),
      onHover: id => { for (const r of document.querySelectorAll('.row.hover')) r.classList.remove('hover'); if (id) { const r = document.querySelector('.row[data-id="' + id + '"]'); if (r) r.classList.add('hover'); } },
      onPick: (lon, lat) => setSpot([lon, lat])
    });
    $('q').value = state.q;
    $('q').addEventListener('input', e => { state.q = e.target.value.trim(); if (state.sel) select(''); render(); });
    $('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
    $('btn-tune').addEventListener('click', () => togglePop());
    $('btn-only').addEventListener('click', () => { state.only = !state.only; render(); });
    $('btn-saved').addEventListener('click', () => { state.saved = !state.saved; if (state.sel) select(''); render(); if (state.saved && saved.size) map.fit(shownMarkers()); });
    $('btn-clear').addEventListener('click', () => { Object.assign(state, { q: '', boro: '', picks: [], saved: false, hideBeen: false, only: false }); $('q').value = ''; render(); });
    $('btn-random').addEventListener('click', () => { const L = lists(), l = L.top.length ? L.top : L.rest; if (l.length) select(l[Math.floor(Math.random() * l.length)].id); });
    $('btn-fit').addEventListener('click', () => map.fit(shownMarkers()));
    $('btn-all').addEventListener('click', () => { state.all = !state.all; cityShown = 60; render(); });
    $('btn-style').addEventListener('click', () => { style = style === 'bright' ? 'night' : 'bright'; map.setStyle(style); $('btn-style').textContent = style === 'bright' ? 'Night map' : 'Bright map'; try { localStorage.setItem('nycCafes.style', style); } catch (e) { /* fine */ } });
    $('btn-style').textContent = style === 'bright' ? 'Night map' : 'Bright map';
    $('btn-near').addEventListener('click', e => { const b = e.currentTarget; b.textContent = 'Finding you'; map.locate((p, why) => {
      if (!p) { b.textContent = why === 'denied' ? 'Location is blocked. Drop a pin instead' : why === 'away' ? 'You are outside NYC. Drop a pin instead' : 'Could not find you. Try again'; return; }
      b.textContent = 'Near me'; state.sort = 'dist'; setSpot(p); map.flyTo(p[0], p[1], 15); }); });
    $('btn-pin').addEventListener('click', e => {
      const b = e.currentTarget;
      if (state.spot) return setSpot(null);
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Now click the map' : 'Drop my pin'; map.setPick(on);
    });
    window.addEventListener('hashchange', () => { const id = decodeURIComponent(location.hash.slice(1)); if (id !== state.sel) select(byId[id] ? id : '', { fromHash: true }); });
    window.addEventListener('claude:export', e => {
      try {
        e.detail.setRows('#list', cafes.map(c => ({ Cafe: c.name, Neighborhood: c.hood, Borough: c.boro, Address: c.addr + (c.zip ? ', NY ' + c.zip : ''),
          Tastes: c.cats.map(k => CAT[k]).join('; '), 'Known for': c.known, Order: c.order || '', 'Good to know': c.feat.map(k => FEAT[k]).join('; '),
          Website: c.web || '', Saved: saved.has(c.id) ? 'yes' : '', Been: been.has(c.id) ? 'yes' : '' })));
      } catch (err) { /* export is optional */ }
    });

    Promise.resolve(window.CAFES).then(data => {
      cafes = data;
      for (const c of cafes) {
        c.rt = blend(c.ratings);
        // for ordering only: pull scores with few reviews toward a typical 4.2 so a 5.0 from a dozen people does not lead the list
        const votes = c.rt ? c.rt.list.reduce((t, r) => t + r.n, 0) : 0; c.rank = c.rt ? (c.rt.avg * votes + 4.2 * 40) / (votes + 40) : 4.0;
        byId[c.id] = c; c.feat = c.feat || []; c.dist = 0;
        c.sortName = c.name.replace(/^(the|a|an)\s+/i, '').toLowerCase();
        c.hay = [c.name, c.hood, c.boro, c.addr, c.zip, c.known, c.order, c.cats.map(k => CAT[k]).join(' '), c.feat.map(k => FEAT[k]).join(' ')].join(' ').toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ' + c.name.toLowerCase();
      }
      state.picks = state.picks.filter(LABEL);
      buildControls();
      if (Array.isArray(snap.spot)) setSpot(snap.spot); else render();
      $('foot').textContent = cafes.length + ' hand-picked niche cafes come first, each confirmed open in December 2026. Below them is every other coffee and tea shop with an active city permit, loaded live from NYC Open Data. '
        + 'Scores are averages of what public review sites showed in December 2026. Photos are free-license pictures from Wikimedia Commons. Hours are left out because they change.';
      const hashId = decodeURIComponent(location.hash.slice(1));
      const sel = byId[hashId] ? hashId : byId[state.sel] ? state.sel : '';
      state.sel = '';
      if (snap.view) map.setView(snap.view); else map.fit(shownMarkers(), false);
      if (sel) select(sel, { quiet: true, fly: !snap.view });
    });
    stations = window.STATIONS; loadCity();

    if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
      window.claude.hot.snapshot(() => ({ q: state.q, boro: state.boro, picks: state.picks, only: state.only, hideBeen: state.hideBeen, all: state.all, saved: state.saved,
        sort: state.sort, sel: state.sel, spot: state.spot, view: map.getView() }));
    }
  }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
})();
