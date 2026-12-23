/* How the page says things: names of kinds, traits, places, distances and hours, and what is known about each cafe.
   No DOM and no state here. Everything is read from CAFES, CITY, STATIONS and MORE; nothing is made up. */
window.Words = (() => {
  'use strict';
  /* Four boroughs: the owner wants Staten Island left out. Done here, before the map and the page read the data; harmless once the data itself leaves it out. */
  const OUT = 'Staten Island', BOROUGHS = Core.BOROUGHS.filter(b => b !== OUT);
  const keep = (list, ok) => list.splice(0, list.length, ...list.filter(ok));
  for (const list of [CAFES, CITY]) { for (const c of list) if (c.boro === OUT) delete Core.byId[c.id]; keep(list, c => c.boro !== OUT); }
  keep(STATIONS, ([lon, lat]) => !(lon < -74.045 && lat < 40.655)); // its stations: west of the Narrows, south of Bayonne

  const MORE = window.MORE || {}, more = c => MORE[c.id] || {};
  const fold = s => String(s || '').toLowerCase().replace(/ø/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const num = n => n.toLocaleString('en-US');
  const many = (n, one, more = one + 's') => num(n) + ' ' + (n === 1 ? one : more);

  /* ---------------------------------------------------------------- kinds
     [on its own small button, about one cafe, about several] */
  const KIND = {
    specialty: ['Specialty', 'Specialty coffee', 'Specialty coffee'],
    tea: ['Tea', 'Tea and matcha', 'Tea houses'],
    japanese: ['Japanese', 'Japanese cafe', 'Japanese cafes'],
    dessert: ['Dessert', 'Dessert and pastry', 'Dessert cafes'],
    french: ['French', 'French cafe', 'French cafes'],
    oldschool: ['Historic', 'Historic cafe', 'Historic cafes'],
    italian: ['Italian', 'Italian cafe', 'Italian cafes'],
    mideast: ['Middle Eastern', 'Middle Eastern cafe', 'Middle Eastern cafes'],
    mediterranean: ['Mediterranean', 'Mediterranean cafe', 'Mediterranean cafes'],
    latin: ['Latin American', 'Latin American cafe', 'Latin American cafes'],
    african: ['African', 'African cafe', 'African cafes'],
    seasia: ['Southeast Asian', 'Southeast Asian cafe', 'Southeast Asian cafes'],
    southasia: ['Chai', 'Chai and South Asian', 'Chai cafes'],
    korean: ['Korean', 'Korean cafe', 'Korean cafes'],
    chinese: ['Chinese and Taiwanese', 'Chinese or Taiwanese cafe', 'Chinese and Taiwanese cafes'],
    nordic: ['Nordic', 'Nordic cafe', 'Nordic cafes'],
    easteuro: ['Central European', 'Central European cafe', 'Central European cafes'],
    aussie: ['Australian', 'Australian cafe', 'Australian cafes'],
    games: ['Games', 'Games and play', 'Game cafes'],
    books: ['Books', 'Bookstore cafe', 'Bookstore cafes'],
    animals: ['Cats and dogs', 'Cat or dog cafe', 'Cat and dog cafes'],
    plants: ['Plants', 'Plants and flowers', 'Plant and flower cafes'],
    music: ['Music', 'Vinyl and listening', 'Listening cafes'],
    art: ['Art and craft', 'Art, craft and making', 'Art and craft cafes'],
    hobby: ['Cafe and shop', 'Cafe and shop', 'Cafes with a shop'],
    community: ['Community', 'Community cafe', 'Community cafes'],
    vegan: ['Plant-based', 'Plant-based cafe', 'Plant-based cafes']
  };
  /* What sort of place it is, said as part of a sentence: the kinds of types.js (data/kind.json), then what Overture calls a place on the city's list */
  const SORT = { espresso: 'espresso bar', roastery: 'roastery', cafe: 'cafe', kitchen: 'breakfast and lunch', tearoom: 'tea room', bakery: 'bakery', pastry: 'cake and pastry shop', doughnut: 'doughnut shop', luncheonette: 'luncheonette',
    coffeehouse: 'coffeehouse', backyard: 'backyard cafe', takeout: 'takeout spot', bookshop: 'bookshop cafe', gamecafe: 'game cafe', musicspot: 'music spot', commons: 'community space',
    coffee_shop: 'coffee shop', bubble_tea_shop: 'bubble tea', tea_room: 'tea room', bookstore: 'bookshop cafe', dessert_shop: 'dessert shop', donut_shop: 'doughnut shop', ice_cream_shop: 'ice cream shop', bagel_shop: 'bagel shop',
    smoothie_juice_bar: 'juice bar', chocolatier: 'chocolate shop', restaurant: 'restaurant', cocktail_bar: 'bar', bar: 'bar', hookah_bar: 'hookah lounge', delicatessen: 'deli', library: 'library cafe', hotel: 'hotel cafe', grocery_store: 'grocery with coffee' };
  const PLAIN = { cafe: 'neighborhood cafe', coffeehouse: 'old coffeehouse' }, SHORT = { pastry: 'pastry shop' }; // SHORT: after a country
  // the cuisine in one word. A country only when its own facts name it (never from "Turkish coffee" or "Kenyan beans"), otherwise the wider region
  const FROM = { japanese: ['', 'Japanese'], italian: ['Sicilian', 'Italian'], french: ['', 'French'], korean: ['', 'Korean'], aussie: ['', 'Australian'], nordic: ['Swedish|Danish|Norwegian|Finnish|Icelandic|Scandinavian', 'Nordic'],
    chinese: ['Taiwanese|Hong Kong|Cantonese', 'Chinese'], latin: ['Mexican|Colombian|Haitian|Dominican|Puerto Rican|Cuban|Brazilian|Venezuelan|Peruvian|Ecuadorian|Nicaraguan|Argentine|Salvadoran|Guatemalan|Honduran|Jamaican|Caribbean', 'Latin American'],
    mideast: ['Yemeni|Lebanese|Palestinian|Persian|Iranian|Israeli|Syrian|Egyptian|Bahraini|Iraqi|Jordanian', 'Middle Eastern'], mediterranean: ['Turkish|Greek|Albanian|Bosnian|Serbian|Cypriot', 'Mediterranean'],
    african: ['Ethiopian|Eritrean|Senegalese|Moroccan|Nigerian|Ghanaian|Kenyan', 'African'], seasia: ['Vietnamese|Filipino|Malaysian|Indonesian|Thai|Singaporean|Cambodian|Burmese', 'Southeast Asian'],
    southasia: ['Pakistani|Goan|Tibetan|Afghan|Nepali|Bangladeshi|Sri Lankan|Indian', 'South Asian'], easteuro: ['Viennese|Austrian|Hungarian|Polish|Ukrainian|Russian|Georgian|German|Czech|Jewish', 'Central European'] };
  function cuisineOf(c) {
    const k = FROM[c.cats[0]] ? c.cats[0] : /^(tea|dessert|oldschool)$/.test(c.cats[0]) && FROM[c.cats[1]] ? c.cats[1] : ''; if (!k) return ''; const [lands, region] = FROM[k];
    const said = lands && new RegExp('\\b(' + lands + ')\\b(?! (coffee(?! (shop|company|house|bar))|beans|roast))', 'i').exec([c.name, c.known || more(c).known, ...(more(c).cuisine || []).map(x => x.replace(/_/g, ' '))].join('. ')); return said ? said[1].replace(/\b[a-z]/g, m => m.toUpperCase()) : region;
  }
  const kindOf = c => { const k = more(c).kind, sort = SORT[k] || 'cafe', land = cuisineOf(c); return !land ? cap(PLAIN[k] || sort) : k === 'coffeehouse' ? `Old ${land} coffeehouse` : land + ' ' + (SHORT[k] || sort); };
  // one exact sort of place, as the title says it
  const SORTS = { espresso: 'espresso bars', roastery: 'roasteries', cafe: 'neighborhood cafes', kitchen: 'for breakfast and lunch', tearoom: 'tea rooms', bakery: 'bakeries', pastry: 'cake and pastry shops', doughnut: 'doughnut shops', luncheonette: 'luncheonettes',
    coffeehouse: 'old coffeehouses', backyard: 'with a backyard', takeout: 'for takeout', bookshop: 'bookshops', gamecafe: 'game cafes', musicspot: 'for music', commons: 'community spaces' };

  /* ---------------------------------------------------------------- places */
  const HOOD = { 'Bedford-Stuyvesant': 'Bed-Stuy', 'Flatiron District': 'Flatiron', 'Flushing Chinatown': 'Flushing', Seaport: 'South Street Seaport', 'Fresh Pond Junction': 'Fresh Pond', 'Sunnyside Gardens': 'Sunnyside', 'Oakwood Heights Station': 'Oakwood' };
  const ALSO = { 'Bed-Stuy': 'bedford stuyvesant', 'Lower East Side': 'les', 'Long Island City': 'lic', 'Prospect Lefferts Gardens': 'plg', 'Upper West Side': 'uws', 'Upper East Side': 'ues', 'Financial District': 'fidi', "Hell's Kitchen": 'hells kitchen' };
  const THE = new Set(['Bronx', 'East Village', 'West Village', 'Lower East Side', 'Upper East Side', 'Upper West Side', 'Financial District', 'Meatpacking District', 'South Street Seaport', 'Theater District', 'Garment District']);
  const isBoro = name => BOROUGHS.includes(name);
  const the = name => (THE.has(name) ? 'the ' : '') + name;
  const inn = name => ((/ Island$/.test(name) && name !== 'Coney Island') || / Side$/.test(name) ? 'on ' : 'in ');
  // a neighbourhood that only repeats the borough says nothing
  const hoodOf = c => { const h = c.hood || more(c).hood || '', name = HOOD[h] || h; return !name || isBoro(name.replace(/^The /, '')) ? '' : name; };
  const areaOf = c => hoodOf(c) || c.boro;

  /* streets, the way they are written on an envelope: "W 10 ST" becomes "W 10th St" */
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const street = s => s.toLowerCase().replace(/^bch /, 'beach ').replace(/\b\d+\b/g, n => nth(+n)).replace(/(^| )(mc)?([a-z])/g, (m, gap, mc, x) => gap + (mc ? 'Mc' : '') + x.toUpperCase()).replace(/ (Of|The)\b/g, m => m.toLowerCase()).replace('Macdougal', 'MacDougal');
  const corner = c => (more(c).cross || []).filter(Boolean).slice(0, 2).map(s => s.replace(/^MAC DOUGAL/, 'MACDOUGAL'));
  const near = c => corner(c)[1] ? street(corner(c)[1]) : '';

  /* ---------------------------------------------------------------- the place: what it is like to walk in. Only what is known, in plain words */
  const SIZE = { counter: 'Just a counter', tiny: 'Tiny', small: 'Small', medium: 'Medium', large: 'Big' }, SOUND = { quiet: 'Quiet', easy: 'Easy to talk', lively: 'Lively', loud: 'Loud' }, LIGHT = { bright: 'Bright', soft: 'Soft', dim: 'Dim' }, STAY = { quick: 'In and out', linger: 'Made to linger', work: 'Fine for working' };
  const placeOf = c => more(c).place || {};
  // [what, how it is], in the order you would notice them
  const glance = c => { const p = placeOf(c), seats = String(p.seats ?? ''); return [['Size', SIZE[p.size]], ['Seats', seats && cap(seats)], ['Sound', SOUND[p.sound]], ['Light', LIGHT[p.light]], ['Stay', STAY[p.stay]]].filter(x => x[1]); };
  // the room in one line. Where nobody wrote one, the facts are strung together
  function room(c) { const p = placeOf(c); if (p.line) return p.line; const bits = [SIZE[p.size], SOUND[p.sound]?.toLowerCase(), p.setting].filter(Boolean); return bits.length ? cap(bits.join(', ')) : ''; }

  // everything a search may look through, as words with a space before each
  // "Union Sq" and "Union Square" are one, and so are "Lenox Av", "Ave" and "Avenue", "9th St" and "9th Street"
  const plain = s => (' ' + fold(s).replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ').replace(/ sq(?= )/g, ' square').replace(/ ave?(?= )/g, ' avenue').replace(/( \d+(?:st|nd|rd|th)) st(?= )/g, '$1 street').replace(/ st $/, ' street ');
  // what a text says is NOT there must not be found: "no laptops or calls", "without wifi", "laptops discouraged"
  const there = t => t.replace(/ (?:no|not|without|never|none) \w+(?: (?:or|and) \w+(?= ))?/g, ' ').replace(/ \w+ (?:discouraged|banned|not allowed)(?= )/g, ' ');
  for (const c of CITY) { const had = c.had || {}; c.cats = had.cats?.length ? had.cats : more(c).cats || []; c.feat = had.feat || []; }
  /* What is known in fields, best first: words found in its name count most, then its street, its order, what sort of place it is, its neighborhood, then the rest */
  const said = p => [SIZE[p.size], SOUND[p.sound], STAY[p.stay], p.line, p.setting, /^\d/.test(p.seats) ? '' : p.seats, p.sound === 'quiet' ? 'quiet calm' : '', p.size === 'tiny' || p.size === 'small' ? 'cozy' : ''].join(' ');
  for (const c of [...CAFES, ...CITY]) {
    const m = more(c), hood = [c.hood, m.hood, ALSO[areaOf(c)]].join(' ');
    c.fields = [[8, c.name], [5, [c.addr, ...corner(c).map(street)].join(' ')], [4, c.order || m.order], [3, [kindOf(c), ...c.cats.map(k => KIND[k]?.[1]), said(placeOf(c)), c.room].join(' ')], [2, [hood, c.boro, c.zip].join(' ')], [1, [c.known || m.known, c.why, ...(m.cuisine || [])].join(' ')]].map(([w, t]) => [w, w === 8 || w === 5 || w === 2 ? plain(t) : there(plain(t))]);
    c.hay = c.fields.map(f => f[1]).join(' ');
  }
  const orderOf = c => c.order || more(c).order || '', knownOf = c => tidy(c.known || more(c).known), sinceOf = c => c.since || more(c).since || '';
  // a sentence that quotes the public score is left out: the score itself stands beside the name and is newer
  const tidy = s => String(s || '').split(/(?<=[.!?])\s+/).filter(x => !/\bpublic score\b/i.test(x)).join(' ');
  const wordsOf = q => plain(q).trim().split(' ').filter(Boolean);
  /* Plain wishes in a search are the filter's own choices, not words to look for: "laptop" is a cafe that welcomes one, not one whose text says "no laptops".
     meant: {words: what is left to look for, feats: the wishes, bits: [[wish, the words it was said in]]} */
  const WISH = [['nolaptop', '(?:no|without) (?:laptops?|computers?)|laptop free'], ['laptop', '(?:laptops?|computers?)(?: friendly| ok| allowed)?|work friendly'], ['open', 'open (?:right )?now|open'], ['late', 'open (?:at )?(?:late|night)|late night|open evenings?|tonight|at night|late'],
    ['quiet', 'quiet|calm'], ['wifi', '(?:free )?(?:wifi|wi fi|internet)'], ['outdoor', 'outdoors?(?: seat(?:s|ing))?|outside(?: seat(?:s|ing))?|patio'], ['alcohol', 'wine(?: bar)?|beer|cocktails?'], ['cashonly', 'cash only'], ['step', 'step free|wheelchair(?: accessible)?|accessible'], ['roasts', 'roasts? (?:its|their) own(?: beans)?']]
    .sort((a, b) => ['nolaptop', 'late'].includes(b[0]) - ['nolaptop', 'late'].includes(a[0])).map(([f, re]) => [f, new RegExp(' (?:' + re + ')(?= )')]);
  let last = { q: null };
  function meant(q) {
    if (last.q === q) return last.is; let loose = false, left = plain(String(q || '').replace(/\p{Extended_Pictographic}/gu, x => { const t = DRAWN[x]; loose ||= !!t; return t ? ' ' + t + ' ' : x; })); const bits = [];
    if (left.trim() === '' && String(q || '').trim()) return (last = { q, is: { words: ['\0'], bits, feats: [], phrase: '', loose } }).is; // only signs nobody can look for: that finds nothing, not everything
    let named = false; // a name that says all of it is a name: "Laptop Cafe" would be looked for as one
    if (!/^ \S+ $/.test(left) && [...CAFES, ...CITY].some(c => plain(c.name).includes(left.trimEnd()))) named = left.trim().includes(' '); else for (const [f, re] of WISH) { const m = re.exec(left); if (m) { bits.push([f, m[0].trim()]); left = left.replace(m[0], ''); } }
    let all = left.trim().split(' ').filter(Boolean), words = named ? all : all.filter(w => !SMALL.has(w)); if (!words.length && !bits.length) words = all; loose ||= words.length < all.length;
    words = words.map(w => { const t = nearest(w); loose ||= t !== w; return t; });
    // "union square" is one place: a cafe that has "Cooper Union" and "Cooper Square" somewhere in its text is not there
    let phrase = ''; for (let n = words.length; n > 1 && !phrase; n--) for (let i = 0; i + n <= words.length && !phrase; i++) { const p = ' ' + words.slice(i, i + n).join(' '); if (everyone.filter(c => c.fields.some(([k, t]) => (k === 5 || k === 2) && t.includes(p))).length > 1) phrase = p; }
    last = { q, is: { words, bits, feats: bits.map(b => b[0]), phrase, loose } }; return last.is;
  }
  // small words say how, not what
  const SMALL = new Set('cafe cafes coffeeshop coffeeshops shop shops place places somewhere anywhere spot spots seat seats with and a an the for that is are my me i im to in on at of by near nearby around close go find want good best great nice some nyc new york'.split(' '));
  const DRAWN = { '🍵': 'tea', '🫖': 'tea', '☕': 'coffee', '🧋': 'boba', '🍩': 'doughnut', '🥐': 'croissant', '🍰': 'cake', '🎂': 'cake', '🥧': 'pie', '🍪': 'cookie', '🥯': 'bagel', '🍞': 'bread', '🍨': 'gelato', '🍦': 'ice cream', '📚': 'books', '📖': 'books', '🎲': 'games', '🎵': 'music', '🌿': 'plants', '🌱': 'plants', '🐈': 'cat', '🐱': 'cat', '💻': 'laptop', '🍷': 'wine' };
  const everyone = [...CAFES, ...CITY]; let known = null;
  // a word nobody has is probably a slip of the finger: "chinatwon". One letter wrong, missing, extra or swapped, two in a long word. The word most cafes have wins
  function nearest(w) {
    if (w.length < 5 || /\d/.test(w)) return w; if (!known) { known = new Map(); for (const c of everyone) for (const x of new Set(c.hay.split(' '))) if (x.length > 3) known.set(x, (known.get(x) || 0) + 1); }
    for (const x of known.keys()) if (x.startsWith(w)) return w; let best = w, bd = 9, bn = 0; const most = w.length > 7 ? 2 : 1;
    for (const [x, n] of known) { if (Math.abs(x.length - w.length) > most || x[0] !== w[0]) continue; const d = apart(w, x); if (d <= most && (d < bd || (d === bd && n > bn))) { best = x; bd = d; bn = n; } } return best;
  }
  function apart(a, b) { let p = [], o = Array.from({ length: b.length + 1 }, (_, j) => j); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(o[j] + 1, r[j - 1] + 1, o[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p[j - 2] + 1); } p = o; o = r; } return o[b.length]; }
  // does this cafe answer a search that was understood as m
  const hit = (c, m) => (!m.phrase || c.hay.includes(m.phrase)) && found(c.hay, m.words);
  // parts of a search that do find something, the longest first
  function parts(q) { const w = meant(q).words, out = []; for (let n = w.length - (meant(q).bits.length ? 0 : 1); n > 0; n--) for (let i = 0; i + n <= w.length; i++) { const run = w.slice(i, i + n); if (out.some(x => run.every(y => x.split(' ').includes(y)))) continue; const text = run.join(' '), m = meant(text); if (everyone.some(c => hit(c, m))) out.push(text); } return out.slice(0, 3); }
  const found = (hay, words) => words.every(w => hay.includes(' ' + w));
  // how well a cafe answers a search: each word counts as much as the best place it was found in, and a name that starts with it counts most
  const answers = (c, words) => words.reduce((n, w) => n + (c.fields.find(f => f[1].includes(' ' + w))?.[0] || 0), 0) + (words.length && plain(c.name).startsWith(' ' + words.join(' ')) ? 6 : 0);
  /* The words that matched have to be seen. Those that `seen` does not show are looked up here, and come back as [where it is, words] for the place line,
     or as the piece of a sentence around them */
  function proof(c, words, seen) {
    const left = words.filter(w => !plain(seen).includes(' ' + w)); if (!left.length) return {}; const m = more(c), has = t => t && left.some(w => plain(t).includes(' ' + w));
    if (has(c.addr)) return { place: c.addr }; const cross = corner(c).map(street).find(has); if (cross) return { place: 'near ' + cross };
    for (const h of [c.hood, m.hood]) if (has(h)) return { place: h }; if (has(c.boro)) return { place: c.boro }; if (has(c.zip)) return { place: c.zip };
    for (const t of [orderOf(c), placeOf(c).line, placeOf(c).setting, c.room, knownOf(c), tidy(c.why)]) if (has(t)) return { line: around(t, left) };
    return {};
  }
  function around(text, words, room = 96) {
    if (text.length <= room) return text; const at = Math.max(0, [...text.matchAll(/[\p{L}\p{N}’']+/gu)].find(x => words.some(w => plain(x[0]).trim().startsWith(w)))?.index ?? 0);
    let a = Math.max(0, at - 30), b = Math.min(text.length, a + room); if (a) a = text.indexOf(' ', a) + 1; if (b < text.length) b = text.lastIndexOf(' ', b); return (a ? '…' : '') + text.slice(a, b).replace(/[,;.]$/, '') + (b < text.length ? '…' : '');
  }

  /* ---------------------------------------------------------------- distance: minutes on foot while anyone would walk it */
  /* A walk follows the streets, and those are about a third longer than the straight line. To the station the real way is known (data/walks.json, made by
     tools/walks.py) and wins; everywhere else this is it, never rounded down. Everything on the site that says minutes uses these two */
  const minutes = miles => Math.max(1, Math.ceil(miles * 26)), afoot = metres => Math.max(1, Math.ceil(metres / 80));
  const far = miles => minutes(miles) <= 25 ? minutes(miles) + ' min walk' : (miles < 10 ? miles.toFixed(1) : Math.round(miles)) + ' miles';
  function stationOf(c) {
    const real = more(c).walk; if (real) { const s = STATIONS.find(x => x[0] === real[0] && x[1] === real[1]); if (s) return { name: s[2], lines: s[3] || '', lon: s[0], lat: s[1], minutes: afoot(real[2]) }; }
    let best = null, d = .9;
    for (const [lon, lat, name, lines = ''] of STATIONS) { const m = Core.miles(c, { lon, lat }); if (m < d) { d = m; best = { name, lines, lon, lat }; } }
    return best && { ...best, minutes: minutes(d) };
  }
  // "the 1 at Christopher St". A station with many lines is known by its own name
  function trainOf(st) { const l = st.lines.split(' ').filter(Boolean); return !l.length || l.length > 4 ? st.name : 'the ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' or ' + l.at(-1) : l[0]) + ' at ' + st.name; }

  /* ---------------------------------------------------------------- hours, in New York time */
  const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const clockNY = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  let clock_ = null; // read once every few seconds, not once for every cafe
  function nowNY() { if (clock_ && performance.now() - clock_.at < 5000) return clock_; const p = Object.fromEntries(clockNY.formatToParts(new Date()).map(x => [x.type, x.value])); return clock_ = { day: DAY.indexOf(p.weekday), min: +p.hour * 60 + +p.minute, at: performance.now() }; }
  const say = m => { m %= 1440; if (!m) return 'midnight'; if (m === 720) return 'noon'; const h = Math.floor(m / 60); return (h % 12 || 12) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  const at = m => (m % 720 ? '' : 'at ') + say(m);
  // one day's opening times as minutes, [from, to]; past midnight counts on beyond 1440
  const spans = (hours, day) => (hours[DAYS[(day + 7) % 7]] || '').split(',').map(s => /^(\d\d):(\d\d)-(\d\d):(\d\d)$/.exec(s.trim())).filter(Boolean)
    .map(([, a, b, c, d]) => { const from = a * 60 + +b, to = c * 60 + +d; return [from, to > from ? to : to + 1440]; }).sort((x, y) => x[0] - y[0]);
  /* Hours checked on a cafe's own site are kept as it wrote them ("Tue-Fri 12-6pm, closed Mon"). This reads such a line into the same form as the rest, or
     gives null when it is not sure, and then the page shows the words themselves. Checked hours always win: a second source that disagrees is never shown. */
  const D3 = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, fri: 5, sat: 6 };
  function read(text) {
    if (/posted for|until further/i.test(text)) return null; const week = {}; let some = false;
    for (const part of text.toLowerCase().replace(/\([^)]*\)/g, ' ').split(';')) {
      if (/\b(lunch|kitchen|brunch)\b/.test(part.replace(/^.*?\bcafe\b/, '')) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b\.? \d/.test(part)) continue;
      const more_ = /cocktail|bar opens/.test(part); let days = [], shut = false;
      const bit = /\b(daily|every day|weekdays?|weekends?)\b|\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*(?:\s*(?:-|to)\s*(sun|mon|tue|wed|thu|fri|sat)[a-z]*)?|\b(closed)\b|\buntil (\d{1,2})(?::(\d\d))?(am|pm)|\b(noon|\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:-|to)\s*(midnight|noon|\d{1,2})(?::(\d\d))?\s*(am|pm)?/g;
      for (const m of part.matchAll(bit)) {
        if (m[1]) days = /week(day|end)/.test(m[1]) ? (m[1].includes('end') ? [6, 0] : [1, 2, 3, 4, 5]) : [0, 1, 2, 3, 4, 5, 6];
        else if (m[2]) { const a = D3[m[2]], b = m[3] ? D3[m[3]] : a; for (let d = a; ; d = (d + 1) % 7) { days.push(d); if (d === b) break; } if (shut) { days.forEach(d => { week[d] = []; }); days = []; } }
        else if (m[4]) { if (days.length) { days.forEach(d => { week[d] = []; }); days = []; } else shut = true; }
        else if (m[5]) { const to = (m[5] % 12 + (m[7] === 'pm' ? 12 : 0)) * 60 + +(m[6] || 0); days.forEach(d => { if (week[d]?.length) week[d] = [[week[d][0][0], to]]; }); days = []; }
        else {
          const clock = (h, min, half) => h === 'noon' ? 720 : h === 'midnight' ? 1440 : (h % 12 + (half === 'pm' ? 12 : 0)) * 60 + +(min || 0); let to = clock(m[11], m[12], m[13]), from = clock(m[8], m[9], m[10] || m[13]);
          if (!m[13] && !/midnight|noon/.test(m[11])) return null; if (!m[10] && m[8] !== 'noon' && from >= to) from -= 720; if (!days.length || from < 0) return null; if (to <= from) to += 1440;
          days.forEach(d => { week[d] = more_ && week[d] ? [...week[d], [from, to]] : [[from, to]]; }); days = []; some = true;
        }
      }
      if (days.some(d => !week[d])) return null; // days named without a full time ("Sat-Sun from 8am") are not days it is closed
    }
    const hm = t => String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
    return some ? Object.fromEntries(Object.entries(week).filter(([, s]) => s.length).map(([d, s]) => [DAYS[d], s.map(([a, b]) => hm(a) + '-' + hm(b)).join(',')])) : null;
  }
  const kept = new Map();
  // {week or null, text as written, from: its site | osm, seen, url}, or null when nothing is known
  function hoursOf(c) {
    if (!kept.has(c.id)) kept.set(c.id, c.hours ? { week: read(c.hours), text: c.hours, from: 'site', seen: c.hours_seen, url: safe(c.hours_src) } : more(c).hours ? { week: more(c).hours, text: '', from: more(c).src?.hours || '' } : null);
    return kept.get(c.id);
  }
  // {open, text} or null when no hours are known
  function openNow(c) {
    const hours = hoursOf(c)?.week; if (!hours) return null;
    const { day, min } = nowNY(), on = [...spans(hours, day), ...spans(hours, day - 1).map(([a, b]) => [a - 1440, b - 1440])].filter(([a, b]) => a <= min && min < b);
    if (on.length) { const [from, to] = on.sort((x, y) => y[1] - x[1])[0]; return { open: true, text: to - from >= 1440 ? 'all day and night' : 'until ' + say(to) }; }
    for (let i = 0; i < 8; i++) { const next = spans(hours, day + i).find(([a]) => i || a > min); if (next) return { open: false, text: 'opens ' + at(next[0]) + (i === 0 ? '' : i === 1 ? ' tomorrow' : ' ' + DAY[(day + i) % 7]) }; }
    return null;
  }
  // the week from Monday, with today marked
  const week = c => { const h = hoursOf(c)?.week, today = nowNY().day; return h ? [1, 2, 3, 4, 5, 6, 0].map(d => ({ day: DAY[d], today: d === today, text: spans(h, d).map(([a, b]) => b - a >= 1440 ? 'Open 24 hours' : say(a) + ' to ' + say(b)).join(', ') || 'Closed' })) : []; };
  const openLate = c => { const h = hoursOf(c)?.week; return !!h && DAYS.some((_, d) => spans(h, d).some(([, to]) => to >= 21 * 60)); };

  /* ---------------------------------------------------------------- traits: [in the filter, in the title, its drawing, has it?] */
  const yes = v => !!v && !/^no$/i.test(v);
  const FEAT = {
    open: ['Open now', 'open now', 'clock', c => !!openNow(c)?.open],
    quiet: ['Quiet', 'quiet', 'quiet', c => placeOf(c).sound === 'quiet'],
    small: ['Small and cozy', 'small', 'small', c => /^(tiny|small)$/.test(placeOf(c).size)],
    linger: ['Made to linger', 'to linger in', 'linger', c => placeOf(c).stay === 'linger'],
    late: ['Open late', 'open late', 'late', c => c.feat.includes('late') || openLate(c)],
    laptop: ['Laptop friendly', 'good for a laptop', 'laptop', c => c.feat.includes('laptop') || placeOf(c).stay === 'work'],
    outdoor: ['Outdoor seats', 'with outdoor seats', 'outdoor', c => c.feat.includes('outdoor') || yes(more(c).outdoor)],
    alcohol: ['Wine or beer', 'with wine or beer', 'alcohol', c => c.feat.includes('alcohol') || yes(more(c).drinks)],
    roasts: ['Roasts its own', 'roasting their own', 'roasts', c => c.feat.includes('roasts')],
    wifi: ['Wifi', 'with wifi', 'wifi', c => yes(more(c).wifi)],
    step: ['Step-free', 'step-free', 'step', c => more(c).step_free === 'yes'],
    nolaptop: ['No laptops', 'without laptops', 'nolaptop', c => c.feat.includes('nolaptop')],
    cashonly: ['Cash only', 'cash only', 'cashonly', c => c.feat.includes('cashonly')]
  };
  for (const [k, name] of Object.entries(SORTS)) FEAT['is-' + k] = [Site.KINDS[k].label, name, k, c => more(c).kind === k];
  const had = new Map(); // everything but the clock is worked out once
  const has = (c, f) => { if (f === 'open') return FEAT.open[3](c); const k = f + ' ' + c.id; if (!had.has(k)) had.set(k, !!FEAT[f][3](c)); return had.get(k); };
  const SORT_IDS = Object.keys(SORTS), TRAITS = Object.keys(FEAT).filter(k => !k.startsWith('is-'));

  /* ---------------------------------------------------------------- links */
  const safe = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ''; } catch (e) { return ''; } };
  // its Instagram name, given as such or as the cafe's own link
  const instagram = c => { const m = more(c), link = /instagram\.com\/([\w.]+)/i.exec(c.web || m.web || ''); const name = c.instagram || m.ig || (link && link[1]) || ''; return /^[\w.]{1,30}$/.test(name) ? name : ''; };
  const website = c => { const u = safe(c.web || more(c).web); return /\/\/(www\.)?instagram\.com/i.test(u) ? '' : u; };
  const closed = c => !!more(c).maybe_closed;
  /* A cafe's pictures, best first: the ones from its own website, then its own on Wikimedia Commons. {url, r: width to height, alt, by: {text, link}}.
     lost: those that did not load on this visit, so nothing asks for them twice */
  const lost = new Set();
  function photosOf(c) {
    const m = more(c), site = safe(m.from) || website(c), name = c.name, out = [];
    (m.photos || []).forEach((p, i) => { const u = safe(p.url); if (u) out.push({ url: u, r: p.w / p.h || 1.5, alt: p.alt || (i ? `${name}, picture ${i + 1}` : m.alt || name), shows: p.shows || (i ? '' : m.shows || ''), by: 'site' }); });
    for (const p of c.photos?.own || []) { const u = safe(p.src); if (u) out.push({ url: u, r: 1.5, alt: name, by: { text: p.credit, link: safe(p.page) } }); }
    return { list: out.filter(p => !lost.has(p.url)), site, host: site ? new URL(site).hostname.replace(/^www\./, '') : '', branch: +m.shops > 1 };
  }

  return { BOROUGHS, more, fold, plain, cap, num, many, KIND, kindOf, cuisineOf, street, corner, near, placeOf, glance, room, orderOf, knownOf, sinceOf, tidy, wordsOf, meant, found, hit, parts, answers, proof, around, trainOf, SORT_IDS, TRAITS, hoursOf, hoodOf, areaOf, isBoro, the, inn, minutes, far, stationOf, openNow, week, FEAT, has, safe, instagram, website, closed, photosOf, lost };
})();
