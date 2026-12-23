/* The page: what is chosen, the top row, the title line, the list, the filter, search, saved cafes, a cafe's own page and its photos.
   The map is map.js (window.Atlas) and is only ever asked through its few methods. Needs data.js, core.js, more.js, types.js, signs.js, words.js.
   Durations and easings come from Site.T and Site.E. window.Page at the end is what quiz.js works with. */
(() => {
'use strict';
const { TYPES, T, E, typeOf, still } = Site, W = window.Words, { more, plain, cap, num, many, KIND, FEAT, wordsOf, found, answers } = W;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], body = document.body, wide = matchMedia('(min-width: 900px)');
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';'), url = u => esc(W.safe(u));
const NEW_TAB = 'target="_blank" rel="noopener"', byId = Core.byId, typeById = Object.fromEntries(TYPES.map(t => [t.id, t]));
const wait = ms => new Promise(ok => setTimeout(ok, ms));

/* ================================================================ symbols the shared set does not have, in the same hand */
const s = d => `<path d="${d}"/>`, l = (d, w = 2.2) => `<path fill="none" stroke-width="${w}" d="${d}"/>`, cut = (d, w = 1.5) => `<path fill="none" stroke="var(--k,#fff)" stroke-width="${w}" d="${d}"/>`;
const EXTRA = {
  star: s('m12 3 2.700 5.900 6.300.8-4.700 4.300 1.300 6.300L12 17.200l-5.600 3.100L7.700 14 3 9.700l6.300-.8z'),
  clock: '<circle cx="12" cy="12" r="9" fill="none" stroke-width="2.200"/>' + l('M12 6.800V12l3.500 2.300'),
  phone: s('M6.500 3h3l1.700 4.700-2.200 1.800c1 2.300 2.700 4.200 5.200 5.400l2-2.200 4.300 1.900v3.300c0 1.700-1.300 2.800-2.900 2.600C10 19.600 4.500 14 3.700 6.300 3.500 4.500 4.700 3 6.500 3z'),
  wifi: l('M2.500 9.300c5.400-5 13.600-5 19 0M6 13.300c3.400-3.100 8.600-3.100 12 0', 2.300) + '<circle cx="12" cy="18" r="1.900"/>',
  step: '<circle cx="10.500" cy="3.700" r="1.700"/>' + l('M10.500 8v5.500h5.700l2.300 6') + l('M10.500 10.500h4.500', 1.900) + l('M7.300 12.300a5 5 0 1 0 6.500 6.500'),
  menu: s('M5 2.500h14v19H5z') + cut('M8.500 7.500h7M8.500 12h7M8.500 16.500h4'),
  toilet: '<circle cx="7" cy="4" r="1.800"/><circle cx="17" cy="4" r="1.800"/>' + s('M4.700 8h4.600v6.500H8.500V21h-3v-6.500h-.8z') + s('M17 8l3.300 8h-1.900v5h-2.800v-5h-1.900z') + l('M12 3v18', 1.200),
  quiet: s('M3 9.500h3.500L11.500 5v14L6.500 14.500H3z') + l('m15.500 9 6 6M21.500 9l-6 6'),
  small: l('M5.500 5.500h13v13h-13z', 2.400) + '<circle cx="12" cy="12" r="1.800"/>',
  linger: s('M6 4.500h12v7H6z') + s('M2.500 9.500H6v5h12v-5h3.500V19h-19z') + l('M5 20v1.500M19 20v1.500'),
  leaf: s('M20.500 3.500c.8 9.500-3.500 15.500-10.500 15.500-3 0-5.500-2-5.500-5.500C4.500 7 11 4 20.500 3.500z') + l('M3 21.500 9.500 15')
};
const icon = (name, opts) => EXTRA[name] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="ic" aria-hidden="true"><g fill="currentColor" stroke="currentColor" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${EXTRA[name]}</g></svg>` : Site.icon(name, opts);
// a cafe's disc: the symbol says what sort of place it is, the colour which family. One from the city's list with no known family stays grey, never a guess
const kindIcon = c => icon(Site.kindOf(c) || 'cafe'), tone = c => { const t = typeOf(c); return t ? 't-' + t.id : 't-none'; };
const disc = c => `<i class="disc ${tone(c)}">${kindIcon(c)}</i>`;

/* ---------------------------------------------------------------- New York's own signs (signs.js). Three places, one function each.
   One reading everywhere: the symbol says what sort of place it is, the colour says which family. The signs wear the same symbols as the discs */
Signs.symbols(Object.fromEntries([...Object.keys(Site.KINDS), ...TYPES.map(t => t.icon)].map(k => [k, { svg: Site.raw(k) }])));
const node = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const whereOf = c => `${W.kindOf(c)} ${W.inn(W.areaOf(c))}${W.the(W.areaOf(c))}`;
// the corner a cafe stands on, as its two green street plates
function cornerOf(c, tight) { const two = W.corner(c); if (two.length < 2) return ''; const long = Math.max(...two.map(s => s.length)); return (tight && long > 11 ? html => html.replace('class="pl"', `class="pl" style="font-size:${Math.max(12.5, 158 / long).toFixed(1)}px"`) : html => html)(Signs.plates(two, `Corner of ${W.street(two[0])} and ${W.street(two[1])}`)); } // tight: in a row, where long names are set smaller
/* signOf: the sign over a cafe's page, in the way of its family. It needs a width, so hang() puts it up once the page stands.
   A cafe from the city's list with no known family gets a plain board in the same place, never a guess */
function signOf(c) {
  const el = node(`<div class="sign${W.corner(c).length < 2 ? ' bare' : ''}"></div>`), t = typeOf(c);
  if (!t) { el.classList.add('board'); el.innerHTML = `${cornerOf(c) ? `<div class="sg-post">${cornerOf(c)}</div>` : ''}<div class="b-face"><h1 tabindex="-1">${esc(c.name)}</h1><p>${disc(c)}<span>${esc(whereOf(c))}</span>${scoreOf(c)}</p></div>`; el.hang = () => {}; return el; }
  el.hang = still => Signs.sign(el, { type: t.id, name: c.name, line: whereOf(c), corner: W.corner(c).length < 2 ? null : W.corner(c), label: `Corner of ${W.corner(c).map(W.street).join(' and ')}`, score: c.score || '', symbol: Site.kindOf(c) || 'cafe', tag: 'h1', still }); return el;
}
// what is left of it once it has scrolled off: the same sign, one line high
const slimOf = c => { const t = typeOf(c), sym = Site.kindOf(c) || 'cafe'; return `<div class="s-slim" aria-hidden="true">${t ? Signs.face(t.id, 1, c.name, sym) : `<span class="sf sf-none"><span class="sf-sym">${icon(sym)}</span><span class="sf-w">${esc(c.name)}</span></span>`}</div>`; };
// one of the seven buttons
function typeButton(t) { return node(`<button type="button" class="type t-${t.id}" data-type="${t.id}" aria-label="${esc(t.label)}" aria-pressed="false">${Signs.face(t.id)}</button>`); }
// two faces, one over the other: the coloured one is revealed from the point you pressed
const faces = inner => `<span class="face">${inner}</span><span class="face over" aria-hidden="true">${inner}</span>`;

/* ================================================================ what is chosen */
const blank = () => ({ type: '', kind: '', where: '', q: '', feats: [], saved: false, from: null, only: null, say: '' }); // only, say: a list and a title given by Page.list and Page.title
const S = { ...blank(), others: false, id: null, peek: null };
let picks = [], city = [], cityShown = 0, held = new Set(); // held: cafes unsaved a moment ago stay in the saved list until you leave it

// 2: its first kind is what you asked for. 1: it is that too. 0: no
function level(c, o) {
  if (!o.type) return 2; const want = o.kind ? [o.kind] : typeById[o.type].cats;
  return want.includes(c.cats[0]) ? 2 : c.cats.some(k => want.includes(k)) ? 1 : 0;
}
const inPlace = (c, where) => !where || (W.isBoro(where) ? c.boro === where : W.hoodOf(c) === where);
const fits = (c, o, m = W.meant(o.q)) => (!o.saved || Core.saved.has(c.id)) && (!o.only || o.only.includes(c.id)) && level(c, o) > 0 && inPlace(c, o.where) && W.hit(c, m) && o.feats.every(f => W.has(c, f)) && m.feats.every(f => W.has(c, f));
// how many cafes a choice would leave, all of the city's included
const count = change => { const o = { ...S, ...change }, w = W.meant(o.q); let n = 0; for (const list of [CAFES, CITY]) for (const c of list) if (fits(c, o, w)) n++; return n; };
const written = c => !!(W.orderOf(c) || W.knownOf(c)), pictured = c => W.photosOf(c).list.length > 0;

function solve() {
  const wish = W.meant(S.q), { words } = wish, keep = c => S.saved && held.has(c.id) && fits(c, { ...S, saved: false }, wish), miles = S.from ? c => Core.miles(c, S.from) : null;
  const score = new Map(), said = c => { if (!words.length) return 0; let n = score.get(c); if (n == null) score.set(c, n = answers(c, words)); return n; };
  const best = (a, b) => said(b) - said(a) || (miles ? miles(a) - miles(b) : level(b, S) - level(a, S) || Core.rank(b) - Core.rank(a)) || a.name.localeCompare(b.name);
  picks = CAFES.filter(c => fits(c, S, wish) || keep(c)).sort(S.only ? (a, b) => S.only.indexOf(a.id) - S.only.indexOf(b.id) : best);
  // nothing asked for yet: open with three different sorts of place, in three neighborhoods, that you can see before you go. Best first
  if (!S.type && !S.q && !S.saved && !S.from && !S.only) { const three = []; for (const see of [true, false]) for (const c of picks) if (three.length < 3 && !three.includes(c) && (!see || pictured(c)) && !three.some(o => typeOf(o) === typeOf(c) || (o.hood === c.hood && !S.where))) three.push(c); picks = [...three, ...picks.filter(c => !three.includes(c))]; }
  const rest = CITY.filter(c => fits(c, S, wish) || keep(c)); if (S.saved || S.only) { picks.push(...rest.sort(best)); city = []; return; }
  // the rest of the city: the independent ones first, and among them those there is something to say about
  city = rest.sort((a, b) => W.closed(a) - W.closed(b) || said(b) - said(a) || (miles ? miles(a) - miles(b) : a.chain - b.chain || written(b) - written(a) || a.name.localeCompare(b.name, 'en', { numeric: true })));
}
const asked = () => !!(S.type || S.q || S.where || S.feats.length || S.saved || S.from || S.only);
const total = () => picks.filter(c => !held.has(c.id) || Core.saved.has(c.id)).length + city.length;

// what is chosen lives in the address too, except where you are: that stays on this device
function address() {
  const p = new URLSearchParams(); if (S.type) p.set('type', S.type); if (S.kind) p.set('kind', S.kind); if (S.where) p.set('in', S.where); if (S.feats.length) p.set('with', S.feats.join(',')); if (S.q) p.set('q', S.q); if (S.saved) p.set('saved', '1');
  const t = p.toString(); return location.pathname + (t ? '?' + t : '') + location.hash;
}
function readAddress() {
  const p = new URLSearchParams(location.search), type = typeById[p.get('type')];
  if (type) { S.type = type.id; if (type.cats.includes(p.get('kind'))) S.kind = p.get('kind'); }
  const where = p.get('in'); if (where && (W.isBoro(where) || HOODS[where])) S.where = where;
  S.feats = (p.get('with') || '').split(',').filter(f => FEAT[f]); S.q = (p.get('q') || '').slice(0, 60); S.saved = p.get('saved') === '1';
}
const HOODS = {}; for (const c of [...CAFES, ...CITY]) { const h = W.hoodOf(c); if (h) { const o = HOODS[h] ||= { boro: c.boro, n: 0 }; o.n += c.city ? .2 : 1; } }

/* Every change goes through here, so the button, the title, the list and the map always move together.
   at: where on the screen it was pressed, for the colour to spread from */
function change(patch, { at = null, frame = true } = {}) {
  if ('saved' in patch && patch.saved !== S.saved) held.clear();
  if ('type' in patch && !('kind' in patch)) patch.kind = '';
  if (!('only' in patch) && (S.only || S.say)) patch = { ...patch, only: null, say: '' };
  const had = document.activeElement, key = had?.closest?.('#choice') ? `[data-menu="${choiceFrom?.dataset.menu || 'where'}"]` : had?.dataset?.menu != null ? `[data-menu="${had.dataset.menu}"]` : had?.dataset?.drop != null ? `[data-drop="${CSS.escape(had.dataset.drop)}"]` : '';
  Object.assign(S, patch); cityShown = 0; S.others = false; choice(null);
  solve(); peek(null); history.replaceState(history.state, '', address());
  glide(() => { drawHead(); drawTitle(); drawList(); measure(); });
  if (!$('#filter').hidden) drawFilter();
  // what was pressed has been drawn again or is gone: the keyboard goes on from the same word, or from the title
  if (had && had !== body && !had.isConnected || (key && document.activeElement === body)) ((key && $('#title ' + key)) || $('#title button') || $('#title')).focus({ preventScroll: true });
  showMap(frame, at); tell();
}
// what came of it, once, for those who listen
function tell() { clearTimeout(tell.t); tell.t = setTimeout(() => { const n = total(); $('#told').textContent = `${n ? many(n, 'cafe') : 'No cafes'}. ${phrase() || 'All of New York'}`; }, 700); }
// On a phone the list or a cafe's page often covers the map. What changes meanwhile is kept in `due` and plays when the map is next in view
const due = { show: null, open: false, ring: false };
const mapInView = () => wide.matches || (body.dataset.view === 'map' && (!S.id || body.classList.contains('walking')));
// the cafes the map marks with their symbol from the start: the best of what is asked for, in the list's own order and not on top of each other. They stay the same while you scroll
function best() {
  const out = [], most = wide.matches ? 14 : 9, apart = S.type || S.q || S.where || S.from || S.saved || S.feats.length ? .12 : .4;
  for (const c of picks) { if (out.length === most) break; if (!out.some(o => Core.miles(o, c) < apart)) out.push(c); } return out.map(c => c.id);
}
function showMap(frame, at) {
  const what = { results: picks.map(c => c.id), top: best(), saved: Core.saved.all, type: S.type || null, others: S.others, found: S.saved || S.only ? picks.filter(c => c.city).map(c => c.id) : asked() && (S.q || city.length <= 150) ? city.slice(0, S.q ? 60 : 150).map(c => c.id) : [], frame, origin: at };
  if (mapInView()) { due.show = null; Atlas.show(what); } else { due.show = { frame: frame || !!due.show?.frame }; Atlas.prepare({ ...what, ...due.show }); }
}
function openOnMap(instant) {
  due.open = !mapInView(); if (due.open) return null; const c = byId[S.id], st = W.stationOf(c);
  return Atlas.open(c.id, { station: st && { name: st.name, lines: st.lines, lat: st.lat, lon: st.lon }, minutes: st?.minutes, near: nearTo(c).map(o => o.cafe.id), instant });
}
function catchUp() {
  if (!mapInView()) return; if (due.show) showMap(due.show.frame, null); if (due.open && S.id) openOnMap(false);
  if (due.ring && S.from) placeYou(true); due.ring = false;
}
const placeYou = ring => Atlas.you({ lat: S.from.lat, lon: S.from.lon, label: S.from.label, ring });

/* ================================================================ the panel is as wide as what it shows. style.css holds the widths; here is only which one.
   The map gets the final width once and glides there on its own */
const VIEWS = ['list', 'cafe', 'cafe-plain', 'play']; let view = 'list', wasView = '';
function panel(v) {
  if (v !== view) { view = v; for (const x of VIEWS) body.classList.toggle('view-' + x, x === v); }
  if (!wide.matches) { if (v === 'play' && !wasView) { wasView = body.dataset.view; setView('map', true); } else if (v !== 'play' && wasView) { const back = wasView; wasView = ''; if (v === 'list' && !lucky) setView(back, true); } }
  padMap();
}
const viewOf = c => pictured(c) ? 'cafe' : 'cafe-plain', panelWidth = () => parseFloat(getComputedStyle(body).getPropertyValue('--panel')) || 0;

/* ================================================================ the top: types and their kinds */
$('#types').append(...TYPES.map(typeButton));
const pour = (el, e) => { const b = el.getBoundingClientRect(), on = e && e.clientX, x = on ? e.clientX - b.left : b.width / 2, y = on ? e.clientY - b.top : b.height / 2, far = Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y));
  for (const [k, v] of [['--x', x], ['--y', y], ['--far', far]]) el.style.setProperty(k, Math.ceil(v) + 'px'); };
function drawHead() {
  const types = $('#types'); types.classList.toggle('chosen', !!S.type);
  for (const b of types.children) { const on = b.dataset.type === S.type; b.setAttribute('aria-pressed', on); if (on) inView(types, b); }
  const box = $('#kinds'), t = S.type === 'world' || S.type === 'todo' ? typeById[S.type] : null, had = box.dataset.for; box.hidden = !t; box.dataset.for = t ? t.id : '';
  if (t && had !== t.id) { box.className = 'kinds t-' + t.id; box.scrollLeft = 0; box.innerHTML = t.cats.filter(k => [CAFES, CITY].some(list => list.some(c => c.cats.includes(k)))).map((k, i) => `<button type="button" class="kind" data-kind="${k}" style="--i:${Math.min(i, 12)}">${faces(`<span>${esc(KIND[k][0])}</span>`)}</button>`).join(''); }
  if (t) for (const b of box.children) { const on = b.dataset.kind === S.kind; b.setAttribute('aria-pressed', on); if (on) inView(box, b); }
  $('#t-saved').setAttribute('aria-pressed', S.saved); $('#t-near').setAttribute('aria-pressed', !!S.from);
  const n = S.feats.length; $('#filter-n').hidden = !n; $('#filter-n').textContent = n;
  $('#q-clear').hidden = !S.q; if (plain($('#q').value) !== plain(S.q)) $('#q').value = S.q; drawSavedCount();
}
// bring a button into its sideways row, with a little of the next one showing
function inView(row, b) { const a = b.offsetLeft - row.offsetLeft, over = 56; if (a - over < row.scrollLeft || a + b.offsetWidth + over > row.scrollLeft + row.clientWidth) row.scrollTo({ left: a - (row.clientWidth - b.offsetWidth) / 2, behavior: still() ? 'auto' : 'smooth' }); }
function drawSavedCount() { const n = [...Core.saved.all].filter(id => byId[id]).length; $('#saved-n').hidden = !n; $('#saved-n').textContent = n; $('#t-saved').setAttribute('aria-label', n ? `Saved, ${many(n, 'cafe')}` : 'Saved'); }
let headH = 0;
function measure() {
  const h = $('#head').offsetHeight; if (h !== headH) { headH = h; for (const el of [listEl, $('#map-tools')]) el.style.setProperty('--head', h + 'px'); }
  const room = $('#search').offsetWidth; $('#q').placeholder = room < 215 ? 'Search' : 'Cafe, street, craving'; padMap();
}
// what covers the map: the panel and the row of buttons on a wide screen; the top, the card and any notice on a phone
function padMap() {
  const note = $('#notice').classList.contains('on') ? $('#notice').offsetHeight + 12 : 0;
  const p = wide.matches ? { top: 76, right: 0, bottom: 0, left: Math.round(panelWidth()) } : { top: view === 'play' ? 0 : $('#head').offsetHeight, right: 0, bottom: Math.max($('#peek').hidden ? 0 : $('#peek').offsetHeight + 12, note), left: 0 };
  if (window.Quiz?.isOpen() && !wide.matches && !S.id) return; Atlas.padding(p); // the quiz sets its own on a phone. Atlas knows when nothing has changed
}

/* ================================================================ the title: one sentence that is also the control */
let filled = new Set(); const hung = document.createElement('span'); let carried = null; // hung: the family's small sign in the sentence, carried there from its button the first time; the next one rolls in
// what is left to look for once the wishes in a search are understood: "quiet tea" looks for tea
const lookedFor = () => { const m = W.meant(S.q); return m.bits.length || m.loose ? m.words.join(' ') : S.q; };
// what is chosen, in words
function phrase() {
  if (S.say) return S.say; const look_ = lookedFor(), what = S.kind ? KIND[S.kind][2] : S.type ? typeById[S.type].label : '', bits = [S.saved ? 'Saved' : '', what, look_ ? `“${look_}”` : '', S.from ? S.from.title : '', S.where ? W.inn(S.where) + W.the(S.where) : ''].filter(Boolean);
  return cap([bits.join(' '), [...S.feats, ...W.meant(S.q).feats].map(f => FEAT[f][1]).join(' and ')].filter(Boolean).join(', '));
}
const nameTab = () => { const c = S.id && byId[S.id]; document.title = 'kosu.' + (c ? ' ' + c.name : phrase() ? ' ' + phrase() : ''); };
function drawTitle() {
  const parts = [], now = new Set(), slim = !wide.matches, title = $('#title'); // slim: on a phone the filled button above already says the type
  // a word you can press. on: chosen, so it wears the colour and carries a cross
  const word = (text, menu, on, drop) => {
    if (!on) return `<button type="button" class="word" data-menu="${menu}" aria-haspopup="dialog" aria-expanded="false">${esc(text)}</button>`;
    now.add(drop + text); const face = `<span>${esc(text)}</span>${icon('close')}`;
    return `<span class="word on${filled.has(drop + text) ? '' : ' fresh'}">${slim ? `<span class="face">${face}</span>` : faces(face)}<button type="button" ${menu ? `data-menu="${menu}" aria-haspopup="dialog" aria-expanded="false"` : `data-drop="${drop}"`} aria-label="${esc(text)}${menu ? ', change' : ', remove'}"></button><button type="button" class="drop" data-drop="${drop}" aria-label="Remove ${esc(text)}"></button></span>`;
  };
  const signed = text => { now.add('type' + text); return `<span class="word on signed"><i class="hook"></i>${icon('close')}<button type="button" data-drop="${S.kind ? 'kind' : 'type'}" aria-label="${esc(text)}, remove"></button></span>`; };
  const type = S.type && typeById[S.type], what = S.kind ? KIND[S.kind][2] : type ? type.label : '', small = slim && type;
  if (S.say) parts.push(esc(S.say)); else {
    if (S.saved) parts.push(word('Saved', '', true, 'saved'));
    if (small) parts.push(`<span class="sr">${esc(what)}</span>`); else if (what) parts.push(signed(what)); else if (!S.saved && !(slim && S.q)) parts.push(word(S.q || S.from || S.feats.length ? 'Cafes' : 'All cafes', 'what'));
    const q = lookedFor(); if (q) parts.push(slim ? '' : 'with', word('“' + q + '”', '', true, 'q'));
    if (S.from) parts.push(word(S.from.title, '', true, 'from'));
    const lead = W.inn(S.where || 'New York'), bare = slim && (small || S.q) && !q && !S.saved && !S.from; // nothing stands before it on a phone
    if (S.where) parts.push((bare ? cap(lead) : lead) + (W.the(S.where) !== S.where ? 'the ' : '') + word(S.where, 'where', true, 'where')); else if (!S.from) parts.push((bare ? 'In ' : 'in ') + word('New York', 'where'));
    S.feats.forEach((f, i) => parts.push((i ? 'and ' : '') + word(FEAT[f][1], '', true, 'feat:' + f)));
    W.meant(S.q).bits.forEach(([f, said], i) => parts.push((i || S.feats.length ? 'and ' : '') + word(FEAT[f][1], '', true, 'said:' + said)));
  }
  title.className = type ? 't-' + type.id : ''; $('.titleline').classList.toggle('rest', !asked()); const n = total();
  // the count stays with the last words, so it never starts a line alone
  const end = parts.pop() + ` <span class="n"><span aria-hidden="true">${num(n)}</span><span class="sr">${many(n, 'cafe')}</span></span>`; title.innerHTML = [...parts, `<span class="tie">${end}</span>`].join(' ');
  const hook = title.querySelector('.hook'); if (hook) { hook.replaceWith(hung); Signs.title(hung, type.id, first ? null : carried, what); } else { hung.replaceChildren(); hung._type = null; } carried = null;
  filled = now; nameTab();
}
const DROP = { type: { type: '' }, kind: { kind: '' }, where: { where: '' }, q: { q: '' }, saved: { saved: false }, from: { from: null } };
function drop(key, opts) {
  if (key === 'from') Atlas.you(null);
  const m = W.meant(S.q); if (key.startsWith('said:')) return change({ q: plain(S.q).replace(' ' + key.slice(5) + ' ', ' ').trim() }, opts); if (key === 'q' && m.bits.length) return change({ q: m.bits.map(b => b[1]).join(' ') }, opts);
  change(key.startsWith('feat:') ? { feats: S.feats.filter(f => 'feat:' + f !== key) } : { ...DROP[key] }, opts);
}

/* the small choice under a word */
let choiceFrom = null;
function choice(word) {
  const box = $('#choice'); if (choiceFrom) choiceFrom.setAttribute('aria-expanded', false);
  if (!word || word === choiceFrom) { const had = !box.hidden && box.contains(document.activeElement); box.hidden = true; if (had) choiceFrom?.focus({ preventScroll: true }); choiceFrom = null; return; }
  choiceFrom = word; word.setAttribute('aria-expanded', true);
  const opt = (attr, face, on, n) => `<button type="button" class="opt" ${attr} aria-pressed="${!!on}"${n === 0 && !on ? ' disabled' : ''}>${face}${n == null ? '' : `<small>${num(n)}</small>`}</button>`;
  if (word.dataset.menu === 'what') { // the whole list, narrowed from its own name: what a cafe must have, and the way to every filter
    const feats = W.TRAITS.map(k => opt(`data-has="${k}"`, `<span class="face-s">${icon(FEAT[k][2])}<span>${esc(FEAT[k][0])}</span></span>`, S.feats.includes(k), S.feats.includes(k) ? null : count({ feats: [...S.feats, k] }))).join('');
    box.setAttribute('aria-label', 'Narrow the list'); box.innerHTML = `<h2>Only cafes with</h2>${feats}<button type="button" class="opt all" data-all-filters><span class="face-s">${icon('filter')}<span>All filters</span></span></button>`;
  } else {
  box.setAttribute('aria-label', 'Choose a place'); const boro = W.isBoro(S.where) ? S.where : HOODS[S.where]?.boro, names = Object.keys(HOODS).filter(h => (HOODS[h].n >= 1 || h === S.where) && (!boro || HOODS[h].boro === boro)).sort();
  box.innerHTML = opt('data-where=""', '<span>All of New York</span>', !S.where, count({ where: '' })) + W.BOROUGHS.map(b => opt(`data-where="${b}"`, `<span>${b}</span>`, S.where === b, count({ where: b }))).join('') + (S.from ? '' : opt('data-near', icon('near') + '<span>Near me</span>')) +
    `<h2>Neighborhoods${boro ? ' ' + W.inn(boro) + W.the(boro) : ''}</h2>` + names.map(h => opt(`data-where="${esc(h)}"`, `<span>${esc(h)}</span>`, S.where === h, count({ where: h }))).join('');
  }
  box.hidden = false; const line = $('.titleline').getBoundingClientRect(), b = word.getBoundingClientRect(), left = Math.max(0, Math.min(b.left - line.left, line.width - box.offsetWidth));
  box.style.left = left + 'px'; box.style.top = b.bottom - line.top + 8 + 'px'; box.style.setProperty('--from', b.left + b.width / 2 - line.left - left + 'px'); box.scrollTop = 0;
  (box.querySelector('[aria-pressed=true]') || box.querySelector('.opt')).focus({ preventScroll: true });
}

/* ================================================================ the list */
const rowsEl = $('#rows'), afterEl = $('#after'), listEl = $('#list');
const bold = (text, words) => { // the words that answered the search
  const t = String(text || ''); if (!words.length) return esc(t); let out = '', i = 0;
  for (const m of t.matchAll(/[\p{L}\p{N}]+/gu)) { const w = plain(m[0]).trim(); if (words.some(x => w.startsWith(x))) { out += esc(t.slice(i, m.index)) + '<mark>' + esc(m[0]) + '</mark>'; i = m.index + m[0].length; } } return out + esc(t.slice(i)); };
const scoreOf = c => c.score ? `<span class="score">${icon('star')}<span class="sr">Score </span>${c.score.toFixed(1)}<span class="sr"> out of 5</span></span>` : '';
const saveBtn = (c, words) => `<button type="button" class="save${words ? ' bar' : ''}" data-save="${esc(c.id)}" aria-pressed="${Core.saved.has(c.id)}" aria-label="Save ${esc(c.name)}">${icon('saved')}${words ? `<span>${Core.saved.has(c.id) ? 'Saved' : 'Save'}</span>` : ''}</button>`;
const picture = (p, more = '') => `<img src="${esc(p.url)}" alt="${esc(p.alt)}" decoding="async" referrerpolicy="no-referrer" ${more}>`;
// what made this cafe an answer, when its own disc does not say it
function whyOf(c) {
  const why = [], want = S.type && (S.kind ? [S.kind] : typeById[S.type].cats), also = want && c.cats[0] && !want.includes(c.cats[0]) && c.cats.find(k => want.includes(k));
  if (S.from) why.push(W.far(Core.miles(c, S.from))); if (also) why.push('Also ' + KIND[also][0].replace(/^(Tea|Dessert|Historic|Games|Books|Cats|Plants|Music|Art|Community|Plant|Cafe|Chai|Specialty)/, m => m.toLowerCase()));
  if (S.feats.includes('open')) { const o = W.openNow(c); if (o) why.push('Open ' + o.text); }
  return why.length ? `<b>${esc(why.map((w, i) => i ? w[0].toLowerCase() + w.slice(1) : w).join(', '))}</b>, ` : '';
}
/* One row. The name shares its line with the score and the bookmark; everything under it runs to the edge and is never cut.
   big: the first three, which also show the place: its photo, what it is like inside and its corner */
function rowHtml(c, big) {
  const { words } = W.meant(S.q), area = W.areaOf(c), kind = W.kindOf(c), order = W.orderOf(c), room = big ? W.room(c) : '', seen = [c.name, kind, area, order, room, c.city ? c.addr : ''].join(' ');
  const proof = words.length ? W.proof(c, words, seen) : {}, about = order || (c.city ? W.knownOf(c) : '');
  const where = `<p class="where">${whyOf(c)}${bold(kind, words)} ${W.inn(area)}${bold(W.the(area), words)}${c.city && !(big && about) ? ', ' + bold(c.addr, words) : ''}${proof.place ? ', ' + bold(proof.place, words) : ''}</p>`;
  const say = (room ? `<p class="room">${bold(room, words)}</p>` : '') + (proof.line ? `<p class="proof">${bold(proof.line, words)}</p>` : '') + (about && !(proof.line && !order) ? `<p class="hook">${bold(order ? about : W.around(about, words), words)}</p>` : '');
  const photo = big && W.photosOf(c).list[0], corner = big ? cornerOf(c, true) : '';
  return `<a href="#${esc(c.id)}">${disc(c)}<div class="text"><div class="nameline"><h2>${bold(c.name, words)}</h2>${scoreOf(c)}</div><div class="say">${where}${say}</div>${photo || corner ? `<div class="spot${photo ? ' pictured' : ''}${corner && W.corner(c).some(x => x.length > 11) ? ' far' : ''}">${photo ? picture(photo, `data-row="${esc(c.id)}"`) : ''}${corner}</div>` : ''}</div></a>${saveBtn(c)}`;
}
const rows = new Map(); // id -> its li, kept while it is on the page so it can glide to a new place
function rowFor(c, big) {
  let li = rows.get(c.id); if (!li) { li = document.createElement('li'); li.dataset.id = c.id; rows.set(c.id, li); }
  const html = rowHtml(c, big); if (li._html !== html) { li.innerHTML = html; li._html = html; }
  li.className = 'row ' + tone(c) + (big ? ' big' : '') + (c.city ? ' city' : '') + (W.closed(c) ? ' closed' : ''); return li;
}
function drawList() {
  rowsEl.replaceChildren(...picks.map((c, i) => rowFor(c, i < 3))); let h = ''; if (!picks.length && !city.length) h = nothing();
  if (city.length) h += `<div class="part"><h2>${picks.length ? 'More cafes in the city' : 'None of our picks, but the city has'} <span class="n">${num(city.length)}</span></h2><p>${S.from ? 'Nearest first.' : 'The rest of the city’s list. Some have only an address.'}</p></div><ol class="rows" id="city"></ol><div id="more"></div>`;
  afterEl.innerHTML = h; moreCity(); const bird = afterEl.querySelector('.bird svg'); if (bird && window.Pigeon) setTimeout(() => Pigeon.look(bird), T.move);
}
// the city's list grows as you reach its end. Reading on into it lights its dots on the map
const seer = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) moreCity(); }, { root: listEl, rootMargin: '600px' });
const intoCity = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !S.others && !S.id) { S.others = true; showMap(false, null); } }, { root: listEl });
function moreCity() {
  const ol = $('#city'); if (!ol) return; if (!cityShown) { intoCity.disconnect(); if (picks.length) intoCity.observe($('.part')); } const next = city.slice(cityShown, cityShown + 30); cityShown += next.length; ol.append(...next.map(c => rowFor(c, false)));
  seer.disconnect(); if (cityShown < city.length) seer.observe($('#more'));
}
// nothing at all: say so, and offer what to let go of, with what each would bring back
function nothing() {
  if (S.saved && !Core.saved.all.size) return `<div class="none"><h2>Nothing saved yet</h2><p>Press the bookmark on a cafe and it waits for you here.</p><button type="button" class="bar go" data-drop="saved">See all cafes</button></div>`;
  const bird = `<span class="bird">${window.Pigeon ? Pigeon.draw({ size: 96 }) : ''}</span>`, t = S.type ? ' t-' + S.type : '';
  const some = S.q ? [...W.parts(S.q).map(cap), ...(m => m.words.length && m.bits.length ? m.bits.map(b => cap(b[1])) : [])(W.meant(S.q))].filter(x => count({ ...{ type: '', kind: '', where: '', feats: [], saved: false, from: null }, q: x })) : [];
  if (S.q && !S.type && !S.where && !S.feats.length && !S.saved && !S.from) return `<div class="none">${bird}<h2>Nobody has “${esc(S.q)}”</h2><p>${some.length ? 'No cafe has all of that. Some have part of it.' : 'Check the spelling, or try one of these.'}</p><div class="ways">${(some.length ? some : ['Cannoli', 'Chai', 'Matcha', 'Garden'].filter(x => count({ q: x }))).map(x => `<button type="button" class="bar" data-try="${x}">${x}</button>`).join('')}<button type="button" class="bar go" data-reset>See all cafes</button></div></div>`;
  const ways = []; const way = (key, text, patch) => { const n = count(patch); if (n) ways.push(`<button type="button" class="bar" data-drop="${esc(key)}">${esc(text)}<small>${num(n)}</small></button>`); };
  if (S.q) way('q', 'Without “' + S.q + '”', { q: '' }); S.feats.forEach(f => way('feat:' + f, 'Without ' + FEAT[f][0].toLowerCase(), { feats: S.feats.filter(x => x !== f) }));
  if (S.where) way('where', 'All of New York', { where: '' }); if (S.kind) way('kind', 'Any ' + typeById[S.type].label.toLowerCase(), { kind: '' }); else if (S.type) way('type', 'Any type', { type: '' }); if (S.saved) way('saved', 'Not only saved', { saved: false });
  return `<div class="none${t}">${bird}<h2>${S.saved ? 'None of your saved cafes fit' : 'No cafe has all of that'}</h2><p>${ways.length ? 'Let go of one thing:' : 'It takes more than one change. Start over and add less.'}</p><div class="ways">${ways.join('')}<button type="button" class="bar" data-reset>Start over</button></div></div>`;
}

/* Redraw, then let every row that was on screen travel from where it was to where it is now. New ones rise in, old ones fade out where they stood. */
let first = true;
function glide(draw) {
  const box = listEl.getBoundingClientRect(), seen = r => r.bottom > box.top && r.top < box.bottom, was = new Map();
  if (!still() && !first) for (const [id, li] of rows) if (li.isConnected) { const r = li.getBoundingClientRect(); if (seen(r)) was.set(id, { r, disc: li.querySelector('.disc').offsetWidth, ghost: li.cloneNode(true) }); }
  const top = listEl.scrollTop; untuck(); draw(); if (top) listEl.scrollTop = 0;
  for (const [id, li] of rows) if (!li.isConnected) rows.delete(id);
  if (still()) { first = false; return; }
  for (const id of was.keys()) rows.get(id)?.getAnimations().forEach(a => a.id === 'glide' && a.cancel()); // a glide cut short starts again from where it was seen
  const now = []; // measure everything first, then move it: mixing the two makes the browser lay the page out again for every row
  for (const li of listEl.querySelectorAll('.row')) { const r = li.getBoundingClientRect(); if (r.top > box.bottom + 200) break; now.push({ li, top: r.top, disc: was.has(li.dataset.id) && li.querySelector('.disc').offsetWidth }); }
  const y0 = listEl.scrollTop - box.top; let n = 0;
  for (const { li, top, disc: size } of now) {
    const old = was.get(li.dataset.id);
    if (old) { was.delete(li.dataset.id); const dy = old.r.top - top, k = old.disc / size;
      if (Math.abs(dy) > 1) li.animate([{ transform: `translateY(${dy}px)`, zIndex: 1, background: '#fff' }, { transform: 'none', zIndex: 1, background: '#fff' }], { duration: T.arrive, easing: E.settle, id: 'glide' });
      if (Math.abs(k - 1) > .02) { li.querySelector('.disc').animate([{ transform: `scale(${k})` }, { transform: 'none' }], { duration: T.move, easing: E.settle }); li.querySelector('.text').animate([{ opacity: .2 }, { opacity: 1 }], { duration: T.change }); }
    } else li.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: T.move, delay: (first ? 0 : T.quick * .6) + Math.min(n++, 12) * T.stagger, easing: E.settle, fill: 'backwards', id: 'glide' });
  }
  const none = listEl.querySelector('.none'); if (none && was.size) none.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.change, delay: T.quick * .6, easing: E.settle, fill: 'backwards' });
  // those that left
  for (const { r, ghost: g } of was.values()) { g.className += ' ghost'; g.inert = true; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `top:${r.top + y0}px;height:${r.height}px`; rowsEl.before(g);
    g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T.quick * .6, fill: 'forwards' }).onfinish = () => g.remove(); }
  first = false;
}

/* the types slip up under the search row while you read down the list, and return as soon as you turn back */
let lastTop = 0; const tuck = on => $('#left').classList.toggle('tucked', on), untuck = () => { lastTop = 0; tuck(false); };
listEl.addEventListener('scroll', () => { const y = listEl.scrollTop, d = y - lastTop; $('#left').classList.toggle('scrolled', y > 8); if (!$('#choice').hidden && Math.abs(d) > 40) choice(null); if (Math.abs(d) < 8) return; tuck(d > 0 && y > 160 && $('#choice').hidden && !$('#tuck').contains(document.activeElement)); lastTop = y; }, { passive: true });
listEl.addEventListener('wheel', hurry, { passive: true }); listEl.addEventListener('touchmove', hurry, { passive: true });
function hurry() { for (const li of rows.values()) for (const a of li.getAnimations()) if (a.id === 'glide' && a.playbackRate === 1) a.playbackRate = 4; } // rows still on their way in do not keep a reader waiting

/* ================================================================ the filter: what is needed, and what sort of place it should be */
function drawFilter() {
  const f = $('#filter'), top = f.querySelector('.f-scroll')?.scrollTop || 0, focus = document.activeElement?.dataset?.f, known = [...CAFES, ...CITY].filter(c => W.openNow(c)).length, n = total();
  const opt = (k, face) => { const on = S.feats.includes(k), m = count({ feats: on ? S.feats : [...S.feats, k] }); return `<button type="button" class="opt" data-f="${k}" aria-pressed="${on}"${m || on ? '' : ' disabled'}>${face}<span>${esc(FEAT[k][0])}${k === 'open' ? `<em>${num(known)} list their hours</em>` : ''}</span><small>${num(m)}</small></button>`; };
  f.innerHTML = `<div class="f-scroll"><h2 tabindex="-1">Must have</h2><div class="opts">${W.TRAITS.map(k => opt(k, icon(FEAT[k][2]))).join('')}</div><h2>What sort of place</h2><div class="opts">${W.SORT_IDS.map(k => opt('is-' + k, `<i class="disc plain">${icon(k)}</i>`)).join('')}</div></div>
    <div class="f-foot"><button type="button" class="bar go" data-close>${n ? 'Show ' + many(n, 'cafe') : 'No cafe has all of that'}</button>${S.feats.length ? '<button type="button" class="bar" data-clear>Clear</button>' : ''}</div>`;
  f.querySelector('.f-scroll').scrollTop = top; if (focus) f.querySelector(`[data-f="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
}
function openFilter(on) {
  const f = $('#filter'), b = $('#filter-open'); if (on === !f.hidden) return; b.setAttribute('aria-expanded', on); choice(null);
  if (on) { if (S.id) leave(); if (body.dataset.view === 'map' && !wide.matches) setView('list'); drawFilter(); f.hidden = false; }
  $('#tuck').inert = on; reach(); // what lies under the filter is out of reach
  if (!still()) { const a = f.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], { duration: on ? T.move : T.change, easing: on ? E.settle : E.leave, direction: on ? 'normal' : 'reverse', fill: 'both' }); a.onfinish = () => { if (!on) f.hidden = true; a.cancel(); }; } else f.hidden = !on;
  if (on) f.querySelector('h2').focus({ preventScroll: true }); else if (f.contains(document.activeElement) || document.activeElement === body) b.focus({ preventScroll: true });
}
$('#filter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return openFilter(false); if ('clear' in b.dataset) return change({ feats: [] });
  let k = b.dataset.f, feats = S.feats.filter(f => f !== k); if (feats.length === S.feats.length) feats = [...feats.filter(f => !(k.startsWith('is-') && f.startsWith('is-'))), k]; change({ feats }); // a place is one sort of place, so a second one takes the first one's turn
});

