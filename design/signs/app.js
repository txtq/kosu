(() => {
'use strict';
/* ---------- drawings: 24 x 24, solid. F is the drawing, K is the colour it is cut from ---------- */
const SYM = {
  specialty: '<path fill="F" d="M2.5 4h19v2.4h-2L15 14H9L4.500 6.400h-2z"/><path fill="F" d="M12 16c1.700 2.100 2.500 3.300 2.500 4.400a2.500 2.500 0 0 1-5 0c0-1.100.8-2.300 2.500-4.400z"/>',
  japanese: '<g transform="rotate(38 12 12)"><path fill="F" d="M11 1h2v23h-2z"/><g fill="F" stroke="K" stroke-width="1.300"><circle cx="12" cy="2.500" r="4"/><circle cx="12" cy="9.300" r="4"/><circle cx="12" cy="16.100" r="4"/></g></g>',
  tea: '<circle cx="12" cy="4.500" r="1.700" fill="F"/><path fill="F" d="M7 9.200C8 7 10 6.300 12 6.300s4 .7 5 2.900z"/><path fill="F" d="M5.900 10.700h12.200c.7 1 .9 2 .9 3.100 0 2.700-1.500 4.900-3.300 6.200H8.300c-1.300-.9-2.300-2.200-2.900-3.700L1 11.200l2-1.500 2.300 2.200z"/><path fill="none" stroke="F" stroke-width="2" d="M18.300 11.500c5-1.500 5.300 5.500-.5 5.700"/>',
  korean: '<path fill="F" d="M2.500 13.500h19c0 4.200-2.700 6.600-5.500 7.500v1H8v-1c-2.800-.9-5.500-3.300-5.500-7.500z"/><path fill="F" d="M4.500 12c.2-2 1.500-2.900 2.700-3.100C7.500 6.600 9.500 5.500 12 5.500s4.500 1.100 4.800 3.400c1.200.2 2.500 1.100 2.700 3.100z"/><circle cx="12" cy="3" r="1.900" fill="F"/>',
  chinese: '<path fill="F" d="M10.200 2.500h3.600v2h-3.600zM3 8.700C4.500 6 8 5 12 5s7.500 1 9 3.700z"/><path fill="F" d="M2.500 10.200h19v4.600h-19zM2.500 16.300h19v4.600h-19z"/>',
  seasia: '<path fill="F" d="M10.500 1.500h3v2h-3zM7 4h10v6H7zM3 11h18v2.300H3zM6 14.800h12L16.800 22H7.200z"/>',
  southasia: '<path fill="F" d="M5.500 8.500h13L16.400 22H7.600z"/><path stroke="K" stroke-width="1.500" d="M6 12h12"/><path fill="none" stroke="F" stroke-width="1.900" d="M9.300 6.800c-1.600-1.800 1.200-2.700-.2-4.800M14.500 6.800c-1.600-1.800 1.200-2.700-.2-4.800"/>',
  mideast: '<path fill="F" d="m11.500 1 3.300 5.500H8.200zM8.300 7.800h6.500c.2 2.200 1 3.700 2 5.200 1.300 2 1.300 4.300 0 6.200L15.500 22h-8l-1.300-2.800c-1-2-.9-3.900.1-5.700L2 9.500l.8-2 5 1.700z"/><path fill="none" stroke="F" stroke-width="2" d="M15.500 8.500c6-.5 7.500 6 2 9"/>',
  mediterranean: '<path fill="F" d="M2.500 9.500h12.200l-1.200 3.200 1.900 6.300c.5 1.700-.4 3-2 3H4.800c-1.600 0-2.500-1.300-2-3l1.800-6.300z"/><path stroke="F" stroke-width="2.800" d="M13 12 22.500 5.500"/><path fill="none" stroke="F" stroke-width="1.900" d="M8.800 7.800c-1.800-1.900 1.300-2.900-.2-5.300"/>',
  italian: '<path fill="F" d="M10.200 1h2.600v2h-2.600zM5 4h12.500l-2.700 7H8.200L4 6.500zM8 12.200h7L18.200 22H4.800z"/><path fill="none" stroke="F" stroke-width="2" d="M16 5.200h4.800v6"/>',
  french: '<path fill="F" d="M1.500 17.500C1.500 9.500 6 4.500 12 4.500s10.500 5 10.500 13c0 1.900-1.800 2.300-3 .8-2-2.500-4.500-3.800-7.500-3.800s-5.500 1.300-7.500 3.800c-1.200 1.500-3 1.100-3-.8z"/><path stroke="K" stroke-width="1.500" d="m8.800 4 1.200 11.500M15.200 4 14 15.500M3.300 9.500l4.200 7M20.700 9.500l-4.200 7"/>',
  nordic: '<circle cx="12" cy="12" r="10" fill="F"/><path fill="none" stroke="K" stroke-width="1.900" d="M12 12.500c-1.200-1.800 2.300-2.500 2.700.2.300 3-5.700 3.700-6-.7-.3-5 9.300-5.800 9.600.5.200 4.300-3.500 6.800-7.300 6.500"/>',
  easteuro: '<path fill="F" d="M2 11.200 16.500 4C19.800 4 22 7 22 11.200zM2 12.700h20v3H2zM2 17.200h20v3.300H2z"/>',
  latin: '<path fill="F" d="M1.800 17C1.800 9 6.500 4.500 12 4.500S22.200 9 22.200 17c0 1.600-.9 2.500-2.300 2.500H4.100c-1.400 0-2.300-.9-2.300-2.500z"/><path fill="none" stroke="K" stroke-width="1.500" d="M12 20V4M10 20C9.700 14 8 9.500 5.800 6.500M14 20c.3-6 2-10.500 4.200-13.500M7.300 20c-.7-3.500-2-6-4.300-8M16.700 20c.7-3.500 2-6 4.300-8"/>',
  african: '<path fill="F" d="M9 1.500h5L13.700 9c2.800 1 4.600 3.400 4.600 6.300 0 3.900-3 6.700-6.800 6.700s-6.800-2.800-6.800-6.700c0-1 .2-1.900.6-2.700L1.500 8l1.800-1.300 3.500 3.600c.7-.6 1.500-1 2.500-1.300z"/><path fill="none" stroke="F" stroke-width="2" d="M13.500 4c7-1 9 6 4 9.500"/>',
  aussie: '<path fill="F" d="M17 10.200h6v3.600h-6z"/><circle cx="10.500" cy="12" r="9.500" fill="F"/><path fill="K" d="M10.500 17.800C6 14.500 5 12.700 5 10.800 5 9.200 6.200 8 7.700 8c1.200 0 2.200.6 2.800 1.700C11.100 8.600 12.100 8 13.300 8 14.800 8 16 9.200 16 10.800c0 1.900-1 3.700-5.500 7z"/>',
  books: '<path fill="F" d="M11.200 6.300C8.500 4.300 5.500 3.800 1.500 4v14.500c4-.2 7 .3 9.700 2.200zM12.800 6.300c2.700-2 5.700-2.500 9.700-2.300v14.500c-4-.2-7 .3-9.700 2.200z"/>',
  games: '<g transform="rotate(-12 12 12)"><rect x="3.500" y="3.500" width="17" height="17" rx="2.500" fill="F"/><g fill="K"><circle cx="8" cy="8" r="1.700"/><circle cx="16" cy="8" r="1.700"/><circle cx="12" cy="12" r="1.700"/><circle cx="8" cy="16" r="1.700"/><circle cx="16" cy="16" r="1.700"/></g></g>',
  animals: '<path fill="F" d="m3 2.500 5.300 3.700c2.300-.8 5.100-.8 7.400 0L21 2.500V14c0 4.700-3.900 7.500-9 7.500S3 18.700 3 14z"/><g fill="K"><circle cx="8.300" cy="12.500" r="1.500"/><circle cx="15.700" cy="12.500" r="1.500"/><path d="M10.300 16h3.400L12 17.800z"/></g>',
  plants: '<path stroke="F" stroke-width="2.200" d="M12 22.500V10"/><path fill="F" d="M11.700 12.500C11.700 6.500 7.500 3 1.500 3c0 6.500 4 9.500 10.200 9.500zM12.300 16c0-4.700 3.700-8 10.200-8 0 5.500-4 8-10.200 8z"/>',
  music: '<path fill="none" stroke="F" stroke-width="2.400" d="M8.800 18V6.200l11-2.700v12"/><ellipse cx="6" cy="18.300" rx="4" ry="3.200" fill="F"/><ellipse cx="17" cy="15.800" rx="4" ry="3.200" fill="F"/>',
  art: '<path fill="F" d="M21.700 2.300c1 1 .8 2-.1 3.200l-8 9.500-4.300-4.300 9.300-8.200c1.200-1 2.200-1.100 3.100-.2zM8.200 11.800l4.200 4.200c.3 4.500-4.700 7-10.900 5.500 2.300-1.200 2-3 2.300-5.300.3-2.700 2.200-4.200 4.400-4.400z"/>',
  hobby: '<circle cx="12" cy="12" r="9" fill="none" stroke="F" stroke-width="3"/><path stroke="F" stroke-width="1.700" d="M12 3v18M4.200 7.500l15.600 9M4.200 16.500l15.600-9"/><circle cx="12" cy="12" r="2.600" fill="F"/>',
  oldschool: '<path fill="F" d="M4 2.500h16l2.500 7.300a2.600 2.600 0 0 1-5.200 0 2.600 2.600 0 0 1-5.300 0 2.600 2.600 0 0 1-5.300 0 2.600 2.600 0 0 1-5.200 0z"/><path fill="F" d="M3.500 14.200h17V22h-5.300v-5.500h-4.700V22h-7z"/><path stroke="K" stroke-width="1.400" d="M8.300 2.500 6.700 10M12 2.500V10M15.700 2.500l1.600 7.500"/>',
  dessert: '<path fill="F" d="M5.200 11a6.800 6.800 0 1 1 13.600 0c1.200.2 1.200 2.200 0 2.200H5.200c-1.200 0-1.200-2 0-2.200zM6.800 14.700h10.400L12 24z"/>',
  vegan: '<path fill="F" d="M21.500 2.500C9.500 2 3.500 6.500 3.500 13.500c0 1.700.4 3.200 1.200 4.500L2 20.700 3.500 22.200 6.300 19.500c1.400.9 3 1.300 4.700 1.300 7.500 0 11-7 10.500-18.300z"/><path stroke="K" stroke-width="1.600" d="m6 18 9.500-9.500"/>',
  community: '<path fill="F" d="M12 21.500C4.500 16.300 1.800 12.700 1.800 8.800 1.800 5.500 4.200 3 7.300 3 9.300 3 11 4 12 5.700 13 4 14.700 3 16.700 3c3.100 0 5.500 2.500 5.500 5.800 0 3.900-2.700 7.500-10.200 12.700z"/>',
  late: '<path fill="F" d="M21.500 14.800A10 10 0 1 1 9.300 2.500a8 8 0 0 0 12.200 12.300z"/>',
  laptop: '<path fill="F" d="M4 4h16v11.500H4zM1 17h22v3H1z"/><path fill="K" d="M6.200 6.200h11.600v7.100H6.200z"/>',
  outdoor: '<path fill="F" d="M12 2c5.500 0 10 4 10.500 9.500h-21C2 6 6.500 2 12 2zM11 12h2v10h-2z"/>',
  alcohol: '<path fill="F" d="M5.500 2h13l-.6 6c-.4 3.500-2.500 5.700-4.800 6.200v5.600H17V22H7v-2.200h3.900v-5.600C8.600 13.700 6.500 11.500 6.100 8z"/>',
  roasts: '<g transform="rotate(35 12 12)"><ellipse cx="12" cy="12" rx="7.500" ry="10.500" fill="F"/><path fill="none" stroke="K" stroke-width="1.900" d="M12.500 1c-3 4.500 2.500 6.500 0 11s-2 6.500-.5 11"/></g>',
  cashonly: '<path fill="F" d="M1 5.500h22v13H1z"/><circle cx="12" cy="12" r="3.400" fill="K"/><path fill="K" d="M4 11h2v2H4zM18 11h2v2h-2z"/>',
  nolaptop: '<path fill="F" d="M4 4h16v11.500H4zM1 17h22v3H1z"/><path fill="K" d="M6.200 6.200h11.600v7.100H6.200z"/><path stroke="K" stroke-width="5" d="M3 22 21 2"/><path stroke="F" stroke-width="2.200" d="M3 22 21 2"/>',
  licensed: '',
  train: '<path fill="F" d="M7 2h10c2 0 3 1.200 3 3v11c0 1.800-1 3-3 3H7c-2 0-3-1.200-3-3V5c0-1.800 1-3 3-3z"/><path fill="K" d="M6.500 5.500h11v5.500h-11z"/><circle cx="8" cy="15" r="1.500" fill="K"/><circle cx="16" cy="15" r="1.500" fill="K"/><path stroke="F" stroke-width="2" d="m7 19-2.500 3.500M17 19l2.500 3.500"/>',
};
const st = d => `<path fill="none" stroke="F" stroke-width="2.4" d="${d}"/>`;
const ICON = { search: '<circle cx="10.500" cy="10.500" r="6.800" fill="none" stroke="F" stroke-width="2.400"/>' + st('m15.500 15.500 6 6'), x: st('m5 5 14 14M19 5 5 19'), back: st('M21 12H4M11 4.500 3.500 12l7.500 7.500'),
  filter: st('M2.500 6h19M6 12h12M9.500 18h5'), near: '<path fill="F" d="M21.500 2.500 2.500 10.300l8.300 2.900 2.900 8.300z"/>', map: st('M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20'), list: st('M9 5.500h13M9 12h13M9 18.500h13') + '<g fill="F"><circle cx="4" cy="5.500" r="2.200"/><circle cx="4" cy="12" r="2.200"/><circle cx="4" cy="18.500" r="2.200"/></g>',
  shuffle: st('M2 6.500h4.500l9 11H21M2 17.500h4.500l9-11H21M18 3l3.500 3.500L18 10M18 14l3.500 3.500L18 21'), save: '<path stroke="F" stroke-width="2.200" d="M5.500 3h13v18L12 16l-6.500 5z"/>', plus: st('M12 4v16M4 12h16'), minus: st('M4 12h16'),
  pin: '<path fill="F" fill-rule="evenodd" d="M12 1.500c4.500 0 7.800 3.200 7.800 7.500 0 5.300-5.300 9.500-7.800 13.500C9.500 18.500 4.200 14.300 4.200 9c0-4.300 3.300-7.500 7.800-7.500zm0 4.800a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 0 0 0-5.800z"/>', out: st('M7 4h13v13M20 4 4 20') };
const svg = (id, f = 'currentColor', k = 'var(--k)', attrs = 'aria-hidden="true"') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${attrs}>${(SYM[id] || ICON[id] || '').replace(/"F"/g, `"${f}"`).replace(/"K"/g, `"${k}"`)}</svg>`;

/* ---------- helpers ---------- */
const $ = s => document.querySelector(s), body = document.body, calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 760px)');
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const url = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? esc(x.href) : ''; } catch (e) { return ''; } };
const G = Object.fromEntries(Core.GROUPS.map(g => [g.id, g])), group = c => c.city ? 'none' : Core.CAT_GROUP[c.cats[0]];
const kOf = id => 'k-' + (Core.CAT_GROUP[id] || 'trait'), disc = (id, i) => `<i class="disc ${kOf(id)}"${i == null ? '' : ` style="--i:${i}"`}>${svg(id)}</i>`;
const discOf = (c, i) => c.city ? '<i class="disc k-none"></i>' : disc(c.cats[0], i);
const LINE = { craft: 'specialty', asia: 'tea', mideast: 'mediterranean', europe: 'italian', world: 'latin', concept: 'games', character: 'community' }; // the drawing that stands for a whole line
const SHORT = { specialty: 'Specialty coffee', japanese: 'Japanese', tea: 'Tea', korean: 'Korean', chinese: 'Chinese and Taiwanese', seasia: 'Southeast Asian', southasia: 'Chai', mideast: 'Middle Eastern', mediterranean: 'Mediterranean', italian: 'Italian', french: 'French', nordic: 'Nordic',
  easteuro: 'Central European', latin: 'Latin American', african: 'African', aussie: 'Australian', books: 'Books', games: 'Games', animals: 'Cats or dogs', plants: 'Plants', music: 'Music', art: 'Art', hobby: 'Cafe and shop', oldschool: 'Historic', dessert: 'Dessert', vegan: 'Plant-based', community: 'Good cause',
  late: 'Open late', laptop: 'Laptop friendly', outdoor: 'Outdoor seats', alcohol: 'Alcohol', roasts: 'Own roast', cashonly: 'Cash only', nolaptop: 'No laptops' };
const KIND = { ...SHORT, japanese: 'Japanese cafe', tea: 'Tea and matcha', korean: 'Korean cafe', chinese: 'Chinese and Taiwanese cafe', seasia: 'Southeast Asian cafe', southasia: 'Chai and South Asian', mideast: 'Middle Eastern cafe', mediterranean: 'Mediterranean cafe', italian: 'Italian cafe', french: 'French cafe', nordic: 'Nordic cafe',
  easteuro: 'Central European cafe', latin: 'Latin American cafe', african: 'African cafe', aussie: 'Australian cafe', books: 'Bookstore cafe', games: 'Games and play', animals: 'Cat or dog cafe', plants: 'Plants and flowers', music: 'Vinyl and listening', art: 'Art, craft and making', hobby: 'Cafe and shop', oldschool: 'Historic cafe', dessert: 'Dessert and pastry', vegan: 'Plant-based cafe', community: 'Community cafe' };
// the discs on each vibe's sign: its two main kinds, never more
const VIBE = { 'Serious coffee': ['specialty', 'roasts'], 'Tea & matcha': ['tea', 'japanese'], 'Sweet tooth': ['dessert', 'french'], 'Old New York': ['oldschool', 'italian'], 'Travel by cup': ['mideast', 'latin'], 'Something to do': ['games', 'books'],
  'Night owl': ['late', 'alcohol'], 'Laptop day': ['laptop'], 'Sit outside': ['outdoor'], 'Good cause': ['community', 'vegan'] };
const lower = s => /^(Jap|Kor|Chin|South|Mid|Medi|Ital|Fren|Nord|Cent|Lat|Afr|Aus)/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
const cap = s => s[0].toUpperCase() + s.slice(1), plural = (n, w) => n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's');
document.querySelectorAll('[data-icon]').forEach(e => e.insertAdjacentHTML('afterbegin', svg(e.dataset.icon)));

// names people type that differ from the ones in the data
const ALSO = { 'Bed-Stuy': 'bedford-stuyvesant', 'Lower East Side': 'les', 'Long Island City': 'lic', 'Prospect Lefferts Gardens': 'plg', 'Upper West Side': 'uws', 'Upper East Side': 'ues', 'Financial District': 'fidi', "Hell's Kitchen": 'hells kitchen' };
for (const c of CAFES) if (ALSO[c.hood]) c.hay += ' ' + ALSO[c.hood];

/* ---------- state ---------- */
const S = { mood: null, q: '', boro: '', cats: new Set(), feats: new Set(), saved: false, hold: new Set(), from: null, rest: true, id: null, peek: null };
const picksOf = m => m ? Core.MOODS.find(x => x[0] === m)[1] : [];
function results(o = S) {
  const mood = picksOf(o.mood), picks = mood.length ? mood : [...o.cats];
  let r = Core.find({ q: o.q, boro: o.boro, picks, only: o.saved ? S.hold : null, from: o.from }).filter(c => (!o.cats.size || c.cats.some(k => o.cats.has(k))) && [...o.feats].every(f => c.feat.includes(f)));
  if (o.from) r = r.map(c => [Core.miles(c, o.from), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  return r;
}
let list = [], cityHits = [];
const filterCount = () => (S.boro ? 1 : 0) + S.cats.size + S.feats.size;
const title = () => S.q ? '“' + S.q + '”' : S.saved ? 'Saved' : S.mood || (S.from ? S.from.title : S.boro || (!filterCount() ? 'All cafes' : (t => t.length === 1 ? t[0][1] : 'Your filters')(kindTags())));
// the kinds and traits picked in the filter. A whole line picked shows once, not once per kind
const kindTags = () => [...Core.GROUPS.flatMap(g => { const on = g.cats.filter(([k]) => S.cats.has(k)); return on.length > 1 && on.length === g.cats.length ? [['line:' + g.id, g.label]] : on.map(([k]) => ['cat:' + k, SHORT[k]]); }), ...[...S.feats].map(k => ['feat:' + k, SHORT[k]])];

/* ---------- the board ---------- */
function mark(text, words) { // bold the words that matched the search
  const t = String(text), f = Core.fold ? Core.fold(t) : t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (!words.length || f.length !== t.length) return esc(t);
  const on = new Array(t.length).fill(false); for (const w of words) for (let i = f.indexOf(w); i >= 0; i = f.indexOf(w, i + 1)) on.fill(true, i, i + w.length);
  let out = ''; for (let i = 0; i < t.length;) { let j = i; while (j < t.length && on[j] === on[i]) j++; out += on[i] ? '<b>' + esc(t.slice(i, j)) + '</b>' : esc(t.slice(i, j)); i = j; } return out;
}
const foldQ = s => s.toLowerCase().replace(/ø/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const saveBtn = (c, cls = 'ib') => `<button type="button" class="save ${cls}" data-save="${esc(c.id)}" aria-pressed="${Core.saved.has(c.id)}" aria-label="Save ${esc(c.name)}">${svg('save')}</button>`;
function row(c, i, tag = 'h2') {
  const words = foldQ(S.q).split(/\s+/).filter(Boolean), d = S.from ? Core.fmtMiles(Core.miles(c, S.from)) : '';
  if (c.city) return `<li class="row city" data-id="${esc(c.id)}"><a href="#${esc(c.id)}">${discOf(c)}<div><${tag}>${mark(c.name, words)}</${tag}><p class="where">${d ? `<b>${d}</b>, ` : ''}${mark(c.addr, words)}, ${esc(c.boro)}</p></div></a></li>`;
  const hits = S.mood ? Core.match(c, picksOf(S.mood)).hits.map(k => SHORT[k]) : S.cats.size || S.feats.size ? [...c.cats.filter(k => S.cats.has(k)), ...c.feat.filter(k => S.feats.has(k))].map(k => SHORT[k]) : [];
  const why = hits.length ? hits[0] + (hits[1] ? ', ' + lower(hits[1]) : '') : '';
  let hook = c.order || c.known; if (words.length && !words.every(w => foldQ([c.name, c.hood, hook].join(' ')).includes(w))) { if (words.some(w => foldQ(c.known).includes(w))) hook = c.known; else if (words.some(w => foldQ(c.addr).includes(w))) hook = c.addr; }
  return `<li class="row${S.saved && !Core.saved.has(c.id) ? ' gone' : ''}" data-id="${c.id}"><a href="#${c.id}">${discOf(c, Math.min(i, 12))}<div><${tag}>${mark(c.name, words)}</${tag}><p class="where">${d ? `<b>${d}</b>, ` : ''}${why ? `<b>${esc(why)}</b> in ` : d ? '' : esc(KIND[c.cats[0]]) + ' in '}${mark(c.hood, words)}</p><p class="hook">${mark(hook, words)}</p></div>${c.score ? `<span class="num"><span class="sr">Score </span>${c.score.toFixed(1)}</span>` : '<span class="num no" title="No score found"><span aria-hidden="true">–</span><span class="sr">No score</span></span>'}</a>${saveBtn(c)}</li>`;
}
let shown = '', counts = {};
const stripe = () => { const g = S.id && group(Core.byId[S.id]); document.querySelectorAll('#stripe i').forEach(e => { e.style.flexGrow = S.id ? +(e.dataset.g === g) : counts[e.dataset.g] || 0; }); };
function render({ keep = false, frame = true } = {}) {
  list = results(); cityHits = S.q && !S.saved && !S.cats.size && !S.feats.size ? Core.find({ q: S.q, boro: S.boro, city: true, from: S.from }) : [];
  const n = S.saved ? list.filter(c => Core.saved.has(c.id)).length : list.length, any = S.q || S.mood || S.saved || S.from || filterCount();
  $('#title').innerHTML = `<span>${esc(title())}</span> <small>${n}</small>`; $('#undo').hidden = !any || !!S.q; 
  // everything that narrows the list and is not already the title, each one removable
  const tags = []; const main = S.q ? 'q' : S.saved ? 'saved' : S.mood ? 'mood' : S.from ? 'from' : S.boro ? 'boro' : '';
  $('#undo').dataset.drop = main || 'all'; $('#undo').setAttribute('aria-label', main ? 'Clear ' + title() : 'Clear filters');
  if (S.from && main !== 'from') tags.push(['from', S.from.title]); if (S.boro && main !== 'boro') tags.push(['boro', S.boro]);
  const kinds = kindTags(); if (main || kinds.length > 1) tags.push(...kinds);
  $('#active').innerHTML = tags.map(([k, t]) => `<button type="button" class="tag" data-drop="${k}" aria-label="Remove: ${esc(t)}">${esc(t)}${svg('x')}</button>`).join('');
  $('#sort').textContent = !list.length ? 'No cafes to show' : n < list.length ? 'Grey ones are no longer saved' : S.from ? 'Nearest first' : S.mood ? 'Best match first' : 'Best first, by score and votes'; $('#of5').hidden = !list.length;
  $('#rows').innerHTML = list.map((c, i) => row(c, i)).join('');
  $('#rows').className = 'rows' + (any && !keep ? ' lit' : '');
  $('#after').innerHTML = tail(list.length, any); body.toggleAttribute('data-q', !!S.q);
  const cnt = {}; list.forEach(c => { const g = group(c); cnt[g] = (cnt[g] || 0) + 1; });
  counts = cnt; stripe();
  document.querySelectorAll('#key button[data-line]').forEach(e => { const g = G[e.dataset.line]; e.classList.toggle('off', !cnt[g.id]); e.setAttribute('aria-pressed', S.cats.size > 0 && g.cats.every(([k]) => S.cats.has(k))); });
  $('#vibes').classList.toggle('on', !!S.mood); document.querySelectorAll('.vibe').forEach(e => { const on = e.dataset.mood === S.mood, v = $('#vibes'); e.setAttribute('aria-pressed', on); if (on && (e.offsetLeft < v.scrollLeft || e.offsetLeft + e.offsetWidth > v.scrollLeft + v.clientWidth)) v.scrollTo({ left: e.offsetLeft - 60, behavior: calm.matches ? 'auto' : 'smooth' }); });
  $('#t-near').setAttribute('aria-pressed', !!S.from && !S.from.pin); $('#m-pin').setAttribute('aria-pressed', !!S.from?.pin); $('#t-saved').setAttribute('aria-pressed', S.saved);
  const f = kinds.length + (S.boro ? 1 : 0); $('#filter-n').hidden = !f; $('#filter-n').textContent = f; $('#q-clear').hidden = !S.q; if ($('#q').value.trim() !== S.q) $('#q').value = S.q;
  const key = JSON.stringify([S.mood, S.q, S.boro, [...S.cats], [...S.feats], S.saved, S.from]); if (!keep && key !== shown) $('#scroll').scrollTop = 0; const changed = key !== shown; shown = key;
  if (!$('#filter').hidden) drawFilter();
  if (S.peek && !list.includes(S.peek) && !S.peek.city) peek(null);
  M.paint(); if (frame && changed && !S.id) M.frame();
}
function tail(n, any) {
  let h = '';
  if (!n) {
    if (S.saved) h = `<div class="end"><h2>Nothing saved yet</h2><p>Press the bookmark on any cafe to keep it here.</p><div class="acts"><button class="bar go" data-reset>See all cafes</button></div></div>`;
    else if (S.q) h = `<div class="end${cityHits.length ? ' short' : ''}"><h2>None of the 172 match ${esc('“' + S.q + '”')}</h2><p>${cityHits.length ? 'Other licensed cafes with that name or street are below.' : filterCount() ? 'Your filters may be hiding it.' : 'Check the spelling, or try one of these.'}</p><div class="acts">${filterCount() ? '<button class="bar go" data-nofilter>Search without filters</button>' : ''}${cityHits.length ? '' : ['cannoli', 'chai', 'matcha', 'garden'].map(w => `<button class="bar" data-try="${w}">${cap(w)}</button>`).join('')}</div></div>`;
    else h = `<div class="end"><h2>No cafe has all of that</h2><p>Remove one of the black tags above, or start again.</p><div class="acts"><button class="bar go" data-reset>See all cafes</button></div></div>`;
  }
  if (cityHits.length) h += `<div class="sect"><h2>Other licensed cafes</h2><p>From the city’s list. We know the address, not whether it is good.</p></div><ol class="rows">${cityHits.slice(0, 30).map(c => row(c, 0, 'h3')).join('')}</ol>` + (cityHits.length > 30 ? `<div class="end"><p>${cityHits.length - 30} more. Add a street to narrow it down.</p></div>` : '<div class="end"></div>');
  else if (n) h = `<div class="end"><p>${any ? 'End of the list.' : 'That is every cafe we picked.'}</p>${any ? '<div class="acts"><button class="bar" data-reset>See all cafes</button></div>' : ''}</div>`;
  return h;
}
function reset(part = {}) { Object.assign(S, { mood: null, q: '', boro: '', cats: new Set(), feats: new Set(), saved: false, from: null }, part); $('#q').value = S.q; M.you(); render(); }
function drop(k) {
  const [t, v] = k.split(':');
  if (t === 'cat') S.cats.delete(v); else if (t === 'feat') S.feats.delete(v); else if (t === 'line') G[v].cats.forEach(([c]) => S.cats.delete(c)); else if (t === 'from') { S.from = null; M.you(); } else if (t === 'boro') S.boro = ''; else if (t === 'saved') S.saved = false; else if (t === 'q') S.q = ''; else if (t === 'all') { S.cats.clear(); S.feats.clear(); } else S.mood = null;
  render();
}
function pickMood(m) { leavePage(); S.mood = S.mood === m ? null : m; S.q = ''; S.saved = false; $('#q').value = ''; render(); }
function pickLine(g) { const on = G[g].cats.every(([k]) => S.cats.has(k)); if (on) S.cats.clear(); else { S.cats = new Set(G[g].cats.map(c => c[0])); S.mood = null; } render(); }

/* ---------- filter ---------- */
function drawFilter() {
  const f = $('#filter'), top = f.querySelector('.f-scroll')?.scrollTop || 0, focus = document.activeElement?.dataset?.f;
  const n = o => results({ ...S, ...o }).length, b = (k, t, on) => `<button type="button" class="bar" data-f="${k}" aria-pressed="${on}">${esc(t)}</button>`;
  const pick = (k, t, on, c) => `<button type="button" class="pick${c || on ? '' : ' zero'}" data-f="${k}" aria-pressed="${on}">${disc(k.split(':')[1])}<span>${esc(t)}</span><span>${c}</span></button>`;
  f.innerHTML = `<div class="f-scroll"><div class="f-top"><h2>Filter</h2><button type="button" class="ib" data-close aria-label="Close filter">${svg('x')}</button></div>
    <h3>Where</h3><div class="opts">${b('boro:', 'Anywhere', !S.boro)}${Core.BOROUGHS.map(x => b('boro:' + x, x, S.boro === x)).join('')}</div>
    <h3>Kind of place</h3>${Core.GROUPS.map(g => { const on = g.cats.filter(([k]) => S.cats.has(k)).length, many = g.cats.length > 1; return `<button type="button" class="lineh k-${g.id}" data-f="line:${g.id}" aria-pressed="${on === g.cats.length}"${many ? ` aria-expanded="${on > 0}"` : ''}><i>${svg(LINE[g.id])}</i><span>${esc(g.label)}${many && !on ? `<small>${g.cats.map(([k]) => SHORT[k]).join(', ')}</small>` : ''}</span><span>${n({ mood: null, cats: new Set(g.cats.map(c => c[0])) })}</span></button>${many && on ? `<div class="kinds k-${g.id}">${g.cats.map(([k, t]) => pick('cat:' + k, t, on < g.cats.length && S.cats.has(k), n({ mood: null, cats: new Set([k]) }))).join('')}</div>` : ''}`; }).join('')}
    <h3>Must have</h3>${Core.FEATS.map(([k, t]) => pick('feat:' + k, t, S.feats.has(k), n({ feats: new Set([...S.feats, k]) }))).join('')}</div>
    <div class="f-foot"><button type="button" class="bar go" data-close>${list.length ? 'Show ' + plural(list.length, 'cafe') : 'No cafe has all of that'}</button>${filterCount() ? '<button type="button" class="bar" data-nofilter>Clear</button>' : ''}</div>`;
  f.querySelector('.f-scroll').scrollTop = top; if (focus) f.querySelector(`[data-f="${focus}"]`)?.focus({ preventScroll: true });
}
function openFilter(on) { if (on) { leavePage(); drawFilter(); } $('#filter').hidden = !on; body.toggleAttribute('data-filter', on); $('#open-filter').setAttribute('aria-expanded', on); if (on) $('#filter .ib').focus({ preventScroll: true }); else if ($('#filter').contains(document.activeElement)) $('#open-filter').focus(); }
$('#filter').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if ('close' in b.dataset) return openFilter(false); if ('nofilter' in b.dataset) return; // handled below
  const [t, v] = b.dataset.f.split(':'), flip = (s, k) => s.has(k) ? s.delete(k) : s.add(k);
  if (t === 'boro') S.boro = v; else if (t === 'feat') flip(S.feats, v); else { S.mood = null; const kin = G[t === 'cat' ? Core.CAT_GROUP[v] : v].cats.map(x => x[0]), all = kin.every(k => S.cats.has(k)); // with the whole line on, pressing one kind narrows to it
    if (t === 'cat' && !all) flip(S.cats, v); else { const some = kin.some(k => S.cats.has(k)); kin.forEach(k => S.cats.delete(k)); if (t === 'cat') S.cats.add(v); else if (!some) kin.forEach(k => S.cats.add(k)); } }
  render();
});

/* ---------- a stop: one cafe ---------- */
// a cafe and the closest others of its kind, nearest first
const lineOf = c => [c, ...CAFES.filter(o => o !== c && group(o) === group(c)).map(o => [Core.miles(c, o), o]).sort((a, b) => a[0] - b[0]).slice(0, 4).filter(([d], i) => i < 2 || d < 4).map(x => x[1])];
const VIA = { 'mapquest.com': 'MapQuest', 'wanderlog.com': 'Wanderlog' };
function drawStop(c) {
  const p = $('#detail'), k = c.city ? 'none' : group(c), L = Core.links(c), s = Core.station(c), line = c.city ? [] : lineOf(c), near = Core.nearby(c, 20).filter(o => c.city || group(o.cafe) !== k).slice(0, 4);
  const own = c.photos?.own[0], street = c.photos?.near || [], web = c.web && url(c.web), depth = history.state?.depth || 1, back = history.state?.from || title();
  const likes = c.city ? [] : Core.likes(c), skips = c.city ? [] : Core.skips(c), ext = 'target="_blank" rel="noopener"';
  const acts = `<a class="bar go" href="${L.directions}" ${ext}>Directions</a>${web ? `<a class="bar" href="${web}" ${ext}>Website</a>` : ''}<a class="bar gm" href="${L.google}" ${ext}>Google Maps</a>`;
  const item = o => `<b>${esc(o.name)}</b><small>${esc(KIND[o.cats[0]])} in ${esc(o.hood)}</small>`;
  const src = (c.reviews || []).map(r => { let host = ''; try { host = new URL(r.url).hostname.replace(/^www\./, ''); } catch (e) { /* no link */ } const via = VIA[host]; return `<li><a class="src" href="${url(r.url)}" ${ext}><span>${esc(r.site)}${r.count ? `, ${plural(r.count, 'rating')}` : ''}${via ? `<small>Read on ${via}</small>` : ''}</span><b>${r.of && r.of !== 5 ? r.score + ' of ' + r.of : (+r.score).toFixed(1)}</b>${svg('out')}</a></li>`; }).join('');
  const name = `<h1>${esc(c.name)}</h1><p class="s-kind">${c.city ? 'Licensed cafe in ' + esc(c.boro) : esc(KIND[c.cats[0]]) + ' in ' + esc(c.hood)}</p>`;
  p.className = 'stop-page k-' + k;
  p.innerHTML = `<div class="s-bar"><button type="button" class="back" data-back>${svg('back')}<span>${esc(back)}</span></button>${c.city ? '' : saveBtn(c)}${depth > 1 ? `<button type="button" class="ib" data-home aria-label="Close and go to the list">${svg('x')}</button>` : ''}</div>
    ${c.city ? '' : `<div class="s-sign"><div>${svg(c.cats[0])}${c.score ? `<b><span class="sr">Score </span>${c.score.toFixed(1)}</b>` : ''}</div>${name}</div>`}
    <div class="s-body"><div class="s-line"></div>
      ${own ? `<figure class="own"><img src="${url(own.src)}" alt="${esc(c.name)}"><figcaption><a href="${url(own.page)}" ${ext}>Photo: ${esc(own.credit)}</a></figcaption></figure>` : ''}
      ${c.city ? name : ''}
      <p class="known">${c.city ? 'On the city’s list of coffee and tea shops. We have not looked into this one, so there is no write-up or score.' : esc(c.known)}</p>
      <div class="s-acts">${acts}</div>${history.state?.luck ? `<button type="button" class="bar again" data-luck>${svg('shuffle')}Another surprise</button>` : ''}
      ${c.order ? `<section class="st"><h2>Order</h2><p class="big">${esc(c.order)}</p></section>` : ''}
      ${likes.length ? `<section class="st"><h2>Good for you if</h2><ul>${likes.map(t => `<li>${esc(cap(t))}</li>`).join('')}</ul>${skips.length ? `<h2 class="no">Skip it if</h2><ul>${skips.map(t => `<li>${esc(cap(t))}</li>`).join('')}</ul>` : ''}</section>` : ''}
      ${c.city ? '' : `<section class="st"><h2>Score of 5</h2>${c.score ? `${c.reviews.length > 1 ? `<p class="big">${c.score.toFixed(1)} across ${c.reviews.length} sources</p>` : ''}<ul>${src}</ul>` : `<p class="big">None found</p><p class="note">Google Maps may have one. We only show scores we can link to.</p>`}</section>`}
      <section class="st"><h2>Get there</h2><div class="way">${s ? `<span class="sq">${svg('train', 'currentColor', 'var(--ink)')}</span><div><b>${esc(s.name)}</b><p>${s.walk} min walk from the station</p></div>` : '<div><b>No station within walking distance</b></div>'}</div>
        <p>${esc(c.addr)}, ${esc(c.boro)} ${esc(c.zip)}</p><div class="showmap"><button type="button" class="bar" data-onmap>${svg('map')}See it on the map</button></div>
        ${street.length ? `<div class="street">${street.map(f => `<figure><img loading="lazy" src="${url(f.small)}" alt="A street near ${esc(c.name)}"><figcaption>The street nearby, not the cafe. <a href="${url(f.page)}" ${ext}>${esc(f.credit)}</a></figcaption></figure>`).join('')}</div>` : ''}</section>
      ${c.city ? (c.grade ? `<section class="st"><h2>City health grade</h2><p class="big">${esc(c.grade)}</p></section>` : '') : `<section class="st"><h2>Good to know</h2><ul class="facts">${c.since ? `<li><span>Open since ${c.since}</span></li>` : ''}${c.feat.map(f => `<li>${disc(f)}<span>${esc(Core.FEAT[f])}</span></li>`).join('')}${c.cats.slice(1).map(f => `<li>${disc(f)}<span>Also ${esc(Core.CAT[f])}</span></li>`).join('')}<li class="note"><span>Hours change, so check before you go.</span></li></ul></section>`}
      ${line.length > 1 ? `<section class="st along" style="padding-bottom:30px"><h2>Next along the line: ${esc(G[k].label)}</h2><ol class="next">${line.map(o => o === c ? `<li class="here">${discOf(o)}<span>${esc(o.name)}</span></li>` : `<li><a href="#${o.id}" data-near="${o.id}">${discOf(o)}<span>${item(o)}</span><span class="far">${Core.fmtMiles(Core.miles(c, o))}</span></a></li>`).join('')}</ol></section>` : '<div style="height:40px"></div>'}<i class="buffer"></i>
    </div>
    ${near.length ? `<section class="near-by"><h2>${c.city ? 'Picked cafes close by' : 'Other kinds close by'}</h2>${near.map(o => `<a href="#${o.cafe.id}" data-near="${o.cafe.id}">${discOf(o.cafe)}<span>${item(o.cafe)}</span><span>${Core.fmtMiles(o.miles)}</span></a>`).join('')}</section>` : ''}
    <div class="s-foot">${acts}</div>`;
  const img = p.querySelector('.own img'); if (img) img.onerror = () => img.parentNode.remove();
  p.querySelectorAll('.street img').forEach(i => { i.onerror = () => i.closest('figure').remove(); });
}
// the disc you pressed grows into the sign at the top of its page
function grow(fromEl) {
  if (!fromEl || calm.matches) return; const to = $('#detail .s-sign svg'); if (!to) return; const a = fromEl.getBoundingClientRect(), b = to.getBoundingClientRect(); if (!a.width) return;
  const d = document.createElement('i'); d.className = fromEl.className; d.innerHTML = fromEl.innerHTML; const size = b.width / .62; d.style.cssText = `position:fixed;z-index:9;pointer-events:none;--d:${size}px;left:${b.left + b.width / 2 - size / 2}px;top:${b.top + b.height / 2 - size / 2}px`; body.append(d);
  $('#detail').animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: 300 });
  d.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / size})` }, { transform: 'none', opacity: 1, offset: .85 }, { transform: 'none', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.2,.7,.2,1)' }).onfinish = () => d.remove();
}
let pressed = null;
function go(id, extra = {}) { // open a cafe and remember the way back
  if (!Core.byId[id]) return; if (S.id === id) return; const depth = S.id ? (history.state?.depth || 1) + 1 : 1, from = S.id ? Core.byId[S.id].name : wide.matches || body.dataset.view === 'list' ? title() : 'Map';
  if (S.id && extra.luck && history.state?.luck) history.replaceState({ ...history.state, luck: true }, '', '#' + id); else history.pushState({ depth, from, ...extra }, '', '#' + id); route();
}
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), c = Core.byId[id], was = S.id; S.id = c ? id : null; stripe();
  if (c) { openFilter(false); peek(null); drawStop(c); $('#detail').hidden = false; body.dataset.page = ''; $('#detail').scrollTop = 0; grow(pressed); $('#detail').focus({ preventScroll: true }); M.paint(); M.stop(c); }
  else { $('#detail').hidden = true; $('#detail').innerHTML = ''; delete body.dataset.page; M.paint(); if (was) { M.unstop(); const r = document.querySelector(`#rows [data-id="${was}"], #after [data-id="${was}"]`); document.querySelectorAll('.row.last').forEach(e => e.classList.remove('last')); if (r) { r.classList.add('last'); r.querySelector('a').focus({ preventScroll: true }); setTimeout(() => r.classList.remove('last'), 2200); } } }
  pressed = null;
}
function leavePage() { if (!S.id) return; history.replaceState(null, '', location.pathname); route(); }
function back() { if (history.state?.depth) history.back(); else leavePage(); }
addEventListener('popstate', route);