/* ================================================================ one cafe */
const stop = (title, inner, cls = '') => inner ? `<section class="stop ${cls}"><h2>${title}</h2>${inner}</section>` : '', group = (title, inner, cls = '') => inner ? `<section class="group ${cls}"><h2>${title}</h2>${inner}</section>` : '';
const VIA = { 'mapquest.com': 'MapQuest', 'wanderlog.com': 'Wanderlog' };
const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const dayOf = s => { const d = new Date(s + 'T12:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };

// hours checked on the cafe's own site win; when such a line cannot be read into days it is shown as it was written
function hoursHtml(c) {
  const h = W.hoursOf(c), o = W.openNow(c); if (!h || (!o && !h.text)) return '';
  const of = host(h.url) && host(h.url) !== host(W.website(c)) ? host(h.url) : 'its website';
  const from = h.from === 'site' ? `${h.url ? `<a href="${esc(h.url)}" ${NEW_TAB}>From ${esc(of)}</a>` : 'From its website'}${h.seen ? ', checked ' + esc(dayOf(h.seen) || h.seen) : ''}` : h.from === 'osm' ? 'From OpenStreetMap, may be out of date' : 'Check before you go';
  if (!o) return `<div class="hours"><p class="said">${icon('clock')}<span>${esc(h.text)}</span></p><p class="note">${from}.</p></div>`;
  return `<details class="hours"><summary>${icon('clock')}<span><b>${o.open ? 'Open now' : 'Closed now'}</b>, ${esc(o.text)}</span>${icon('down')}</summary><table>${W.week(c).map(d => `<tr${d.today ? ' class="today"' : ''}><th scope="row">${d.day}</th><td>${esc(d.text)}</td></tr>`).join('')}</table><p class="note">${from}.</p></details>`;
}
function factsHtml(c) {
  const m = more(c), fact = (ic, text, link) => `<li>${link ? `<a href="${link}" ${link.startsWith('tel') ? '' : NEW_TAB}>` : '<span>'}${icon(ic)}<span>${esc(text)}</span>${link ? '</a>' : '</span>'}</li>`, out = [], price = c.price || m.price;
  const tel = c.phone || m.phone, since = W.sinceOf(c); if (since) out.push(fact('clock', 'Open since ' + since)); if (tel) out.push(fact('phone', tel, 'tel:' + tel.replace(/[^+\d]/g, ''))); if (W.safe(m.menu)) out.push(fact('menu', 'Menu', url(m.menu)));
  for (const f of ['late', 'laptop', 'outdoor', 'alcohol', 'roasts', 'wifi', 'step', 'nolaptop', 'cashonly']) if (W.has(c, f)) out.push(fact(FEAT[f][2], f === 'outdoor' && /garden|patio/.test(m.outdoor || '') ? 'Garden or patio' : FEAT[f][0]));
  if (/yes/.test(m.vegan || '')) out.push(fact('leaf', 'Vegan choices')); if (m.toilet === 'yes') out.push(fact('toilet', 'Restroom')); if (price) out.push(`<li><span><b class="price">${esc(price)}</b><span>Prices</span></span></li>`);
  if (c.grade) out.push(`<li><span><b class="price">${esc(c.grade)}</b><span>City health grade</span></span></li>`);
  return out.length ? `<ul class="facts">${out.join('')}</ul>` : '';
}
function praiseHtml(c) {
  const all = (c.praise || []).filter(p => W.safe(p.url)), says = all.filter(p => p.says), also = all.filter(p => !p.says);
  return says.map(p => `<blockquote><p>${esc(p.says)}</p><footer><a href="${url(p.url)}" ${NEW_TAB}>${esc([p.author, p.source].filter(Boolean).join(', '))}${p.year ? ' ' + esc(p.year) : ''}</a></footer></blockquote>`).join('') +
    (also.length ? `<p class="also">Also in ${also.map(p => `<a href="${url(p.url)}" ${NEW_TAB}>${esc(p.source)}</a>`).join(', ')}</p>` : '');
}
function scoreHtml(c) {
  if (!c.score) return c.city ? '' : `<p>No score yet. We only show ones we can link to.</p>`; const from = (c.reviews || []).filter(r => W.safe(r.url));
  return `${from.length > 1 ? `<p>${c.score.toFixed(1)} across ${from.length} sources</p>` : ''}<ul class="sources">${from.map(r => { const via = VIA[host(r.url)]; return `<li><a href="${url(r.url)}" ${NEW_TAB}><span>${esc(r.site)}<small>${[r.count ? many(r.count, 'rating') : '', via ? 'read on ' + via : ''].filter(Boolean).join(', ')}</small></span><b>${r.of && r.of !== 5 ? r.score + ' of ' + r.of : (+r.score).toFixed(1)}</b>${icon('out')}</a></li>`; }).join('')}</ul>`;
}
// the walk: the station's black plate with its trains in plain letters, one step for every so many metres, and the door
function walkHtml(c, st) {
  if (!st) return ''; const steps = Math.max(5, Math.min(12, 3 + st.minutes));
  return `<button type="button" class="walk" data-walk aria-label="${esc(st.name)} station, ${st.minutes} minutes on foot. Show the walk"><span class="plate"><b>${esc(st.name)}</b>${st.lines ? `<span class="trains">${st.lines.split(' ').map(x => `<b>${esc(x)}</b>`).join('')}</span>` : ''}</span><span class="path" aria-hidden="true">${'<i></i>'.repeat(steps)}</span>${disc(c)}<span class="mins" aria-hidden="true"><b data-mins="${st.minutes}">${st.minutes}</b> min walk</span></button>`;
}
/* Instagram, never an empty box: one line with its name, and the official frame opens under it. With no photos of its own the frame comes by itself once it has
   something to show; otherwise it waits to be asked, and nothing is requested from Instagram before that */
const instagramHtml = (name, eager) => `<section class="insta${eager ? ' eager' : ''}" data-insta="${esc(name)}"><div class="i-line"><h2>On Instagram<a href="https://www.instagram.com/${esc(name)}/" ${NEW_TAB}>@${esc(name)}</a></h2><button type="button" class="bar" data-insta-open aria-expanded="false"><span>Show latest</span></button></div><div class="frame"></div></section>`;

/* The pictures: the first one large and whole, the others in a row under it, every one of them opens full screen. A tall first picture on a wide screen
   shares its row: with the other pictures, or, when it is the only one, with what is known about the room */
const SHAPE = r => Math.max(.8, Math.min(1.78, r));
function photosHtml(c, beside) {
  const { list, site, host, branch } = W.photosOf(c); if (!list.length) return ''; const [a, ...rest] = list, tall = a.r < 1.05;
  const one = (p, i, cls, style = '') => `<button type="button" class="${cls}" data-photo="${i}" aria-label="Open picture ${i + 1} of ${list.length}" style="${style}">${picture(p, i ? 'loading="lazy"' : 'fetchpriority="high"')}</button>`;
  const by = list.some(p => p.by === 'site') ? `${list.length > 1 ? 'Photos' : 'Photo'}: <a href="${esc(site)}" ${NEW_TAB}>${esc(host)}</a>${branch ? ', may show another branch' : ''}` : `Photo: ${a.by.link ? `<a href="${esc(a.by.link)}" ${NEW_TAB}>${esc(a.by.text)}</a>` : esc(a.by.text)}`;
  // up to three more stand beside or under the first; when there are more they become a row that slides, with the next one always showing
  const still_ = rest.length <= 3 ? rest : tall && wide.matches ? rest.slice(0, 2) : [], row = rest.slice(still_.length), each = (list_, from) => list_.map((p, i) => one(p, i + from, '', `--r:${SHAPE(p.r).toFixed(3)}`)).join('');
  // on a phone the row is made a little higher or lower until its last picture is cut in two, the sign that it slides
  const cut = h => { let x = 16; for (const p of row) { const w = h * SHAPE(p.r); if (x + w > innerWidth) return (innerWidth - x) / w; x += w + 6; } return .5; }, high = wide.matches ? 0 : [160, 168, 152, 176, 144, 184].find(h => cut(h) > .25 && cut(h) < .8) || 160;
  return `<figure class="photos${tall ? ' tall' : ''}${rest.length ? '' : ' alone'}" data-n="${list.length}">${one(a, 0, 'first', `--r:${SHAPE(a.r).toFixed(3)}`)}${still_.length ? `<div class="others">${each(still_, 1)}</div>` : !rest.length && tall && beside ? `<div class="beside">${beside}</div>` : ''}${row.length ? `<div class="slide" tabindex="-1"${high ? ` style="--h:${high}px"` : ''}>${each(row, 1 + still_.length)}</div>` : ''}<figcaption>${by}</figcaption></figure>`;
}
// a few things from its own menu, with the prices it prints and the day they were read. The first six, the rest folded
function menuHtml(c) {
  const m = more(c).card; if (!m) return ''; let left = 6; const line = x => `<li><span>${esc(x.name)}</span>${x.price ? `<b>${esc(x.price)}</b>` : ''}</li>`, part = (g, items) => items.length ? `${g.name && m.groups.length > 1 ? `<h3>${esc(g.name)}</h3>` : ''}<ul>${items.map(line).join('')}</ul>` : '';
  const shown = [], folded = []; for (const g of m.groups) { const n = Math.min(left, g.items.length); left -= n; shown.push(part(g, g.items.slice(0, n))); folded.push(part(n && n < g.items.length ? { name: '' } : g, g.items.slice(n))); }
  const rest = folded.join(''); return `<div class="menu">${shown.join('')}${rest ? `<details><summary><span>More from the menu</span>${icon('down')}</summary>${rest}</details>` : ''}<p class="note">From <a href="${url(m.url)}" ${NEW_TAB}>its menu</a>, read ${esc(dayOf(m.seen) || m.seen)}. Prices change.</p></div>`;
}
const glanceHtml = c => { const g = W.glance(c); return g.length ? `<dl class="glance">${g.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''; };

// four to go on to: picks within a walk, then others from the city's list
function nearTo(c) {
  const picked = Core.nearby(c, 4).filter(o => W.minutes(o.miles) <= 25); if (picked.length === 4) return picked;
  const rest = CITY.filter(o => o !== c && !o.chain && !W.closed(o)).map(o => ({ cafe: o, miles: Core.miles(c, o) })).sort((a, b) => a.miles - b.miles).slice(0, 4 - picked.length); return [...picked, ...rest];
}
function pageHtml(c) {
  const L = Core.links(c), st = W.stationOf(c), web = W.website(c), street = c.photos?.near || [], name = W.instagram(c), near = nearTo(c), skips = c.city ? [] : Core.skips(c), lucky = history.state?.luck, seen = pictured(c);
  const acts = `<a class="bar go" href="${L.directions}" ${NEW_TAB}>${icon('directions')}<span>Directions</span></a>${saveBtn(c, true)}${web ? `<a class="bar" href="${esc(web)}" ${NEW_TAB}>${icon('web')}<span>Website</span></a>` : ''}`;
  const lead = W.room(c), room = W.tidy(c.room), glance = glanceHtml(c), photos = photosHtml(c, wide.matches && W.glance(c).length > 2 ? glance : ''), aside = photos.includes('class="beside"'), order = W.orderOf(c), known = W.knownOf(c), why = W.tidy(c.why), cross = W.near(c);
  const place = (aside ? '' : glance) + (room && plain(room) !== plain(lead) ? `<p>${esc(room)}</p>` : '') + (c.best_time ? `<p><b>Best time</b> ${esc(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/.test(c.best_time) ? c.best_time : c.best_time[0].toLowerCase() + c.best_time.slice(1))}</p>` : '');
  const go = (why ? `<p>${esc(why)}</p>` : '') + (known ? `<p>${esc(known)}</p>` : '') + (skips.length ? `<p class="skip">Skip it if ${esc(skips.join(', or if '))}.</p>` : ''), insta = name ? instagramHtml(name, !photos) : '';
  return `<div class="p-scroll" tabindex="-1">
    <div class="s-top${lucky ? ' two' : ''}">${slimOf(c)}<button type="button" class="back" data-back>${icon('back')}<span>${esc(history.state?.from || 'All cafes')}</span></button>${lucky ? `<button type="button" class="back" data-again>${icon('again')}<span>Another</span></button>` : ''}</div>
    <div class="body">
      ${W.closed(c) ? '<p class="warn">This one may have closed for good. Check before you go.</p>' : ''}
      <div class="acts">${acts}</div>${hoursHtml(c)}
      ${lead ? `<p class="lead see">${esc(lead)}</p>` : ''}
      ${photos}
      <div class="line">
      ${stop('The place', place)}${stop('Why go', go)}${stop('Order', order ? `<p class="lead">${esc(order)}</p>` : '', 'order')}${stop('From the menu', menuHtml(c))}${stop('What people say', praiseHtml(c))}
      ${stop('Get there', `${walkHtml(c, st)}<p>${st ? `<b>${st.minutes} min</b> from ${esc(W.trainOf(st))}` : 'No subway station close enough to walk from'}.</p><p>${esc(c.addr)}${cross ? ' near ' + esc(cross) : ''}, ${W.hoodOf(c) ? esc(W.hoodOf(c)) + ', ' : ''}${esc(c.boro)} ${esc(c.zip)}</p><p><a class="far-link" href="${L.google}" ${NEW_TAB}>Open in Google Maps</a></p>`, 'there last')}
      </div>
      ${insta}
      ${group('Score', scoreHtml(c))}${group('Good to know', factsHtml(c) || (written(c) ? '' : '<p>Only the address is known so far.</p>'))}
      ${street.length ? group('The street nearby, not the cafe', `<div class="street">${street.slice(0, 3).map(p => `<figure><img loading="lazy" src="${url(p.small)}" alt="A street near ${esc(c.name)}"><figcaption><a href="${url(p.page)}" ${NEW_TAB}>${esc(p.credit)}</a></figcaption></figure>`).join('')}</div>`) : ''}
      ${group('Close by', `<ol class="next">${near.map(({ cafe: o, miles }) => `<li><a href="#${esc(o.id)}" data-near="${esc(o.id)}">${disc(o)}<span><b>${esc(o.name)}</b><small>${esc(W.kindOf(o))}</small></span><span class="far">${W.far(miles)}</span></a></li>`).join('')}</ol>`)}
      <p class="credit">${c.city ? 'Facts' : 'Picked and described by hand, with facts'} from <a href="https://www.openstreetmap.org/copyright" ${NEW_TAB}>OpenStreetMap</a>, <a href="https://overturemaps.org" ${NEW_TAB}>Overture Maps</a> and <a href="https://opendata.cityofnewyork.us" ${NEW_TAB}>NYC Open Data</a>.</p>
    </div></div><div class="p-foot">${acts}</div>`;
}
function buildPage(c) {
  const p = document.createElement('article'); p.className = 'page ' + tone(c) + (pictured(c) ? '' : ' plain'); p.dataset.id = c.id; p.setAttribute('aria-label', c.name); p.innerHTML = pageHtml(c); p.sign = signOf(c); p.querySelector('.s-top').after(p.sign);
  const sc = p.querySelector('.p-scroll'), sign = p.sign, bar = p.querySelector('.s-top'); sc.addEventListener('scroll', () => bar.classList.toggle('stuck', sc.scrollTop > sign.offsetTop + sign.offsetHeight - 74), { passive: true });
  return p;
}
// a picture that does not arrive leaves nothing behind: the next one takes its place, on the page and in the row
document.addEventListener('error', e => {
  const i = e.target; if (i.tagName !== 'IMG') return; W.lost.add(i.src); const c = byId[i.dataset.row || i.closest('.page')?.dataset.id];
  if (i.closest('.photos')) { const f = i.closest('.photos'), t = document.createElement('template'); t.innerHTML = photosHtml(c, f.querySelector('.beside')?.innerHTML || ''); const next = t.content.firstElementChild; next ? f.replaceWith(next) : f.remove(); }
  else if (i.dataset.row) { const p = W.photosOf(c).list[0], box = i.closest('.spot'); if (p) i.src = p.url; else { i.remove(); box.classList.remove('pictured'); } }
  else if (i.closest('.street')) { const f = i.closest('figure'), box = f.closest('.street'); f.remove(); if (!box.children.length) box.closest('.group').remove(); }
  else if (i.closest('.viewer')) i.closest('.v-slide').classList.add('lost');
}, true);
/* Instagram's own frame: 146 px of heading, then two rows of three squares. It stays shut until it has answered, then opens. By itself only on a page
   with no photos, when its place is about to be seen, and never while the walk still runs on the map, which it would make stutter */
function frameIn(p, calm) {
  const f = p.querySelector('.insta.eager'); if (!f || f._seer) return; f._seer = new IntersectionObserver(async es => {
    if (!es.some(e => e.isIntersecting)) return; f._seer.disconnect(); await calm; await (window.requestIdleCallback ? new Promise(ok => requestIdleCallback(ok, { timeout: T.grand })) : wait(T.change)); if (page !== p) { f._seer = null; return; }
    instaOpen(f, true);
  }, { root: p.querySelector('.p-scroll'), rootMargin: '240px' }); f._seer.observe(f);
}
function instaOpen(f, on) {
  const b = f.querySelector('[data-insta-open]'), box = f.querySelector('.frame'), say = t => { b.firstElementChild.textContent = t; }; if (on === f.classList.contains('open') || (on && f.classList.contains('asking'))) return;
  const show = v => { f.classList.toggle('open', v); b.setAttribute('aria-expanded', v); say(v ? 'Hide' : 'Show latest'); }; if (!on || box.firstChild) return show(on);
  const i = document.createElement('iframe'), give = setTimeout(() => { f.classList.remove('asking'); b.disabled = false; i.remove(); say('Try again'); }, 9000); f.classList.add('asking'); b.disabled = true; say('Asking Instagram');
  i.title = `Latest pictures from ${f.dataset.insta} on Instagram`; i.onload = () => { clearTimeout(give); f.classList.remove('asking'); b.disabled = false; show(true); }; i.src = `https://www.instagram.com/${encodeURIComponent(f.dataset.insta)}/embed/`; box.append(i);
}

/* ---------------------------------------------------------------- pictures full screen. The one you pressed grows out of its place and goes back to it.
   Swipe, arrows and keys move between them; Escape and the browser's Back close it */
const viewer = $('#viewer'); let look = null, shutting = false; const shut = () => { if (shutting || !look) return; shutting = true; history.back(); }; // once: a second press would leave the cafe too
function lookAt(btn) {
  const c = byId[btn.closest('.page').dataset.id], { list, site, host, branch } = W.photosOf(c), i = +btn.dataset.photo; if (!list[i]) return; look = { list, i, c, btn }; shutting = false;
  viewer.innerHTML = `<div class="v-ground"></div><div class="v-track" tabindex="-1">${list.map((p, n) => `<div class="v-slide">${picture(p, Math.abs(n - i) > 1 ? 'loading="lazy"' : '')}<p>This picture did not load.</p></div>`).join('')}</div>
    <div class="v-top"><b>${esc(c.name)}</b><span class="v-n" role="status"></span><button type="button" data-v="0" aria-label="Close">${icon('close')}</button></div>
    ${list.length > 1 ? `<button type="button" class="v-side" data-v="-1" aria-label="Previous picture">${icon('back')}</button><button type="button" class="v-side next" data-v="1" aria-label="Next picture">${icon('next')}</button>` : ''}<p class="v-by"></p>`;
  const track = viewer.querySelector('.v-track'), told = () => { const p = list[look.i]; viewer.querySelector('.v-n').textContent = list.length > 1 ? `${look.i + 1} of ${list.length}` : ''; viewer.querySelector('.v-by').innerHTML = p.by === 'site' ? `From <a href="${esc(site)}" ${NEW_TAB}>${esc(host)}</a>${branch ? ', may show another branch' : ''}` : `Photo: <a href="${esc(p.by.link)}" ${NEW_TAB}>${esc(p.by.text)}</a>`; viewer.querySelectorAll('.v-side').forEach(b => { b.disabled = +b.dataset.v < 0 ? !look.i : look.i === list.length - 1; }); };
  history.pushState({ ...history.state, photo: true, depth: ++depth }, ''); viewer.showModal(); track.scrollLeft = i * track.clientWidth; told(); viewer.querySelector('[data-v="0"]').focus({ preventScroll: true });
  track.onscroll = () => { const n = Math.round(track.scrollLeft / track.clientWidth); if (look && n !== look.i && list[n]) { look.i = n; told(); } };
  grow(1);
}
// 1: out of its place, -1: back into it
function grow(way) {
  const img = viewer.querySelectorAll('.v-slide img')[look.i], small = page?.querySelector(`[data-photo="${look.i}"] img`), ground = viewer.querySelector('.v-ground'), ui = viewer.querySelectorAll('.v-top, .v-side, .v-by'), ms = way > 0 ? T.move : T.change, easing = way > 0 ? E.settle : E.glide; if (still()) return Promise.resolve();
  const turn = way > 0 ? 'normal' : 'reverse', fade = [{ opacity: 0 }, { opacity: 1 }], all = [ground.animate(fade, { duration: ms, direction: turn, fill: 'both' }), ...[...ui].map(x => x.animate(fade, { duration: way > 0 ? T.move : T.quick, direction: turn, fill: 'both' }))];
  const a = img.getBoundingClientRect(), b = small?.getBoundingClientRect(), r = img.naturalWidth / img.naturalHeight || a.width / a.height, fitW = Math.min(a.width, a.height * r), fitH = fitW / r;
  if (b && b.width && b.bottom > 0 && b.top < innerHeight) { const k = Math.max(b.width / fitW, b.height / fitH), dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2, ix = Math.max(0, (fitW - b.width / k) / 2) + (a.width - fitW) / 2, iy = Math.max(0, (fitH - b.height / k) / 2) + (a.height - fitH) / 2;
    all.push(img.animate([{ transform: `translate(${dx}px,${dy}px) scale(${k})`, clipPath: `inset(${iy}px ${ix}px)` }, { transform: 'none', clipPath: 'inset(0)' }], { duration: ms, easing, direction: turn, fill: 'both' })); }
  else all.push(img.animate(fade, { duration: ms, direction: turn, fill: 'both' }));
  return Promise.allSettled(all.map(x => x.finished));
}
async function lookAway() { if (!look) return; const { i } = look; await grow(-1); look = null; viewer.close(); viewer.replaceChildren(); page?.querySelector(`[data-photo="${i}"]`)?.focus({ preventScroll: true }); }
function leaf(by) { const track = viewer.querySelector('.v-track'); track.scrollTo({ left: Math.max(0, Math.min(look.list.length - 1, look.i + by)) * track.clientWidth, behavior: still() ? 'auto' : 'smooth' }); }
viewer.addEventListener('cancel', e => { e.preventDefault(); shut(); });
viewer.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); leaf(e.key === 'ArrowRight' ? 1 : -1); } });
viewer.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) return +b.dataset.v ? leaf(+b.dataset.v) : shut(); if (e.target.matches('.v-slide')) shut(); });

/* ---------------------------------------------------------------- opening and closing
   The page turns white in one breath, its sign goes up the way the real thing does, and the disc you pressed travels to its own symbol on that sign while
   the rest rises into place. Closing plays it backwards and faster; pressed half way, it turns round from where it is. */
const pagesEl = $('#pages'); let page = null, run = null, lent = null;
const rectOf = el => { const r = el?.getBoundingClientRect(); return r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2, size: r.width } : null; };
const shown = el => { const r = el?.getBoundingClientRect(), b = listEl.getBoundingClientRect(); return !!r && r.width > 0 && r.bottom > b.top + $('.topline').offsetHeight && r.top < b.bottom; };
function lend(li) { lent?.classList.remove('lent'); lent = li || null; lent?.classList.add('lent'); }

// the animations between a page and the disc it came from. closing: the same journey home
function stage(p, from, closing) {
  const b = p.getBoundingClientRect(), slim = p.querySelector('.stuck .s-slim .sf-sym'), pic = slim || p.sign.querySelector('.sg-sym, .disc'), at = rectOf(pic), foot = p.querySelector('.p-foot'); let fly = null;
  // [what, how it looks before, how it looks open, arriving [ms, delay, easing], leaving]
  const parts = [[p, { opacity: 0 }, { opacity: 1 }, [T.quick * .55, 0, 'linear'], [T.quick * .7, 0, 'linear']]]; // quick, so the old and the new are never read through one another
  if (at) { // it shrinks to the size its drawing has on the sign, and its colour gives way to the sign's own
    const size = pic.matches('.disc') ? at.size : at.size / Site.DISC; fly = document.createElement('i'); fly.className = 'disc fly ' + p.className.match(/t-\w+/)[0]; fly.innerHTML = (pic.matches('.disc') ? pic : p).querySelector('svg.ic, .sf-sym svg').outerHTML; fly.querySelector('svg').classList.add('ic');
    fly.style.cssText = `--d:${size}px;left:${at.x - size / 2}px;top:${at.y - size / 2}px`; body.append(fly);
    const there = `translate(${from.x - at.x}px,${from.y - at.y}px) scale(${from.size / size})`; parts.push([fly, [{ opacity: 1, transform: there }, { opacity: 1, offset: .72 }, { opacity: 0, transform: 'none' }], null, [T.move * 1.1, 0, E.glide], [T.move * .9, 0, E.glide]]);
  }
  if (!closing) [...p.querySelectorAll('.body > *')].filter(x => x.offsetTop < b.height).slice(0, 7).forEach((x, i) => parts.push([x, { opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }, [T.arrive, T.quick * .4 + i * T.stagger, E.settle]]));
  if (foot.offsetHeight) parts.push([foot, { transform: 'translateY(110%)' }, { transform: 'none' }, [T.arrive, T.quick * .4, E.settle], [T.quick, 0, E.leave]]);
  const anims = parts.map(([el, shut, open, come, go]) => { const [duration, delay, easing] = closing ? go : come, way = open ? [shut, open] : shut; return el.animate(way, { duration, delay, easing, direction: closing ? 'reverse' : 'normal', fill: 'both' }); });
  const r = { p, anims, closing, opening: !closing, end() { anims.forEach(a => a.cancel()); fly?.remove(); } };
  if (!closing && fly) anims[1].finished.then(() => { if (r.opening) Site.go(pic.querySelector('svg')); }, () => {});
  return r;
}
// turn round from wherever things are
function turn(r) { r.opening = !r.opening; r.anims.forEach(a => { a.updatePlaybackRate(-Math.sign(a.playbackRate) * (r.opening ? 1.2 : 1.7)); a.play(); }); }
const done = r => { const way = r.opening; return Promise.all(r.anims.map(a => a.finished)).then(() => run === r && r.opening === way, () => false); };