/* ---------- a peek at one cafe, on a phone map ---------- */
function peek(c) {
  S.peek = c; M.paint(); const p = $('#peek'); p.hidden = !c; if (c) { p.className = 'peek k-' + (c.city ? 'none' : group(c)); p.innerHTML = row(c, 0); body.dataset.peek = ''; body.style.setProperty('--peek', p.offsetHeight + 'px'); } else delete body.dataset.peek; M.sel();
}

/* ---------- where you are ---------- */
function notice(html, ms) { const n = $('#notice'); clearTimeout(notice.t); n.hidden = !html; n.innerHTML = html ? `<span>${html}</span>` : ''; if (ms) notice.t = setTimeout(() => notice(''), ms); }
function setFrom(at, name, label) { S.from = { lat: at.lat, lon: at.lon, title: name, label, pin: name !== 'Near you' }; M.you(); render(); }
function dropMode(on, why = '') {
  body.classList.toggle('dropping', on); $('#m-pin').setAttribute('aria-pressed', on);
  if (on) { leavePage(); peek(null); view('map'); notice((why ? esc(why) + ' ' : '') + 'Press the map where you will be.</span><button type="button" data-cancel>Cancel</button><span>'); } else notice('');
}
function nearMe() {
  if (S.from && !S.from.pin) return drop('from');
  const fail = m => { $('#t-near').removeAttribute('aria-busy'); dropMode(true, m); }; if (!navigator.geolocation) return fail('This browser cannot share where you are.');
  $('#t-near').setAttribute('aria-busy', 'true'); $('#t-near span').textContent = 'Finding you'; const done = () => { $('#t-near').removeAttribute('aria-busy'); $('#t-near span').textContent = 'Near me'; };
  navigator.geolocation.getCurrentPosition(p => { done(); const at = { lat: p.coords.latitude, lon: p.coords.longitude }; if (Core.miles(at, { lat: 40.73, lon: -73.95 }) > 30) return fail('You are outside New York.'); leavePage(); setFrom(at, 'Near you', 'You are here'); }, () => { done(); fail('We could not get your location.'); }, { timeout: 8000, maximumAge: 60000 });
}
function view(v) { body.dataset.view = v; const m = v === 'map'; $('#t-view').innerHTML = (m ? svg('list') : svg('map')) + `<span>${m ? 'List' : 'Map'}</span>`; if (!m) peek(null); seat(); }
function seat() { // on a phone the vibes travel with whichever view is showing
  const v = $('#vibes'), x = v.scrollLeft, home = wide.matches ? null : body.dataset.view === 'map' ? $('#vibes-map') : $('#vibes-list'); if (home) { if (v.parentNode !== home) home.append(v); } else if (v.parentNode !== body) body.insertBefore(v, $('main')); v.scrollLeft = x; M.map?.resize();
}
function luck() { const pool = list.filter(c => c.id !== S.id), few = pool.length ? pool : CAFES; go(few[Math.floor(Math.random() * few.length)].id, { luck: true }); }