// what a keyboard can reach: only the page while one is open. Changing it restyles every row, so it waits for the page and the walk, or for the first Tab
let reaching = 0;
function reach(wait = 0) {
  clearTimeout(reaching); reaching = 0; if (wait && !still()) { reaching = setTimeout(reach, wait); return; }
  const open = 'page' in body.dataset, set = (el, on) => { if (el.inert !== on) el.inert = on; };
  set(listEl, open || $('#filter-open').getAttribute('aria-expanded') === 'true' || (body.dataset.view === 'map' && !wide.matches)); set($('#head'), open); set($('#tools'), open && !wide.matches);
}
addEventListener('keydown', e => { if (e.key === 'Tab' && reaching) reach(); }, true);
async function showPage(c, from, instant) {
  body.dataset.page = ''; panel(viewOf(c)); reach(T.grand + T.scene); nameTab();
  const again = run && !run.opening && run.p.dataset.id === c.id ? run : null; let p;
  if (again) { p = page = again.p; p.inert = false; if (typeOf(c)) Signs.enter(p.sign); turn(again); }
  else {
    if (run) { run.end(); if (!run.opening) run.p.remove(); run = null; } if (page) page.inert = true;
    p = page = buildPage(c); pagesEl.append(p); p.sign.hang(!!instant); if (!instant && !still() && from) run = stage(p, from);
  }
  p.querySelector('.p-scroll').focus({ preventScroll: true });
  const settle = () => { pagesEl.querySelectorAll('.page').forEach(x => x !== page && x.remove()); if (page === p) { deal(null); frameIn(p, walked); padMap(); } };
  if (!run) { if (!instant && !still()) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.change }); setTimeout(settle, instant ? 0 : T.change); return; }
  if (!(await done(run))) return; run.end(); run = null; lend(null); settle(); stepOut(p);
}
async function hidePage(back) { // back: the cafe to return to, when one was opened from another
  const p = page; if (!p) return; page = null; p.inert = true; if (run && run.p !== p) { run.end(); if (!run.opening) run.p.remove(); run = null; } // the page before it was still on its way out
  const id = p.dataset.id; let target = null;
  if (back) { page = buildPage(back); pagesEl.prepend(page); page.sign.hang(true); page.querySelector('.p-scroll').scrollTop = back._y || 0; target = page.querySelector(`[data-near="${CSS.escape(id)}"] .disc`);  setTimeout(frameIn, T.arrive, page, walked); panel(viewOf(back)); nameTab(); }
  else {
    delete body.dataset.page; if (!window.Quiz?.isOpen()) panel('list'); reach(); padMap(); nameTab(); const li = rows.get(id); target = $('#peek .disc') || li?.querySelector('.disc');
    if (target && li?.contains(target) && shown(target)) lend(li); (body.dataset.view === 'map' && !wide.matches ? $('#peek a') || $('#t-view') : li?.querySelector('a') || listEl).focus({ preventScroll: true });
  }
  if (back) (target?.closest('a') || page.querySelector('.p-scroll')).focus({ preventScroll: true });
  const over = () => { p.remove(); if (back) return; const li = lent; lend(null); if (li) Site.go(li.querySelector('.disc svg')); };
  if (still()) { run?.end(); run = null; return over(); }
  Signs.leave(p.sign); if (run && run.p === p && run.opening) turn(run);
  else {
    run?.end(); run = null;
    if (!target || !shown(target)) { p.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(24px)' }], { duration: T.change, easing: E.leave, fill: 'forwards' }).onfinish = over; return; }
    run = stage(p, rectOf(target), true);
  }
  const r = run; if (await done(r)) { r.end(); run = null; over(); }
}
// the steps light up one after another from the station to the door, and the minutes count with them
function stepOut(p) {
  const w = p?.querySelector('.walk'); if (!w || still()) return; const steps = [...w.querySelectorAll('.path i')], n = w.querySelector('[data-mins]'), all = +n.dataset.mins, each = T.scene / steps.length; clearInterval(w._t);
  steps.forEach((s, i) => { s.getAnimations().forEach(a => a.cancel()); s.animate([{ opacity: .15, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1.3)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: T.change, delay: i * each, fill: 'backwards', easing: E.settle }); });
  const t0 = performance.now(); w._t = setInterval(() => { const t = Math.min(1, (performance.now() - t0) / T.scene); n.textContent = Math.max(0, Math.round(all * t)); if (t === 1) { clearInterval(w._t); Site.go(w.querySelector('.disc svg')); } }, 40);
}

/* ---------------------------------------------------------------- the address: #cafe-id opens it, back always returns you */
const asks = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; } }; // a broken address asks for nothing
let depth = 0, walked = Promise.resolve(), press = null; // walked: when the walk on the map is over. press: where the next page grows from
function open(id, { from = null, extra = {} } = {}) {
  if (!byId[id] || S.id === id) return; press = from; const st = history.state || {}, was = S.id && byId[S.id]; if (was && page) was._y = page.querySelector('.p-scroll').scrollTop;
  const label = was ? was.name : body.dataset.view === 'map' && !wide.matches ? 'Map' : S.saved ? 'Saved' : S.q ? 'Results' : S.type ? typeById[S.type].label : 'All cafes';
  const next = { map: st.map, quiz: st.quiz, from: was && extra.luck && st.luck ? st.from : label, depth: (st.depth || 0) + (was && extra.luck && st.luck ? 0 : 1), ...extra };
  history[was && extra.luck && st.luck ? 'replaceState' : 'pushState'](next, '', location.pathname + location.search + '#' + encodeURIComponent(id)); route(next.depth);
}
function route(now = history.state?.depth || 0, instant = false) {
  if (look && !history.state?.photo) { lookAway(); if (asks() === S.id) { depth = now; return; } }
  const id = asks(), c = byId[id] || null, back = now < depth; depth = now; const same = (c ? c.id : null) === S.id; const walk = !!(c && history.state?.walk) && !wide.matches, walking = body.classList.contains('walking');
  if (same) { setView(history.state?.map || walk ? 'map' : 'list', true); if (walk !== walking) walkView(walk); press = null; if (!c && !window.Quiz?.isOpen() && address() !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', address()); return; }
  if (!c && walking) { page?.remove(); page = null; delete body.dataset.page; } // its page was already out of the way
  if (walking) walkView(false); setView(history.state?.map ? 'map' : 'list', true);
  S.id = c ? c.id : null; choice(null); if (!$('#filter').hidden) openFilter(false);
  if (c) {
    panel(viewOf(c)); const trip = openOnMap(instant); walked = Promise.race([Promise.all([trip, wait(T.scene)]), wait(2600)]).catch(() => {}); if (page && back) hidePage(c); else showPage(c, press, instant);
  } else { due.open = false; hidePage(null); reach(); Atlas.close(); catchUp(); }
  press = null;
}
let going = 0; const goBack = () => { if (!history.state?.depth) return leave(); if (performance.now() < going) return; going = performance.now() + 400; history.back(); }; // one step at a time, however fast it is pressed
// straight to the list from however deep, for the buttons that ask for something new
function leave() { if (!S.id) return; history.replaceState({ map: history.state?.map }, '', location.pathname + location.search); route(0); }
addEventListener('popstate', () => { going = 0; route(); });
addEventListener('hashchange', () => route());

/* ================================================================ phone: the map, and one cafe at the bottom of it */
function setView(v, quiet) {
  if (body.dataset.view === v) return; body.dataset.view = v; $('#t-view').innerHTML = `<i>${icon(v === 'map' ? 'list' : 'map')}</i><span>${v === 'map' ? 'List' : 'Map'}</span>`; if (v === 'list') peek(null); untuck(); measure();
  if (!quiet) { // on a phone the map is a step: Back returns to the list
    if (v === 'map' && !wide.matches) history.pushState({ ...history.state, map: true, mapped: true }, ''); else if (v === 'list' && history.state?.mapped) history.back(); else history.replaceState({ ...history.state, map: v === 'map' }, ''); }
  reach(); choice(null); padMap(); Atlas.resize(); catchUp();
}
function peek(c) {
  const p = $('#peek'); if ((S.peek || null) === (c || null)) return; S.peek = c; body.classList.toggle('peeking', !!c); if (c) { p.className = 'peek row big ' + tone(c); p.innerHTML = rowHtml(c, true); if (S.id) p.querySelector('a').setAttribute('aria-label', 'Back to ' + c.name); p.hidden = false; if (!still()) p.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: T.move, easing: E.settle }); } else { p.hidden = true; p.innerHTML = ''; }
  Atlas.peek(c ? c.id : null); padMap();
}
// on a phone the open cafe steps aside to show the walk on the map; its card brings it back
function walkView(on) { body.classList.toggle('walking', on); peek(on ? byId[S.id] : null); padMap(); }
function showWalk() {
  if (wide.matches) { Atlas.replayWalk(); return stepOut(page); }
  history.pushState({ ...history.state, walk: true, depth: ++depth }, ''); setView('map', true); walkView(true); const fresh = due.open; catchUp(); if (!fresh) Atlas.replayWalk();
}

/* ================================================================ saving, near me, surprise */
function save(id, btn) {
  const on = Core.saved.toggle(id), c = byId[id]; if (S.saved && !on) held.add(id);
  $$(`[data-save="${CSS.escape(id)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); const t = b.querySelector('span'); if (t) t.textContent = on ? 'Saved' : 'Save'; }); rows.forEach(li => { if (li.dataset.id === id) li._html = ''; });
  Atlas.flag(id, on);
  if (on && btn && !still()) { Site.go(btn.querySelector('svg')); flagTo(btn.querySelector('svg')).then(drawSavedCount); } else drawSavedCount();
  if (S.saved) drawTitle();
  if (on && !Core.saved.kept() && !save.told) { save.told = true; notice('Saved for now. This browser does not let kosu. keep it after you leave.', '', 7000); }
  if (!on) notice(`Removed ${esc(c.name)} from Saved`, `<button type="button" data-undo="${esc(id)}">Undo</button>`, 5000);
}
// a small flag flies to Saved, and the count ticks when it lands
function flagTo(from) {
  const a = rectOf(from), b = rectOf($('#t-saved svg')); if (!a || !b) return Promise.resolve(); const f = document.createElement('i'); f.className = 'flag'; f.innerHTML = icon('saved'); f.style.cssText = `left:${b.x - 12}px;top:${b.y - 12}px`; body.append(f);
  const dx = a.x - b.x, dy = a.y - b.y; f.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .45}px,${dy * .55 - 34}px) scale(1.15)`, offset: .5 }, { transform: 'none' }], { duration: T.arrive, easing: E.glide });
  return new Promise(ok => setTimeout(() => { f.remove(); $('#t-saved svg').animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: T.move, easing: E.spring }); ok(); }, T.arrive));
}
function notice(text, action = '', ms = 0) { const n = $('#notice'); clearTimeout(notice.t); n.innerHTML = text ? `<span>${text}</span>${action}` : ''; n.classList.toggle('on', !!text); if (!wide.matches) padMap(); if (ms) notice.t = setTimeout(() => notice(''), ms); }