/* ---------- the map ---------- */
const M = (() => {
  const css = getComputedStyle(document.documentElement), C = { land: '#ffffff', water: '#dde5ea', park: '#eef3ec', road: '#dfe4e7', road2: '#cdd5da', rail: '#dfe4e7', text: '#6b757c', ink: '#14181b', unlit: '#c5ccd1' };
  const K = {}; for (const g of Core.GROUPS) { const e = document.createElement('i'); e.className = 'k-' + g.id; body.append(e); const s = getComputedStyle(e); K[g.id] = [s.getPropertyValue('--k').trim(), s.getPropertyValue('--on').trim()]; e.remove(); }
  const z = (...a) => ['interpolate', ['exponential', 1.4], ['zoom'], ...a], src = l => ({ source: 'tiles', 'source-layer': l }), noto = ['Noto Sans Regular'];
  const road = (id, cls, minzoom, color, w) => ({ id, type: 'line', ...src('transportation'), minzoom, filter: ['match', ['get', 'class'], cls, true, false], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': w } });
  const style = { version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sources: { tiles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } }, layers: [
    { id: 'land', type: 'background', paint: { 'background-color': C.land } },
    { id: 'park', type: 'fill', ...src('park'), paint: { 'fill-color': C.park } },
    { id: 'green', type: 'fill', ...src('landcover'), filter: ['match', ['get', 'class'], ['grass', 'wood'], true, false], paint: { 'fill-color': C.park } },
    { id: 'cemetery', type: 'fill', ...src('landuse'), filter: ['==', ['get', 'class'], 'cemetery'], paint: { 'fill-color': C.park } },
    { id: 'water', type: 'fill', ...src('water'), paint: { 'fill-color': C.water } },
    road('r-small', ['minor', 'service'], 13, C.road, z(13, .5, 16, 1.5, 18, 5)), road('r-mid', ['secondary', 'tertiary'], 11.5, C.road, z(11.5, .5, 14, 1.2, 18, 9)), road('r-main', ['primary', 'trunk', 'motorway'], 9, C.road2, z(9, .5, 13, 1.2, 18, 9)),
    { id: 'boundary', type: 'line', ...src('boundary'), filter: ['==', ['get', 'admin_level'], 4], paint: { 'line-color': '#b9c3c9', 'line-width': 1, 'line-dasharray': [4, 4] } },
    { id: 'r-name', type: 'symbol', ...src('transportation_name'), minzoom: 14, layout: { 'symbol-placement': 'line', 'symbol-spacing': 380, 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': noto, 'text-size': z(14, 11.5, 18, 15) }, paint: { 'text-color': C.text, 'text-halo-color': '#fff', 'text-halo-width': 2 } } ] };
  // lettering on the map is drawn in our own typeface, then handed to the map as small pictures
  const dpr = 2, pic = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); draw(x); return x.getImageData(0, 0, c.width, c.height); };
  const word = (t, px, weight, color) => { const x = document.createElement('canvas').getContext('2d'), f = `${weight} ${px}px Overpass, Arial`; x.font = f; const w = Math.ceil(x.measureText(t).width) + 8; return pic(w, px * 1.5 | 0, c => { c.font = f; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 5; c.strokeText(t, 4, px * .8); c.fillStyle = color; c.fillText(t, 4, px * .8); }); };
  let map = null, ready = false, sel = null, hov = null, me = null, home = null;
  const image = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(s); });
  const fc = f => ({ type: 'FeatureCollection', features: f }), pt = (c, p) => ({ type: 'Feature', properties: p, geometry: { type: 'Point', coordinates: [c.lon, c.lat] } });
  async function load() {
    try { map = new maplibregl.Map({ container: 'map', style, center: [-73.965, 40.728], zoom: 11, minZoom: 9, maxZoom: 18, maxBounds: [[-74.75, 40.3], [-73.2, 41.15]], attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, fadeDuration: 150 }); }
    catch (e) { $('#map').innerHTML = ''; notice('The map cannot run in this browser. The list still works.'); return; }
    api.map = map; map.touchZoomRotate.disableRotation(); map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
    await Promise.all([document.fonts.load('700 16px Overpass'), document.fonts.load('400 16px Overpass'), new Promise(r => map.isStyleLoaded() ? r() : map.once('style.load', r))]).catch(() => {});
    const jobs = []; // discs, plain and with a saved flag
    for (const g of Core.GROUPS) { const [k, on] = K[g.id]; for (const saved of [0, 1]) { const flag = saved ? '<path d="M39 1h12v18l-6-5-6 5z" fill="#14181b" stroke="#fff" stroke-width="2.500"/>' : '';
      const wrap = inner => `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="-1 -1 56 56"><circle cx="27" cy="27" r="24" fill="${k}" stroke="#fff" stroke-width="3"/>${inner}${flag}</svg>`;
      jobs.push(image(wrap('')).then(i => map.addImage(`dot-${g.id}-${saved}`, i, { pixelRatio: 2 }))); for (const [c] of g.cats) jobs.push(image(wrap(svg(c, on, k, 'x="12" y="12" width="30" height="30"'))).then(i => map.addImage(`pin-${c}-${saved}`, i, { pixelRatio: 2 }))); } }
    await Promise.all(jobs);
    map.on('styleimagemissing', e => { const [t, ...r] = e.id.split('|'); if (!r.length || map.hasImage(e.id)) return; const s = r.join('|'); if (t === 'block') { map.addImage(e.id, { width: +r[0], height: +r[1], data: new Uint8Array(r[0] * r[1] * 4) }); return; } map.addImage(e.id, t === 'name' ? word(s, 15, 700, C.ink) : t === 'boro' ? word(s, 22, 700, '#7d888f') : word(s, 15, 400, C.text), { pixelRatio: dpr }); });
    const hoods = {}; for (const c of CAFES) (hoods[c.hood] ||= []).push(c); const mid = a => ({ lon: a.reduce((s, c) => s + c.lon, 0) / a.length, lat: a.reduce((s, c) => s + c.lat, 0) / a.length });
    const B = { Manhattan: [-73.967, 40.7625], Brooklyn: [-73.95, 40.648], Queens: [-73.842, 40.735], Bronx: [-73.868, 40.848], 'Staten Island': [-74.15, 40.585] };
    map.addSource('hoods', { type: 'geojson', data: fc(Object.entries(hoods).map(([n, a]) => pt(mid(a), { n, w: -a.length }))) }); map.addSource('boros', { type: 'geojson', data: fc(Object.entries(B).map(([n, [lon, lat]]) => pt({ lon, lat }, { n }))) });
    map.addSource('stations', { type: 'geojson', data: fc(STATIONS.map(([lon, lat, n]) => pt({ lon, lat }, { n }))) }); map.addSource('city', { type: 'geojson', data: fc(CITY.map(c => pt(c, { id: c.id }))) });
    map.addSource('walk', { type: 'geojson', data: fc([]) }); map.addSource('cafes', { type: 'geojson', data: fc([]) });
    map.addImage('station', await image('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22"><path fill="#fff" d="M0 0h22v22H0z"/><path fill="#14181b" d="M3 3h16v16H3z"/></svg>'), { pixelRatio: 2 });
    map.addLayer({ id: 'station', type: 'symbol', source: 'stations', minzoom: 13.8, layout: { 'icon-image': 'station', 'icon-allow-overlap': true, 'icon-size': ['interpolate', ['linear'], ['zoom'], 13.8, .7, 15, 1] } });
    map.addLayer({ id: 'station-name', type: 'symbol', source: 'stations', minzoom: 14.4, layout: { 'icon-image': ['concat', 'hood|', ['get', 'n']], 'icon-anchor': 'top', 'icon-offset': [0, 6] } });
    map.addLayer({ id: 'city', type: 'circle', source: 'city', minzoom: 13.4, paint: { 'circle-radius': z(13.4, 1.7, 15, 3, 17, 5), 'circle-color': '#b4bfc6', 'circle-stroke-color': '#fff', 'circle-stroke-width': 1 } });
    for (const [id, color, w] of [['walk-edge', '#fff', 11], ['walk', ['get', 'k'], 7]]) map.addLayer({ id, type: 'line', source: 'walk', layout: { 'line-cap': 'round' }, paint: { 'line-color': color, 'line-width': w, 'line-dasharray': [0, 12 / w] } });
    map.addLayer({ id: 'boro', type: 'symbol', source: 'boros', maxzoom: 11.8, layout: { 'icon-image': ['concat', 'boro|', ['get', 'n']], 'icon-allow-overlap': true } });
    map.addLayer({ id: 'unlit', type: 'circle', source: 'cafes', filter: ['==', ['get', 'on'], 0], paint: { 'circle-color': C.unlit, 'circle-radius': z(9, 2.5, 13, 6, 16, 10), 'circle-stroke-color': '#fff', 'circle-stroke-width': 1.5 } });
    map.addLayer({ id: 'hood', type: 'symbol', source: 'hoods', minzoom: 11.9, maxzoom: 14.5, layout: { 'icon-image': ['concat', 'hood|', ['get', 'n']], 'symbol-sort-key': ['get', 'w'], 'icon-padding': 6 } });
    map.addLayer({ id: 'names', type: 'symbol', source: 'cafes', minzoom: 13.2, filter: ['==', ['get', 'on'], 1], layout: { 'icon-image': ['concat', 'name|', ['get', 'n']], 'icon-anchor': 'left', 'icon-offset': [19, 0], 'icon-padding': 0, 'symbol-sort-key': ['-', ['get', 'r']] } });
    map.addLayer({ id: 'pins', type: 'symbol', source: 'cafes', filter: ['==', ['get', 'on'], 1], layout: { 'icon-image': ['step', ['zoom'], ['concat', 'dot-', ['get', 'g'], '-', ['get', 's']], 11.9, ['concat', 'pin-', ['get', 'k'], '-', ['get', 's']]], 'icon-size': ['interpolate', ['linear'], ['zoom'], ...[[9, .2, .34], [11, .3, .44], [12, .46, .54], [14, .6, .6], [17, .64, .64]].flatMap(([z, a, b]) => [z, ['case', ['==', ['get', 's'], 1], b, a]])], 'icon-allow-overlap': true, 'icon-padding': 0, 'symbol-sort-key': ['get', 'r'] } });
    // invisible blocks under the signs, so no other name is half hidden behind one
    map.addSource('blocks', { type: 'geojson', data: fc([]) }); map.addLayer({ id: 'blocks', type: 'symbol', source: 'blocks', layout: { 'icon-image': ['get', 'i'], 'icon-anchor': ['get', 'a'], 'icon-allow-overlap': true, 'icon-padding': 0 } });
    ready = true; paint(); you(); events(); if (S.id) stop(Core.byId[S.id], true); else home ? frame() : start();
  }
  const pads = () => wide.matches ? { top: 60, bottom: 60, left: innerWidth >= 1240 && !S.id ? 310 : 80, right: 90 } : { top: 40, bottom: 60, left: 40, right: 60 };
  const start = () => { map.fitBounds([[-74.03, 40.655], [-73.875, 40.815]], { padding: wide.matches ? 20 : 10, duration: home ? 700 : 0 }); home = true; };
  function lit() { if (!S.id) return new Set(list.map(c => c.id)); const c = Core.byId[S.id]; return new Set([S.id, ...(c.city ? [] : lineOf(c).map(o => o.id)), ...Core.nearby(c, 4).map(o => o.cafe.id)]); }
  const rest = () => { const b = $('#key .rest'); if (b) b.hidden = !(map.getZoom() >= 13.4 && lit().size === CAFES.length); $('#key').classList.toggle('slim', map.getZoom() > 13.2 || innerWidth < 1240); };
  function paint() {
    if (!ready) return; const on = lit(), some = on.size < CAFES.length;
    map.getSource('cafes').setData(fc(CAFES.map(c => pt(c, { id: c.id, n: c.name, k: c.cats[0], g: group(c), s: Core.saved.has(c.id) ? 1 : 0, on: S.id === c.id || S.peek === c ? 2 : on.has(c.id) ? 1 : 0, r: Core.rank(c)}))));
    const found = !S.id && cityHits.length ? cityHits.slice(0, 30).map(c => c.id) : null; map.setFilter('city', found ? ['in', ['get', 'id'], ['literal', found]] : null); map.setLayerZoomRange('city', found ? 0 : 13.4, 24); map.setPaintProperty('city', 'circle-radius', found ? 6 : z(13.4, 1.7, 15, 3, 17, 5)); map.setPaintProperty('city', 'circle-color', found ? '#59636b' : '#b4bfc6');
    map.setLayoutProperty('city', 'visibility', found || (S.rest && !some) ? 'visible' : 'none'); map.setLayoutProperty('hood', 'visibility', S.id ? 'none' : 'visible'); map.setLayerZoomRange('names', S.id ? 12 : 13.2, 24); sel_(); rest();
  }
  // dots from the closest station to the open cafe: the walk, as the crow flies
  const stationOf = c => { const s = Core.station(c); if (!s || s.miles > .9) return null; const at = STATIONS.filter(x => x[2] === s.name).map(([lon, lat]) => ({ lon, lat })).sort((a, b) => Core.miles(c, a) - Core.miles(c, b))[0]; return { ...at, name: s.name, walk: s.walk }; };
  let run = 0, walked = null, stop_ = null;
  function walk(c) {
    if (walked === c) return; walked = c; cancelAnimationFrame(run); stop_?.remove(); stop_ = null; const src = map.getSource('walk'), s = c && stationOf(c); map.setFilter('station-name', s ? ['!=', ['get', 'n'], s.name] : null); if (!s) return src.setData(fc([]));
    const e = document.createElement('div'); e.className = 'from'; e.innerHTML = `<i>${svg('train', 'currentColor', 'var(--ink)')}</i><span><b></b><small></small></span>`; e.querySelector('b').textContent = s.name; e.querySelector('small').textContent = s.walk + ' min walk'; stop_ = new maplibregl.Marker({ element: e }).setLngLat([s.lon, s.lat]).addTo(map); flip(stop_);
    const k = K[group(c)]?.[0] || '#59636b', t0 = performance.now() + 300, put = t => src.setData(fc([{ type: 'Feature', properties: { k }, geometry: { type: 'LineString', coordinates: [[s.lon, s.lat], [s.lon + (c.lon - s.lon) * t, s.lat + (c.lat - s.lat) * t]] } }])); if (calm.matches) return put(1);
    const tick = now => { const t = Math.min(1, Math.max(.01, (now - t0) / 500)); put(t); if (t < 1) run = requestAnimationFrame(tick); }; run = requestAnimationFrame(tick);
  }
  const box = cs => cs.reduce((b, c) => b.extend([c.lon, c.lat]), new maplibregl.LngLatBounds());
  function frame() { // show where the results are; a few far-off ones do not zoom the whole city out
    if (!ready) return; const narrowed = S.mood || S.q || S.saved || S.boro || S.cats.size || S.feats.size; let cs = list;
    if (S.from) cs = [S.from, ...list.slice(0, 8)]; else if (!narrowed) return start(); if (!cs.length) cs = cityHits.slice(0, 30); if (!cs.length) return;
    if (cs.length > 10 && !S.from && !S.boro) { const q = (k, p) => { const v = cs.map(c => c[k]).sort((a, b) => a - b); return v[Math.floor((v.length - 1) * p)]; }, a = q('lat', .08), b = q('lat', .92), x = q('lon', .08), y = q('lon', .92); map.fitBounds([[x, a], [y, b]], { padding: pads(), maxZoom: 14.5, duration: 700 }); return; }
    map.fitBounds(box(cs), { padding: pads(), maxZoom: 15, duration: 700 });
  }
  function stop(c, now) { if (!ready) return; if (!now && !stop.was) stop.was = { center: map.getCenter(), zoom: map.getZoom() }; const s = stationOf(c), near = Core.nearby(c, 3).filter(o => o.miles < .35).map(o => o.cafe); map.fitBounds(box([c, ...near, ...(s ? [s] : [])]), { padding: { ...pads(), left: 150, right: wide.matches ? 190 : 60 }, maxZoom: 16, duration: now ? 0 : 800 }); }
  function unstop() { if (ready && stop.was) map.easeTo({ ...stop.was, duration: 600 }); else if (ready) frame(); stop.was = null; }
  function sign(c, cls) { const e = document.createElement('div'); e.className = 'sign ' + cls; e.innerHTML = discOf(c) + '<span></span>'; e.lastChild.textContent = c.name; const m = new maplibregl.Marker({ element: e }).setLngLat([c.lon, c.lat]).addTo(map); m.id = c.id; flip(m); return m; }
  const blocks = () => map.getSource('blocks').setData(fc([sel, hov, stop_].filter(Boolean).map(m => { const el = m.getElement(), t = el.querySelector('span'), p = m.getLngLat(); return pt({ lon: p.lng, lat: p.lat }, { i: `block|${36 + t.offsetWidth}|${t.offsetHeight}`, a: el.classList.contains('flip') ? 'right' : 'left' }); }).concat(me ? [pt(S.from, { i: 'block|90|76', a: 'center' })] : [])));
  // a name goes on the side with room, and with fewest lit discs and their names under it
  const flip = m => {
    if (!m) return; const el = m.getElement(), p = map.project(m.getLngLat()), w = 40 + el.querySelector('span').offsetWidth, W = map.getContainer().clientWidth, h = el.querySelector('span').offsetHeight / 2 + 14, on = lit(), names = map.getZoom() > 13.2; let R = p.x + w > W ? 99 : 0, L = p.x - w < 0 ? 98 : .5;
    for (const c of CAFES) if (on.has(c.id) && c.id !== m.id) { const q = map.project([c.lon, c.lat]); if (Math.abs(q.y - p.y) > h) continue; const a = q.x - 17, b = q.x + (c.id === S.id ? 60 : S.id && names ? 24 + c.name.length * 8 : 17); if (b > p.x + 12 && a < p.x + w) R++; if (b > p.x - w && a < p.x - 12) L++; }
    el.classList.toggle('flip', L < R); };
  function sel_() { if (!ready) return; sel?.remove(); sel = null; const c = S.id ? Core.byId[S.id] : S.peek; if (c) sel = sign(c, 'sel'); walk(c || null); blocks(); }
  function hover(id) { if (!ready) return; hov?.remove(); hov = null; const c = id && id !== S.id && Core.byId[id]; map.setFilter('names', ['all', ['==', ['get', 'on'], 1], ['!=', ['get', 'id'], c ? c.id : '']]); if (c && map.getBounds().contains([c.lon, c.lat])) hov = sign(c, 'hover'); blocks(); }
  function you() { if (!ready) return; me?.remove(); me = null; if (S.from) { const e = document.createElement('div'); e.className = 'you'; e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = S.from.label; me = new maplibregl.Marker({ element: e }).setLngLat([S.from.lon, S.from.lat]).addTo(map); } blocks(); }
  function hit(p, r) { const b = [[p.x - r, p.y - r], [p.x + r, p.y + r]]; for (const layers of [['pins', 'names'], ['unlit'], map.getZoom() > 14 || cityHits.length ? ['city'] : []]) { if (!layers.length) continue; const f = map.queryRenderedFeatures(b, { layers }); if (f.length) return f.map(x => [Math.hypot(...['x', 'y'].map(k => map.project(x.geometry.coordinates)[k] - p[k])), x.properties.id]).sort((a, z) => a[0] - z[0])[0][1]; } return null; }
  function events() {
    map.on('moveend', () => { rest(); flip(sel); flip(hov); flip(stop_); blocks(); });
    map.on('click', e => { if (body.classList.contains('dropping')) { dropMode(false); setFrom({ lat: e.lngLat.lat, lon: e.lngLat.lng }, 'Near your pin', 'Your pin'); if (!wide.matches) notice('The list now starts with the closest cafes.</span><button type="button" data-list>See the list</button><span>', 8000); return; } const id = hit(e.point, wide.matches ? 3 : 14); hover(null); if (!id) return peek(null); if (wide.matches) go(id); else { peek(Core.byId[id]); map.easeTo({ center: [Core.byId[id].lon, Core.byId[id].lat], offset: [0, -50], duration: 400 }); } });
    let over = null; map.on('mousemove', e => { if (!matchMedia('(hover: hover)').matches || body.classList.contains('dropping')) return; const id = hit(e.point, 2); if (id === over) return; over = id; map.getCanvas().style.cursor = id ? 'pointer' : ''; hover(id); document.querySelectorAll('.row.hot').forEach(x => x.classList.remove('hot')); if (id) document.querySelector(`#rows [data-id="${id}"]`)?.classList.add('hot'); }); map.on('mouseout', () => { over = null; hover(null); });
  }
  const api = { map: null, load, paint, frame, stop, unstop, hover, sel: sel_, you }; return api;
})();

/* ---------- wiring ---------- */
$('#stripe').innerHTML = Core.GROUPS.map(g => `<i class="k-${g.id}" data-g="${g.id}"></i>`).join('');
$('#vibes').innerHTML = Core.MOODS.map(([m]) => `<button type="button" class="vibe" data-mood="${esc(m)}" aria-pressed="false"><span>${VIBE[m].map(k => disc(k)).join('')}</span>${esc(m)}</button>`).join('');
$('#key').innerHTML = Core.GROUPS.map(g => `<button type="button" data-line="${g.id}" aria-pressed="false"><i class="disc k-${g.id}"></i><span>${esc(g.label)}</span></button>`).join('') + '<button type="button" class="rest" aria-pressed="true"><i class="disc"></i><span>Other licensed cafes</span></button>';
document.addEventListener('click', e => {
  const t = s => e.target.closest(s); let b;
  if ((b = t('[data-save]'))) { const on = Core.saved.toggle(b.dataset.save); document.querySelectorAll(`[data-save="${b.dataset.save}"]`).forEach(x => x.setAttribute('aria-pressed', on)); if (S.saved && !S.id) render({ keep: true, frame: false }); else { if (S.saved) render({ keep: true, frame: false }); M.paint(); } return; }
  if ((b = t('a[href^="#"]'))) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); pressed = b.querySelector('.disc'); return go(b.getAttribute('href').slice(1)); }
  if ((b = t('[data-mood]'))) { pickMood(b.dataset.mood); return; }
  if ((b = t('[data-drop]'))) return drop(b.dataset.drop); if ((b = t('[data-try]'))) return search(b.dataset.try);
  if (t('[data-reset]')) return reset(); if (t('[data-nofilter]')) { S.boro = ''; S.cats.clear(); S.feats.clear(); return render(); }
  if (t('[data-back]')) return back(); if (t('[data-home]')) return history.go(-(history.state?.depth || 1));
  if (t('[data-luck]')) return luck(); if (t('[data-list]')) { notice(''); return view('list'); } if (t('[data-cancel]')) return dropMode(false);
  if (t('[data-onmap]')) { const c = Core.byId[S.id]; leavePage(); view('map'); peek(c); M.map?.jumpTo({ center: [c.lon, c.lat], zoom: 15.2 }); return; }
  if ((b = t('[data-line]'))) { leavePage(); return pickLine(b.dataset.line); }
});
const search = q => { leavePage(); S.q = q.trim(); S.mood = null; S.saved = false; render(); };
let wait = 0; $('#q').addEventListener('input', e => { clearTimeout(wait); wait = setTimeout(() => search(e.target.value), 120); });
$('.search').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); }); $('#q-clear').onclick = () => { search(''); $('#q').focus(); };
$('#open-filter').onclick = () => openFilter($('#filter').hidden); $('#t-view').onclick = () => { openFilter(false); view(body.dataset.view === 'map' ? 'list' : 'map'); };
$('#t-near').onclick = nearMe; $('#t-luck').onclick = luck; $('#t-saved').onclick = () => { leavePage(); openFilter(false); S.saved = !S.saved; if (S.saved) { S.hold = new Set(Core.saved.all); S.mood = null; S.q = ''; if (!wide.matches && !Core.saved.all.size) view('list'); } render(); };
$('#key .rest').onclick = e => { S.rest = !S.rest; e.currentTarget.setAttribute('aria-pressed', S.rest); M.paint(); };
$('#m-in').onclick = () => M.map?.zoomIn(); $('#m-out').onclick = () => M.map?.zoomOut(); $('#m-pin').onclick = () => dropMode(!body.classList.contains('dropping'));
const over = e => { const r = e.target.closest?.('[data-id], [data-near]'); M.hover(r && !r.closest('.peek') ? r.dataset.id || r.dataset.near : null); };
if (matchMedia('(hover: hover)').matches) { $('#board').addEventListener('mouseover', over); $('#board').addEventListener('mouseleave', () => M.hover(null)); $('#board').addEventListener('focusin', over); }
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (body.classList.contains('dropping')) dropMode(false); else if (!$('#filter').hidden) openFilter(false); else if (S.id) back(); else if (S.peek) peek(null); });
wide.addEventListener('change', () => { peek(null); seat(); });
window.PROTO = { svg, SYM, open: go, home() { leavePage(); openFilter(false); view('list'); reset(); }, mood(m) { if (S.mood !== m) pickMood(m); }, search(q) { search(q); }, S, M, view, pin: (lat, lon) => setFrom({ lat, lon }, 'Near your pin', 'Your pin') };
seat(); render({ keep: true, frame: false }); route(); M.load();
})();