function setFrom(at, title, label) { S.from = { lat: at.lat, lon: at.lon, title, label }; if (S.id) leave(); due.ring = !mapInView(); placeYou(!due.ring); change({ from: S.from }); }
let aiming = false;
function aim(on, why = '') {
  if (body.classList.contains('mapless')) return on && notice(`${why || ''} The map did not load, so there is nowhere to drop a pin.`.trim(), '<button type="button" data-place>Pick a neighborhood</button>', 9000);
  aiming = on; Atlas.aim(on); $('#m-pin').setAttribute('aria-pressed', on); body.classList.toggle('aiming', on); if (!on) return notice(''); if (S.id) leave(); if (!wide.matches) setView('map');
  notice(esc(why) + (why ? ' ' : '') + (wide.matches ? 'Click' : 'Press') + ' the map where you will be.', '<button type="button" data-place>Pick a neighborhood</button><button type="button" data-cancel>Cancel</button>');
}
function nearMe() {
  if (S.from) return drop('from'); if (aiming) return aim(false); const b = $('#t-near'), word = b.querySelector('span'), done = () => { b.removeAttribute('aria-busy'); word.textContent = 'Near me'; }; if (!navigator.geolocation) return aim(true, 'This browser cannot tell where you are.');
  b.setAttribute('aria-busy', 'true'); word.textContent = 'Finding you';
  navigator.geolocation.getCurrentPosition(p => { done(); const at = { lat: p.coords.latitude, lon: p.coords.longitude }; if (Core.miles(at, { lat: 40.73, lon: -73.95 }) > 30) aim(true, 'You are outside New York.'); else setFrom(at, 'near you', 'You are here'); },
    () => { done(); aim(true, 'No location to go by.'); }, { timeout: 8000, maximumAge: 60000 });
}

const dealt = new Set(); let lucky = false; // no cafe comes up twice until all have
/* The stops on the way to the last one: hops of about the same length, each to another colour, going somewhere rather than back and forth.
   Many ways are dealt at random and the best of them is flown */
function wander(pool, end, n) {
  const want = wide.matches ? .75 : .45, others = pool.filter(c => c !== end), close = others.filter(c => Core.miles(c, end) < want * 4.5), from = close.length > n ? close : others; let best = null;
  for (let turn = 0; turn < 80; turn++) {
    const way = [end]; while (way.length <= Math.min(n, from.length)) { const c = any(from); if (!way.includes(c)) way.push(c); }
    let cost = 0; way.forEach((c, i) => { const a = way[i - 1], b = way[i - 2]; if (a) { cost += Math.abs(Math.log(Math.max(.05, Core.miles(a, c)) / want)) + (typeOf(a) === typeOf(c) ? .5 : 0); } if (b && Core.miles(b, c) < want * .7) cost += .8; });
    if (!best || cost < best.cost) best = { cost, way };
  }
  return best.way.reverse().map(c => c.id);
}
const any = a => a[Math.floor(Math.random() * a.length)];
function deck() { const all = picks.some(c => !W.closed(c)) ? picks.filter(c => !W.closed(c)) : CAFES; let left = all.filter(c => !dealt.has(c.id) && c.id !== S.id); if (!left.length) { all.forEach(c => dealt.delete(c.id)); left = all.filter(c => c.id !== S.id); } return left.length ? left : all; }
/* While the bird is out the panel keeps the score: every stop it makes gets its place on a line, like the names outside a train window */
let dealer = null;
function deal(c, last) {
  if (!c) { const d = dealer; dealer = null; if (d) d.remove(); return; } if (!dealer) return;
  const li = node(`<li class="${tone(c)}"><i></i><b>${esc(c.name)}</b><span>${esc(W.kindOf(c))} ${W.inn(W.areaOf(c))}${esc(W.the(W.areaOf(c)))}</span></li>`), ol = dealer.querySelector('ol'); ol.append(li); if (last) li.classList.add('last');
  if (!still()) { li.querySelector('i').animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: T.move, easing: E.spring }); for (const x of li.querySelectorAll('b, span')) x.animate([{ transform: 'translateX(-14px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: T.move, easing: E.settle }); }
}
function deals() { deal(null); dealer = node('<div class="deal" aria-hidden="true"><p>Leave it to the pigeon</p><ol></ol></div>'); pagesEl.append(dealer); if (!still()) dealer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T.quick, easing: 'linear' }); }
function birdOut(on) { const b = $('#t-luck'); if (on && !lucky) b.style.width = b.offsetWidth + 'px'; else if (!on) b.style.width = ''; lucky = on; body.classList.toggle('lucky', on); $('#t-luck span').textContent = on ? 'Skip' : 'Surprise me'; }
const land = id => { dealt.add(id); birdOut(false); const at = Atlas.screen(id); open(id, { from: at && { ...at, size: 44 }, extra: { luck: true } }); };
let flown = 0;
async function surprise(id, short) {
  if (lucky) return Atlas.skip(); short ||= flown++ > 0; const pool = deck(), end = byId[id] || any(pool), way = wander(pool, end, short ? 1 : 3); // short: every time after the first
  const from = rectOf(page?.querySelector('[data-again]')) || rectOf($('#t-luck i')); choice(null); openFilter(false); peek(null); birdOut(true);
  if (!wide.matches) { if (S.id) leave(); setView('map'); } if (still()) { birdOut(true); return land(end.id); }
  deals(); panel('play'); await Atlas.surprise({ path: way, from: from && { x: from.x, y: from.y }, short: !!short, onHop: hop => deal(byId[hop], hop === end.id) }); if (lucky) land(end.id);
}
// or pick it up from the button and throw it at the map
$('#t-luck').addEventListener('pointerdown', e => {
  if (e.button || lucky) return; const b = e.currentTarget, trail = [[e.clientX, e.clientY, e.timeStamp]]; let held = null, gone = 0, last = trail[0];
  const move = m => {
    trail.push([m.clientX, m.clientY, m.timeStamp]); if (trail.length > 6) trail.shift();
    if (!held && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) > 10) { held = document.createElement('i'); held.className = 'held'; held.innerHTML = window.Pigeon ? Pigeon.draw({ size: 56 }) : `<i class="disc plain">${icon('surprise')}</i>`; body.append(held); b.classList.add('empty'); if (!wide.matches) { if (S.id) leave(); setView('map'); } } 
    if (!held) return; held.style.transform = `translate(${m.clientX - 28}px,${m.clientY - 28}px)`; gone += Math.hypot(m.clientX - last[0], m.clientY - last[1]); last = [m.clientX, m.clientY];
    if (window.Pigeon) Pigeon.pose(held.firstChild, { open: 1, beat: Pigeon.beat(gone / 90), feet: .2 }); // it flaps as far as your hand moves
  };
  const up = async u => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (!held) return; held.remove(); b.classList.remove('empty'); b._thrown = true; setTimeout(() => { b._thrown = false; }, 50); if (u.type === 'pointercancel') return;
    const [x0, y0, t0] = trail[0], dt = Math.max(16, u.timeStamp - t0); birdOut(true); const id = await Atlas.throwDisc({ x: u.clientX, y: u.clientY, vx: (u.clientX - x0) / dt * 1000, vy: (u.clientY - y0) / dt * 1000 }, deck().map(c => c.id)); if (lucky) id ? land(id) : birdOut(false);
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
});

/* ================================================================ wiring */
function search(q, opts) { if (S.id) leave(); change({ q: q.trim().slice(0, 60), saved: false }, opts); }
const at = e => e.clientX ? { x: e.clientX, y: e.clientY } : null;
let pressed = { t: -1e9 };
addEventListener('click', e => { // a double click: the second one must not land on what the first one brought up
  if (!e.detail) return; const now = performance.now(), here = [S.id, !!look].join(), again = now - pressed.t < 450 && Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) < 24 && here !== pressed.here;
  if (again) { e.preventDefault(); e.stopPropagation(); return; } pressed = { t: now, x: e.clientX, y: e.clientY, here };
}, true);
document.addEventListener('click', e => {
  if (lucky && !e.target.closest('#t-luck') && !$('#t-luck')._thrown) { e.preventDefault(); return Atlas.skip(); }
  const t = q => e.target.closest(q); let b;
  if ((b = t('[data-save]'))) return save(b.dataset.save, b);
  if ((b = t('[data-insta-open]'))) { const f = b.closest('.insta'); return instaOpen(f, !f.classList.contains('open')); }
  if ((b = t('a[href^="#"]'))) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (body.classList.contains('walking')) return history.back(); const li = b.closest('#rows .row, #after .row'); open(decodeURIComponent(b.getAttribute('href').slice(1)), { from: rectOf(b.querySelector('.disc')) }); if (li) lend(li); return; }
  if ((b = t('[data-type]'))) { carried = b.querySelector('.sf').getBoundingClientRect(); Site.go(b.querySelector('.sf-sym svg')); return change({ type: S.type === b.dataset.type ? '' : b.dataset.type }, { at: at(e) }); }
  if ((b = t('[data-kind]'))) { pour(b, e); return change({ kind: S.kind === b.dataset.kind ? '' : b.dataset.kind }, { at: at(e) }); }
  if ((b = t('[data-drop]'))) return drop(b.dataset.drop, { at: at(e) });
  if ((b = t('[data-menu]'))) return choice(b);
  if ((b = t('[data-has]'))) return change({ feats: S.feats.includes(b.dataset.has) ? S.feats.filter(f => f !== b.dataset.has) : [...S.feats, b.dataset.has] }, { at: at(e) });
  if (t('[data-all-filters]')) { choice(null); return openFilter(true); }
  if ((b = t('[data-where]'))) return change({ where: b.dataset.where }, { at: at(e) });
  if (t('[data-near]:not(a)')) { choice(null); return nearMe(); }
  if ((b = t('[data-try]'))) return search(b.dataset.try);
  if (t('[data-reset]')) return home(); if ((b = t('.photos [data-photo]'))) return lookAt(b); if (t('[data-place]')) return pickPlace();
  if (t('#mark')) { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); nod(); return home(); }
  if (t('[data-back]')) return goBack(); if (t('[data-again]')) return surprise(null, true);
  if (t('[data-walk]')) return showWalk();
  if ((b = t('[data-undo]'))) { const id = b.dataset.undo; save(id); notice(''); return $$(`[data-save="${CSS.escape(id)}"]`).find(x => x.offsetWidth && !x.closest('[inert]'))?.focus({ preventScroll: true }); } if (t('[data-cancel]')) return aim(false); if (t('[data-list]')) { notice(''); return setView('list'); }
  if (!t('#choice') && !$('#choice').hidden) choice(null);
});
function home() { if (window.Quiz?.isOpen()) Quiz.close(); if (S.id) leave(); openFilter(false); if (aiming) aim(false); Atlas.you(null); change(blank()); $('#types').scrollTo({ left: 0, behavior: still() ? 'auto' : 'smooth' }); if (!wide.matches) setView('list'); }
const nod = () => { const m = $('#mark'); m.classList.remove('nod'); void m.offsetWidth; m.classList.add('nod'); }; // the bird of the logo bobs its head, once
// a neighborhood instead of a pin, for whoever has no location to give or no pointer to press with
function pickPlace() { aim(false); if (S.id) leave(); openFilter(false); if (!wide.matches) setView('list'); untuck(); if (S.where) change({ where: '' }); choice($('#title [data-menu=where]')); }

$$('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
let typing = 0; $('#q').addEventListener('input', e => { clearTimeout(typing); typing = setTimeout(() => search(e.target.value), T.quick); });
$('#search').addEventListener('submit', e => { e.preventDefault(); clearTimeout(typing); if (plain($('#q').value) !== plain(S.q)) search($('#q').value); if (!wide.matches) $('#q').blur(); }); $('#q').addEventListener('focus', () => { if (body.dataset.view === 'map' && !wide.matches) setView('list'); });
$('#q-clear').onclick = () => { search(''); $('#q').focus(); }; $('#filter-open').onclick = () => openFilter($('#filter').hidden);
$('#t-view').onclick = () => { if (S.id) leave(); openFilter(false); setView(body.dataset.view === 'map' ? 'list' : 'map'); }; $('#t-near').onclick = nearMe;
$('#t-luck').onclick = e => { if (!e.currentTarget._thrown) surprise(); }; $('#t-quiz').onclick = () => { openFilter(false); if (aiming) aim(false); if (S.id) leave(); peek(null); window.Quiz?.open(); };
$('#t-saved').onclick = () => { if (S.id) leave(); openFilter(false); change(S.saved ? { saved: false } : { ...blank(), from: S.from, saved: true }); };

// pointing at a row wakes its place on the map, and the other way round
let hot = null; const point = id => { if (id === hot) return; $$('.row.hot').forEach(r => r.classList.remove('hot')); hot = id; Atlas.hover(id); };
if (matchMedia('(hover: hover)').matches) {
  const left = $('#left'); let rest = 0, mx = -1, my = -1;
  // only a mouse that is moved points at a cafe, and only once it rests on one. Rows that slide past under a still mouse change nothing on the map
  left.addEventListener('pointermove', e => {
    if (e.clientX === mx && e.clientY === my) return; mx = e.clientX; my = e.clientY; const r = e.target.closest('.row, [data-near]'), id = r ? r.dataset.id || r.dataset.near || null : null; clearTimeout(rest);
    if (id === hot) return; if (hot) point(null); if (id) rest = setTimeout(() => { Site.go(r.querySelector('.disc svg')); point(id); }, 140);
  });
  left.addEventListener('scroll', () => { clearTimeout(rest); if (hot) point(null); }, { capture: true, passive: true });
  left.addEventListener('pointerover', e => { const d = e.target.closest('.type, .kind, .opt'); if (d) Site.go(d.querySelector('.sf-sym svg') || [...d.querySelectorAll('svg')].at(d.getAttribute('aria-pressed') === 'true' ? -1 : 0)); });
  left.addEventListener('pointerleave', () => { clearTimeout(rest); point(null); });
}
$('#left').addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) point(e.target.closest('.row')?.dataset.id || null); });
addEventListener('keydown', e => {
  if (look || (window.Quiz?.isOpen() && !S.id)) return; if (lucky) { e.preventDefault(); return Atlas.skip(); }
  if (e.key === 'Escape') { if (aiming) aim(false); else if (!$('#choice').hidden) choice(null); else if (!$('#filter').hidden) openFilter(false); else if (S.id) goBack(); else if (S.peek) peek(null); else if (document.activeElement === $('#q') && S.q) search(''); return; }
  if (aiming && e.key === 'Enter' && !e.target.closest('button, a, input')) { // the pin lands in the middle of what you see
    const m = Atlas.map?.unproject([(innerWidth + (wide.matches ? panelWidth() : 0)) / 2, $('#map').offsetHeight / 2]); if (m) { e.preventDefault(); aim(false); setFrom({ lat: m.lat, lon: m.lng }, 'near your pin', 'Your pin'); } return;
  }
  if (e.key === '/' && !e.target.closest('input') && !S.id) { e.preventDefault(); return $('#q').focus(); }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const down = e.key === 'ArrowDown', el = document.activeElement; // up and down through a menu or the list
  const all = el.closest('#choice') ? $$('#choice .opt') : el.closest('.row a, #q') ? $$('#rows .row > a, #city .row > a') : null; if (!all) return; e.preventDefault(); const next = all[Math.max(0, Math.min(all.length - 1, all.indexOf(el) + (down ? 1 : -1)))]; if (el.id === 'q' && !down) return; next?.focus({ preventScroll: true }); next?.scrollIntoView({ block: 'nearest' });
});
wide.addEventListener('change', () => { peek(null); reach(); drawTitle(); measure(); Atlas.resize(); }); addEventListener('resize', measure);

// on the map: closer, further, and a pin of your own
$('#map-tools').innerHTML = `<div class="m-side"><button type="button" data-zoom="1" aria-label="Zoom in">${icon('plus')}</button><button type="button" data-zoom="-1" aria-label="Zoom out">${icon('minus')}</button><button type="button" id="m-pin" aria-label="Drop a pin: see what is close to it" title="Drop a pin" aria-pressed="false">${icon('pin')}</button></div>`;
$$('[data-zoom]').forEach(b => { b.onclick = () => Atlas.zoom(+b.dataset.zoom); }); $('#m-pin').onclick = () => aim(!aiming);

Atlas.init($('#map'), {
  onPick(id) { if (lucky || aiming) return; const walking = body.classList.contains('walking'); if (walking && (!id || id === S.id)) return; if (!id) return peek(null); if (wide.matches || walking) { const p = Atlas.screen(id); open(id, { from: p && { ...p, size: 44 } }); } else if (!S.id) peek(byId[id]); },
  onHover(id) { $$('.row.hot').forEach(r => r.classList.remove('hot')); const li = id && rows.get(id); if (li) { li.classList.add('hot'); Site.go(li.querySelector('.disc svg')); } },
  onPlace(name) { if (S.id) leave(); if (W.isBoro(name) || HOODS[name]) change({ where: name }); },
  onDrop(p) { aim(false); setFrom(p, 'near your pin', 'Your pin'); if (!wide.matches) notice('The closest cafes come first now.', '<button type="button" data-list>See the list</button>', 6000); },
  onYouMoved(p) { S.from = { ...S.from, lat: p.lat, lon: p.lon, title: 'near your pin' }; change({ from: S.from }, { frame: false }); },
  onReady() {}, onFail() { body.classList.add('mapless'); $('#map-tools').innerHTML = `<div class="m-none"><p>The map did not load. The list still works.</p><button type="button" class="bar">Try again</button></div>`; $('.m-none button').onclick = () => location.reload(); }
});
$('#t-view').innerHTML = `<i>${icon('map')}</i><span>Map</span>`;
readAddress(); solve(); glide(() => { drawHead(); drawTitle(); drawList(); measure(); }); showMap(true, null); route(history.state?.depth || 0, true); document.fonts?.ready.then(measure); nod();
addEventListener('DOMContentLoaded', () => { $('#t-quiz').hidden = !window.Quiz?.open; measure(); });

/* What the quiz may ask of the page. show: opens a cafe and resolves once its page stands. panel: how wide (list, cafe, play). list: only these cafes,
   in this order. title: a sentence in place of the title. Choosing anything else afterwards lets go of both */
window.Page = {
  show(id, { from } = {}) { if (!byId[id]) return Promise.resolve(false); openFilter(false); if (S.id !== id) { const at = Atlas.screen(id); open(id, { from: at && { ...at, size: 44 }, extra: from ? { from } : {} }); } return wait(still() ? 0 : T.move).then(() => true); },
  panel(v, id = S.id) { if (VIEWS.includes(v)) panel(v === 'cafe' ? (byId[id] ? viewOf(byId[id]) : view) : v); }, // id: the cafe about to be shown
  list(ids) { change({ ...blank(), only: ids ? ids.filter(id => byId[id]) : null, say: ids ? S.say : '' }); },
  title(text) { S.say = text || ''; drawTitle(); measure(); }
};

window.PROTO = { S, open: id => open(id), home, type: id => change({ type: id || '' }), search, surprise: id => surprise(id), near: (lat, lon) => setFrom({ lat, lon }, 'near your pin', 'Your pin'), save, view: setView, where: w => change({ where: w }), kind: (t, k) => change({ type: t, kind: k }), feats: f => change({ feats: f }), saved: () => change({ ...blank(), saved: true }), aim };
})();
