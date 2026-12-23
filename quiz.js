/* The quiz: five questions, one tap each, and it ends on one cafe with a true reason. See "The quiz" in SPEC.md and quiz/NOTES.md.
   Two parts. The first scores and explains, and touches no page. The second asks, and leaves the map to Atlas and the cafe's own page to window.Page. */
window.Quiz = (() => {
  'use strict';

  /* ================================================================ part 1: matching
     Every answer is a short list of clues: [points, does this cafe have it?, how to say so]. The same clue that earns the points gives the
     reason, so a reason cannot be claimed that the data does not hold. Nothing known earns nothing and costs nothing. */
  const MORE = window.MORE || {}, DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const miles = Core.miles, minutes = window.Words.minutes; // on foot, as the page counts it

  /* ---------------------------------------------------------------- hours. The checked line on a pick wins; OpenStreetMap's only stand in when there is none.
     A week is seven lists of [from, to] in minutes, Sunday first; to runs past 1440 after midnight. null: not known */
  const RANGE = /^(\d{1,2})(?::(\d\d))?(am|pm)?(?:-|to)(\d{1,2})(?::(\d\d))?(am|pm)$/;
  const clock = (h, m, half) => (h % 12 + (half === 'pm' ? 12 : 0)) * 60 + +(m || 0);
  function readHours(line) {
    if (/posted for/i.test(line)) return null; // a notice for some weeks only
    const week = DAYS.map(() => null), all = [0, 1, 2, 3, 4, 5, 6];
    const text = line.toLowerCase().replace(/\d+pm \((\d+pm) in winter\)/, '$1').replace(/\([^)]*\)/g, ' ').replace(/midnight/g, '12am').replace(/noon/g, '12pm').replace(/\bdaily\b/g, 'sun-sat').replace(/\bweekdays\b/g, 'mon-fri').replace(/\bweekends\b/g, 'sat-sun').replace(/\s*(?:-|\bto\b)\s*/g, '-');
    for (const part of text.split(';')) {
      if (/^\s*(lunch|kitchen)\b/.test(part) || /\b(dec|jan|nov)\b/.test(part)) continue;
      let days = [], used = false, shut = false;
      for (const w of part.split(/[\s,]+/)) {
        const d = /^(sun|mon|tue|wed|thu|fri|sat)[a-z]*(?:-(sun|mon|tue|wed|thu|fri|sat)[a-z]*)?$/.exec(w);
        if (d) { if (used) { days = []; used = false; } const a = DAYS.indexOf(d[1]), b = d[2] ? DAYS.indexOf(d[2]) : a, run = d[2] === 'sat' && a === 0 ? all : []; if (!run.length) for (let i = a; ; i = (i + 1) % 7) { run.push(i); if (i === b) break; } days.push(...run); if (shut) run.forEach(i => { week[i] = []; }); continue; }
        if (w === 'closed') { if (days.length && !used) { days.forEach(i => { week[i] = []; }); used = true; } else { shut = true; days = []; } continue; }
        const r = RANGE.exec(w), until = /^until-?$/.test(w); if (until) { used = 'until'; continue; }
        if (r) { const to = clock(r[4], r[5], r[6]); let from = clock(r[1], r[2], r[3] || r[6]); if (!r[3] && from >= to) from = clock(r[1], r[2], 'am'); days.forEach(i => { (week[i] ||= []).push([from, to > from ? to : to + 1440]); }); used = true; shut = false; continue; }
        const t = /^(\d{1,2})(?::(\d\d))?(am|pm)$/.exec(w); if (t && used === 'until') { const to = clock(t[1], t[2], t[3]); days.forEach(i => { if (week[i]?.length) week[i].at(-1)[1] = to; }); used = true; }
      }
    }
    return week.some(d => d?.length) ? week.map(d => d || []) : null;
  }
  const OSM = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const readOsm = h => OSM.map(d => (h[d] || '').split(',').map(s => /^(\d\d):(\d\d)-(\d\d):(\d\d)$/.exec(s.trim())).filter(Boolean).map(([, a, b, c, e]) => { const f = a * 60 + +b, t = c * 60 + +e; return [f, t > f ? t : t + 1440]; }));
  const say = m => { m = (m % 1440 + 1440) % 1440; if (!m) return 'midnight'; if (m === 720) return 'noon'; const h = Math.floor(m / 60); return (h % 12 || 12) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
  const zone = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  function nowNY() { const p = Object.fromEntries(zone.formatToParts(new Date()).map(x => [x.type, x.value])); return { day: DAYS.indexOf(p.weekday.toLowerCase()), min: +p.hour * 60 + +p.minute, holiday: +p.month === 12 && +p.day > 23 || +p.month === 1 && +p.day < 2 }; }

  /* ---------------------------------------------------------------- what is known about one cafe, laid out once */
  const word = (text, re) => re.exec(text)?.[1]?.toLowerCase() || '';
  const SWEET = /\b(croissants?|doughnuts?|babka|cannol[io]|pie(?! crust)|cakes?|cookies?|buns?|brownies?|tarts?|kouign amann|strudel|sfogliatell[ae]|baklava|conchas?|scones?|rugelach|torte|mochi|cruffins?|linzer|cheesecake|cronut|hodduk|tteok|shaved ice|sundae|affogato|pastry|pastries|creme brulee|mousse cake|crepe)\b/i;
  const PLATE = /\b(sandwich(?:es)?|sando|bento|burritos?|spaghetti|toast|banh mi(?: chao)?|nasi lemak|empanadas?|borek|wrap|salad|rice box|spinach pie|onigiri|boureka|patty|BEC|saltfish|focaccia|pancakes|bread, butter and eggs|egg and cheese|brunch|samosa)\b/;
  const TEA = /\b(matcha|chai|chiya|oolong|hojicha|butter tea|green tea|milk tea|earl grey|afternoon tea|tea)\b/i;
  const know = c => {
    const m = MORE[c.id] || {}, p = m.place || {}, kind = window.Site?.kindOf?.(c) ?? m.kind ?? null, seats = String(p.seats || ''), look = [p.line, p.setting, seats].filter(Boolean).join('. ');
    const week = c.hours ? readHours(c.hours) : m.hours ? readOsm(m.hours) : null, spans = week ? week.flatMap(d => d.length ? [[Math.min(...d.map(s => s[0])), Math.max(...d.map(s => s[1]))]] : []) : [];
    return { c, m, p, kind, seats, look, week, cats: c.cats, feat: c.feat, order: c.order || '', best: c.best_time || '', text: look + '. ' + (c.known || ''),
      none: /^(none|no seats)/.test(seats) || /\bno seats\b|nowhere to sit/i.test(look), from: spans.length ? [Math.min(...spans.map(o => o[0])), Math.max(...spans.map(o => o[0]))] : null, to: spans.length ? [Math.min(...spans.map(o => o[1])), Math.max(...spans.map(o => o[1]))] : null,
      shut: week ? week.flatMap((d, i) => d.length ? [] : [i]) : [], at: station(c) };
  };
  function station(c) {
    const st = window.Words.stationOf(c); return st && { name: st.name, lines: st.lines.split(' ').filter(Boolean), minutes: st.minutes };
  }
  const DAY = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
  const closedOn = k => k.shut.length && k.shut.length < 3 ? ', closed ' + k.shut.map(d => DAY[d]).join(' and ') : '';
  const hoursLine = (k, when) => (k.c.hours ? 'Open ' : 'Listed as open ') + when + '.'; // "Listed": from OpenStreetMap, not checked with the cafe
  // whether it is open at a moment, and until when
  function openAt(k, t) {
    if (!k.week) return null; const spans = [...k.week[t.day], ...k.week[(t.day + 6) % 7].map(([a, b]) => [a - 1440, b - 1440])].filter(([a, b]) => a <= t.min && t.min < b);
    return spans.length ? Math.max(...spans.map(s => s[1])) - t.min : 0;
  }

  /* ---------------------------------------------------------------- the clues */
  const cat = (k, ...list) => list.some(x => k.cats.includes(x)), first = (k, ...list) => list.includes(k.cats[0]), kind = (k, ...list) => list.includes(k.kind), f = (k, x) => k.feat.includes(x);
  const small = k => /^(tiny|small)$/.test(k.p.size || ''), noRoom = k => k.p.size === 'counter' || k.none;
  const BUSY = /\b(busy|packed(?! with)|crowded(?! with)|crowds?|lively|buzzy|noisy|loud|sociable|always full|often full|fills up|fills early)\b/i;
  const WORLD = ['mideast', 'mediterranean', 'latin', 'african', 'seasia', 'southasia', 'korean', 'chinese', 'nordic', 'easteuro', 'aussie', 'japanese'];
  const YES = () => '', toOrder = k => `The thing to order: ${low(k.order)}.`, bestTime = k => `Best time: ${low(k.best.split(/[;.]/)[0])}.`;
  const yard = k => /\bgarden|backyard|\bpatio/i.test(k.look.replace(/rock garden/i, '')), sayYard = k => /garden/i.test(k.look) ? 'There is a garden.' : /patio/i.test(k.look) ? 'There is a patio.' : 'There is a backyard.';
  const CLUES = {
    want: {
      coffee: [[3, k => first(k, 'specialty')], [2, k => cat(k, 'specialty') && !first(k, 'specialty'), () => 'The coffee is taken seriously.'], [1.2, k => !cat(k, 'specialty') && /very good coffee|good espresso|espresso stop|single-origin|single origins|roasters?\b|grader|\b(Sey|Wonderstate|George Howell|Counter Culture) coffee|coffee from|own coffee|house-roasted/i.test(k.c.known + ' ' + (k.c.why || ''))], [1, k => kind(k, 'espresso', 'roastery')], [.8, k => f(k, 'roasts'), () => 'It roasts its own beans.']],
      tea: [[3, k => first(k, 'tea')], [2.4, k => cat(k, 'tea') && !first(k, 'tea')], [1, k => kind(k, 'tearoom')], [1.6, k => TEA.test(k.order), k => kind(k, 'tearoom') ? '' : toOrder(k)], [.5, k => cat(k, 'japanese', 'southasia')]],
      sweet: [[2.4, k => first(k, 'dessert', 'french')], [1.6, k => cat(k, 'dessert', 'french') && !first(k, 'dessert', 'french')], [1.2, k => kind(k, 'bakery', 'pastry', 'doughnut')], [1, k => SWEET.test(k.order.replace('spinach pie', '')) && !kind(k, 'bakery', 'pastry', 'doughnut'), toOrder]],
      plate: [[2.6, k => kind(k, 'kitchen', 'luncheonette')], [2, k => PLATE.test(k.order), toOrder], [.9, k => cat(k, ...WORLD)]],
      story: [[2.4, k => kind(k, 'bookshop', 'gamecafe', 'musicspot', 'coffeehouse', 'luncheonette', 'commons')], [2, k => first(k, 'books', 'games', 'music', 'art', 'hobby', 'oldschool', 'community')], [1.1, k => cat(k, 'books', 'games', 'music', 'art', 'hobby', 'oldschool') && !first(k, 'books', 'games', 'music', 'art', 'hobby', 'oldschool')], [1.4, k => k.c.since && k.c.since < 1990, k => `Open since ${k.c.since}.`]]
    },
    who: {
      solo: [[1.4, k => /stool|counter|window (bar|seat)|cushions|places to perch/i.test(k.seats) && !k.none, k => `Seats for one: ${k.seats}.`], [1.4, k => /sit and read|people read|people reading|quiet reading|without a phone/i.test(k.look + k.c.known + k.best), () => 'People come here to read.'], [1, k => cat(k, 'books') && !/sit and read|people read|people reading|quiet reading/i.test(k.look + k.c.known + k.best), () => 'You will be among books.'],
        [.9, k => f(k, 'nolaptop'), () => 'No laptops, so bring a book.'], [.7, k => /^(quiet|easy)$/.test(k.p.sound || '')], [.5, k => small(k)], [.5, k => noRoom(k)], [-1, k => kind(k, 'gamecafe')], [-.6, k => k.p.size === 'large']],
      date: [[1.5, k => /^(dim|soft)$/.test(k.p.light || ''), k => k.p.light === 'dim' ? 'The light is low.' : 'The light is soft.'], [1.4, k => f(k, 'alcohol'), () => 'They pour something stronger, if it goes well.'], [1.1, k => /ornate|chandelier|velvet|stained glass|marble|fairy lights|fireplace|paintings|tin ceiling|tatami|bamboo|brass|gallery/i.test(k.p.setting || ''), k => `The room: ${k.p.setting}.`],
        [.9, yard, sayYard], [.6, k => /\b(cozy|snug|hushed|peaceful)\b/i.test(k.look), k => `It is ${word(k.look, /\b(cozy|snug|hushed|peaceful)\b/i)}.`], [.5, k => k.p.sound === 'quiet'], [.5, k => k.p.stay === 'linger'], [-2, noRoom], [-1, k => k.p.sound === 'loud'], [-.8, k => k.p.stay === 'quick']],
      friends: [[2, k => k.p.size === 'large', () => 'There is room for all of you.'], [1.6, k => /plenty|booths|shared|communal|about (12|two dozen|65)|up to 35|picnic|table service/i.test(k.seats), k => `Seats: ${k.seats}.`], [1.8, k => cat(k, 'games'), () => 'There are games to fight over.'], [.9, k => f(k, 'outdoor'), () => 'There are seats outside, weather permitting.'], [.7, k => f(k, 'alcohol'), () => 'There is something stronger than coffee, too.'], [.5, k => /^(lively|loud|easy)$/.test(k.p.sound || '')],
        [-1.6, k => k.p.size === 'tiny'], [-1.6, noRoom], [-.5, k => k.p.sound === 'quiet']],
      laptop: [[3.4, k => f(k, 'laptop') || k.p.stay === 'work', () => 'Laptops are fine.'], [1.2, k => /^yes$/i.test(String(k.m.wifi || '')) && !f(k, 'nolaptop'), () => 'There is wifi.'], [.6, k => k.p.size === 'large' || /plenty|shared|communal|about (12|two dozen)/i.test(k.seats), k => k.seats ? `Seats: ${k.seats}.` : 'It is a big room.'], [-6, k => f(k, 'nolaptop') || /laptop-free|no laptops|no-wifi/i.test(k.text)], [-3, noRoom], [-1.2, k => k.p.stay === 'quick'], [-.8, k => k.p.size === 'tiny'], [-.8, k => k.p.sound === 'loud' || /for a chat than for work|few plugs/.test(k.look)]]
    },
    room: {
      quiet: [[2.4, k => k.p.sound === 'quiet'], [1.4, k => k.p.sound === 'easy'], [1.2, k => /\b(calm|hushed|peaceful)\b/i.test(k.look) && !k.p.sound, k => `It is ${word(k.look, /\b(calm|hushed|peaceful)\b/i)}.`], [1, small], [-2.6, k => /^(lively|loud)$/.test(k.p.sound || '')], [-1, k => BUSY.test(k.p.line || '')], [-.8, k => k.p.size === 'large'], [-1, k => kind(k, 'gamecafe', 'musicspot') && k.p.sound !== 'easy']],
      lively: [[2.4, k => /^(lively|loud)$/.test(k.p.sound || '')], [1.9, k => BUSY.test([k.p.line, k.best, k.c.known].join('. ')) && !/^(lively|loud)$/.test(k.p.sound || ''), k => 'It gets busy.'], [1.2, k => kind(k, 'musicspot') || cat(k, 'music'), () => 'Music is part of the place.'], [1.2, k => kind(k, 'gamecafe'), () => 'Someone is always about to win.'], [.6, k => k.p.size === 'large'], [-1.5, noRoom], [-2.6, k => k.p.sound === 'quiet'], [-1.2, k => k.p.sound === 'easy' || /\b(calm|hushed|peaceful)\b/i.test(k.look)]],
      linger: [[2.4, k => k.p.stay === 'linger', () => 'People stay a while.'], [1.1, k => k.p.stay === 'work', () => 'People settle in here.'], [1.2, k => /armchair|lounge|couch|cushioned bench|sit-down|comfortable/i.test(k.look) && !/^(linger|work)$/.test(k.p.stay || ''), k => k.seats ? `Seats: ${k.seats}.` : 'You can sit down properly.'], [.8, yard, sayYard], [.6, k => k.p.size === 'large' || /plenty|tables, with table service/i.test(k.seats)], [.6, k => kind(k, 'tearoom', 'bookshop', 'coffeehouse')], [-2.6, k => k.p.stay === 'quick'], [-2.4, noRoom], [-1, k => kind(k, 'takeout')]],
      quick: [[2.4, k => k.p.stay === 'quick', () => 'It is made for a quick stop.'], [1.6, k => k.none, () => 'There are no seats inside, which settles it.'], [1.4, k => k.p.size === 'counter' && !k.none, () => 'It is a counter more than a room.'], [1, k => kind(k, 'takeout') && k.p.stay !== 'quick', () => 'Takeout is what it does.'], [.5, k => kind(k, 'bakery', 'doughnut', 'espresso', 'pastry')], [.4, small], [-2, k => /^(linger|work)$/.test(k.p.stay || '')], [-1, k => k.p.size === 'large' || kind(k, 'tearoom', 'gamecafe')]]
    },
    when: {
      now: [], // filled in at the moment it is asked, see clockClues
      morning: [[1.8, k => k.from && k.from[1] <= 540, k => hoursLine(k, `by ${say(k.from[1])}${closedOn(k)}`)], [1.2, k => /^(a |any |early in the )?((sun|satur|week)day |weekend )?mornings?\b|^early\b|^near opening|^from 8am|^before 8am/i.test(k.best) && !/^early (or late )?(evening|lunch|afternoon)/i.test(k.best) && !(k.from && k.from[1] > 660), bestTime], [-3, k => k.from && k.from[1] > 660], [-1, k => k.from && k.from[1] > 570 && k.from[1] <= 660]],
      afternoon: [[1.8, k => k.to && k.to[0] >= 1020 && k.from[1] <= 840, k => hoursLine(k, `until ${k.to[0] === k.to[1] ? '' : 'at least '}${say(k.to[0])}${closedOn(k)}`)], [1.2, k => /afternoon/i.test(k.best.split(/[;.]/)[0]) && !/by mid-afternoon/i.test(k.best), bestTime], [-2.6, k => k.to && k.to[0] <= 930], [-1, k => /sells? out by|before it sells out|tarts can sell out/i.test(k.best + k.c.known)]],
      late: [[3.2, k => k.to && k.to[0] >= 1260, k => hoursLine(k, `until ${k.to[0] === k.to[1] ? '' : 'at least '}${say(k.to[0])}${closedOn(k)}`)], [2.3, k => k.to && k.to[0] < 1260 && k.to[1] >= 1260, k => lateDays(k)], [3, k => !k.to && f(k, 'late'), () => 'It stays open late.'], [.6, k => /\bevening|after dinner|after dark/i.test(k.best)], [-5, k => k.to && k.to[1] < 1200], [-3, k => k.to && k.to[1] >= 1200 && k.to[1] < 1260]]
    }
  };
  function lateDays(k) {
    const on = k.week.map(d => Math.max(0, ...d.map(s => s[1]))), days = [1, 2, 3, 4, 5, 6, 0].filter(d => on[d] >= 1260), until = Math.min(...days.map(d => on[d])), names = days.map(d => DAY[d]);
    return hoursLine(k, `until ${say(until)}${days.some(d => on[d] !== until) ? ' or later' : ''} on ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0]}`);
  }
  const clockClues = t => { const left = k => openAt(k, t), night = t.min >= 1260 || t.min < 360;
    return [[2.4, k => left(k) >= 45, k => hoursLine(k, `now, until ${say(t.min + left(k))}`)], [-1, k => { const x = left(k); return x > 0 && x < 45; }], [-6, k => left(k) === 0], [night ? 2 : 0, k => left(k) === null && f(k, 'late'), () => 'It stays open late.'], [-1.5, k => night && left(k) === null && !f(k, 'late')]]; };
  // an order used inside a sentence: its first letter goes small unless it is a name
  const NAMES = /^(Cronut|Kyoto|Phoenix|Viennese|Nicaraguan|Einsp|Kashmiri|Ethiopian|Coke|DKA|New School|Nightingale|Mary|Rocket|Sey|Boston|Saturday|Sunday|Friday|Wed|Portuguese|Kataifi|Ovaltine|Vietnamese|Golden Lava|Nasi|Too Much|Saffron Shah|The |Black Forest|Spiced Moroccan|Haitian|Plantain|[A-Z][a-z]+ [A-Z])/;
  const low = s => (NAMES.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1)).replace(/\.$/, '');

  /* ---------------------------------------------------------------- scores */
  const WHERE = ['any', 'manhattan', 'brooklyn', 'queens', 'bronx', 'near'], ORDER = ['want', 'who', 'room', 'when'], BORO = { manhattan: 'Manhattan', brooklyn: 'Brooklyn', queens: 'Queens', bronx: 'Bronx' };
  const WEIGHT = { want: 1.4, who: 1.15, room: 1.2, when: 1 };
  let K = null, base, points, lean, moment = null, pools;
  // the clock stands still from the first question to the last, so what is lit never changes behind your back
  function learn(t = nowNY()) {
    if (!K) { K = CAFES.map(know); K.forEach((k, i) => { k.i = i; }); pools = WHERE.slice(0, 5).map(w => K.filter(k => !BORO[w] || k.c.boro === BORO[w]).map(k => k.i));
      // between equals: better praised, better checked, and a little less famous
      base = Float64Array.from(K, ({ c }) => .12 * Math.min(4, c.praise?.length || 0) + (c.confidence === 'high' ? .15 : 0) + (c.score ? Math.max(-.4, Math.min(.4, (c.score - 4.3) * .6)) : 0) - .07 * Math.log10(1 + (c.votes || 0)));
      points = {}; for (const q of ORDER) { points[q] = {}; for (const a in CLUES[q]) if (a !== 'now') points[q][a] = tally(q, a); }
      // in and out: whoever comes along, nobody minds that there is nowhere to sit
      points.dash = {}; for (const a in CLUES.who) points.dash[a] = a === 'laptop' ? points.who[a] : points.who[a].map(x => Math.max(0, x) * .4); }
    if (!moment || t.day !== moment.day || Math.abs(t.min - moment.min) > 14) { moment = t; CLUES.when.now = clockClues(t); points.when.now = tally('when', 'now'); lean = even(); }
  }
  // more proof of the same thing counts up to a limit; a cafe with nothing at all to do with what you came for steps back
  const tally = (q, a) => Float64Array.from(K, k => { const x = CLUES[q][a].reduce((s, [n, has]) => s + (n && has(k) ? n : 0), 0); return WEIGHT[q] * (q === 'want' ? x < 1 ? -1.5 : x < 2 ? x - 1.4 : Math.min(3.2, x) : Math.min(3.6, x)); }), all = q => Object.keys(points[q]);
  const who = a => (a.room === 'quick' ? points.dash : points.who)[a.who];
  function sums(a) { const n = K.length, out = new Float64Array(n), A = points.want[a.want], B = who(a), C = points.room[a.room], D = points.when[a.when]; for (let i = 0; i < n; i++) out[i] = A[i] + B[i] + C[i] + D[i] + base[i]; return out; }
  const every = (a, then) => { for (const want of a.want ? [a.want] : all('want')) for (const w of a.who ? [a.who] : all('who')) for (const room of a.room ? [a.room] : all('room')) for (const when of a.when ? [a.when] : all('when')) then({ want, who: w, room, when }); };
  /* Some cafes have a lot written about them and would win far too often. So every set of answers is played through once, and a cafe that keeps
     winning gives up a little, one that never does gains a little. The limits are small, so this only decides between places that fit about as well. */
  function even() {
    const n = K.length, b = new Float64Array(n), sets = []; every({}, a => sets.push(sums(a)));
    for (let round = 0; round < 40; round++) {
      const wins = new Float64Array(n), step = .22 * (1 - round / 48);
      for (const s of sets) for (const pool of pools) { let best = pool[0], top = -99; for (const i of pool) { const x = s[i] + b[i]; if (x > top) { top = x; best = i; } } wins[best]++; }
      for (let i = 0; i < n; i++) { const share = wins[i] * n / (sets.length * pools.length); b[i] = Math.max(-1.8, Math.min(.9, b[i] + (share > 1.6 ? -step * Math.min(2, share / 3) : share < .5 ? step * .5 : 0))); }
    }
    return b;
  }
  const inside = (where, me) => { if (where !== 'near' || !me) return K.filter(k => !BORO[where] || k.c.boro === BORO[where]);
    const by = K.map(k => [miles(k.c, me), k]).sort((a, b) => a[0] - b[0]), close = by.filter(x => x[0] <= 25 / 26); return (close.length > 2 ? close : by.slice(0, 5)).map(x => x[1]); };
  // best first, for a full set of answers {want, who, room, when, where}. Near you, every few minutes on foot weigh a little too
  const ranked = (a, me) => { const s = sums(a); return inside(a.where, me).map(k => [s[k.i] + lean[k.i] - (a.where === 'near' && me ? miles(k.c, me) * .8 : 0), k]).sort((x, y) => y[0] - x[0] || x[1].c.name.localeCompare(y[1].c.name)).map(x => x[1]); };
  // the cafes the remaining answers can still lead to: the dots that stay lit
  function still(a) {
    if (!a.want) return K.map(k => k.c.id); const out = new Set();
    every(a, full => { const s = sums(full); for (const pool of pools) { let best = pool[0]; for (const i of pool) if (s[i] + lean[i] > s[best] + lean[best]) best = i; out.add(best); } });
    return [...out].map(i => K[i].c.id);
  }

  /* ---------------------------------------------------------------- the reason */
  const NOUN = { espresso: 'espresso bar', roastery: 'roastery with a cafe', cafe: 'neighborhood cafe', kitchen: 'breakfast and lunch spot', tearoom: 'tea room', bakery: 'bakery', pastry: 'pastry shop', doughnut: 'doughnut shop', luncheonette: 'luncheonette', coffeehouse: 'old coffeehouse', backyard: 'cafe with a yard', takeout: 'takeout spot', bookshop: 'bookshop cafe', gamecafe: 'game cafe', musicspot: 'cafe with music', commons: 'community cafe' };
  const ASKED = { coffee: 'a serious coffee', tea: 'tea', sweet: 'something sweet', plate: 'an actual meal', story: 'more than a coffee', solo: 'on your own', date: 'on a date', friends: 'with friends', laptop: 'with your laptop', quiet: 'somewhere small and quiet', lively: 'somewhere busy', linger: 'somewhere to linger', quick: 'in and out', now: 'right now', morning: 'in the morning', afternoon: 'in the afternoon', late: 'after dark' };
  const LACK = { coffee: ['its coffee', 'coffee specialist'], tea: ['tea', 'tea place'], sweet: ['sweets', 'pastry place'], plate: ['meals', 'place for a meal'], story: ['books, games or records', 'place like that'] };
  const THE = /^(Bronx|East Village|West Village|Lower East Side|Upper East Side|Upper West Side|Financial District|Flatiron District)$/, HOOD = { 'Bedford-Stuyvesant': 'Bed-Stuy' };
  const area = c => { const h = HOOD[c.hood] || c.hood || c.boro; return (/ Side$/.test(h) ? 'on ' : 'in ') + (THE.test(h) ? 'the ' : '') + h; };
  const listed = (x, last) => x.length > 1 ? x.slice(0, -1).join(', ') + ' ' + last + ' ' + x.at(-1) : x[0];
  const train = s => s.lines.length && s.lines.length < 5 ? `the ${listed(s.lines, 'or')} at ${s.name}` : s.name;
  // do the facts bear this answer out? Leanings such as "it is a bakery, so probably quick" help choose, but are too thin to be said
  const bears = (k, q, a) => { const won = CLUES[q][a[q]].filter(([n, has]) => n > 0 && has(k)).reduce((s, x) => s + x[0], 0); return won >= 1 && points[q][a[q]][k.i] > 0; };
  // {asked: [answers the facts bear out], text, catch}: plain sentences, every one of them from a clue that is there
  function reason(k, a, me) {
    const hits = Object.fromEntries(ORDER.map(q => [q, CLUES[q][a[q]].filter(([n, has]) => n > 0 && has(k)).sort((x, y) => y[0] - x[0])])), met = ORDER.filter(q => bears(k, q, a));
    const adj = []; if (small(k) || k.p.size === 'large') adj.push(k.p.size === 'large' ? 'big' : k.p.size); const loud = { quiet: 'quiet', easy: 'calm', lively: 'lively', loud: 'loud' }[k.p.sound]; if (loud) adj.push(loud); else if (k.p.light === 'bright') adj.push('bright');
    const noun = NOUN[k.kind] || 'cafe', head = [...adj, noun].join(', ').replace(', ' + noun, ' ' + noun), an = /^[aeiou]/.test(head) ? 'an' : 'a';
    const walk = a.where === 'near' && me ? `, ${minutes(miles(k.c, me))} min on foot` : k.at ? `, ${k.at.minutes} min from ${train(k.at)}` : '';
    // one sentence each for who, the room and the hour, then for what you came for; never the same thing twice
    const said = new Set(), lines = []; for (const q of ['who', 'room', 'when', 'want']) { if (!met.includes(q) || (q === 'want' && lines.length > 2)) continue; const s = hits[q].map(x => (x[2] || YES)(k)).find(x => x && !said.has(x) && !(x.startsWith('Seats') && [...said].some(y => y.startsWith('Seats')))); if (s) { said.add(s); lines.push([q, s]); } }
    const order = ['want', 'who', 'room', 'when']; lines.sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0]));
    if (!lines.length) lines.push(['', k.p.line ? k.p.line + '.' : toOrder(k)]);
    const [w, who, room, when] = order.map(q => met.includes(q) ? ASKED[a[q]] : '');
    return { met, asked: `You wanted ${w || ASKED[a.want]}${who ? ' ' + who : ''}${room ? ', ' + room : ''}${when ? (room ? ', ' : ' ') + when : ''}.`, text: `This is ${an} ${head} ${area(k.c)}${walk}. ${lines.map(x => x[1]).join(' ')}`.trim(), catch: catches(k, a) };
  }
  function catches(k, a) {
    const no = (q, x) => a[q] === x, t = moment;
    if (!bears(k, 'want', a)) return inside(a.where).some(o => bears(o, 'want', a)) ? `The catch: we do not know it for ${LACK[a.want][0]}.` : `We know no real ${LACK[a.want][1]} in ${a.where === 'bronx' ? 'the Bronx' : BORO[a.where]} yet. This comes closest.`;
    if (no('who', 'laptop') && f(k, 'nolaptop')) return 'The catch: no laptops.';
    if (no('when', 'now')) { const left = openAt(k, t); if (left === 0) return 'The catch: it is closed right now.'; if (left && left < 45) return `The catch: it closes at ${say(t.min + left)}.`; if (left === null) return 'We do not have its hours, so check before you go.'; if (t.holiday) return 'Holiday hours may differ.'; }
    if (no('when', 'late') && k.to && k.to[1] < 1260) return `The catch: it closes at ${say(k.to[1])}.`;
    if (no('when', 'late') && !k.to && !f(k, 'late')) return 'We do not know how late it stays open, so check first.';
    if (no('when', 'afternoon') && k.to && k.to[0] <= 930) return `The catch: it can close as early as ${say(k.to[0])}.`;
    if (no('when', 'morning') && k.from && k.from[1] > 570) return `The catch: it may not open until ${say(k.from[1])}.`;
    if (no('room', 'quiet') && /^(lively|loud)$/.test(k.p.sound || '')) return 'The catch: it is not quiet.';
    if ((no('room', 'linger') || (!no('room', 'quick') && (no('who', 'friends') || no('who', 'date')))) && k.none) return 'The catch: there is nowhere to sit inside.';
    if (!no('room', 'quick') && (no('who', 'friends') || no('who', 'laptop')) && (k.p.size === 'tiny' || k.p.size === 'counter')) return 'The catch: there is not much room.';
    if (no('room', 'lively') && k.p.sound === 'quiet') return 'The catch: it is a quiet one.';
    return f(k, 'cashonly') ? 'Bring cash.' : '';
  }
  const brain = { CLUES, WHERE, ORDER, learn, ranked, still, reason, readHours, say, openAt, know: id => K.find(k => k.c.id === id), get all() { return K; }, points: () => points, sums, bears };
  if (!document.body) return { brain }; // the test walks the first part alone

  /* ================================================================ part 2: asking */
  const { T, E, icon } = Site, calm = () => Site.still(), $ = (q, el = document) => el.querySelector(q), wait = ms => new Promise(r => setTimeout(r, calm() ? 0 : ms));
  const el = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const k in props) if (props[k] != null && props[k] !== false) k === 'html' ? n.innerHTML = props[k] : k.startsWith('on') ? n[k] = props[k] : n.setAttribute(k, props[k] === true ? '' : props[k]); n.append(...kids.flat().filter(x => x != null && x !== false)); return n; }; // words go in as text; html is only ever a drawing from here or types.js

  /* ---------------------------------------------------------------- the few drawings the answers need, on the same 24 x 24 field as every other symbol:
     who is coming, the room seen from above, and the time on a station clock */
  const svg = inner => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${inner}</svg>`;
  const person = (x, y = 0) => `<circle cx="${x}" cy="${5.2 + y}" r="3"/><path d="M${x - 3.6} ${12.6 + y}a3 3 0 0 1 3-3h1.200a3 3 0 0 1 3 3V${21.4 + y}h-7.200z"/>`;
  const dots = list => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9"/>`).join('');
  const wall = (a, b, door = '') => `<path fill="none" stroke="currentColor" stroke-width="2.4" d="${door || `M${a} ${a}H${b}V${b}H${a}z`}"/>`;
  const dial = (min, night) => { const turn = (part, len) => { const a = part * Math.PI * 2; return `M12 12L${(12 + Math.sin(a) * len).toFixed(2)} ${(12 - Math.cos(a) * len).toFixed(2)}`; };
    return `<circle cx="12" cy="12" r="10" ${night ? '' : 'fill="none"'} stroke="currentColor" stroke-width="2.200"/><path fill="none" stroke="${night ? 'var(--under, #fff)' : 'currentColor'}" stroke-width="2.200" stroke-linecap="round" d="${turn(min % 720 / 720, 4.6)}${turn(min % 60 / 60, 7)}"/>`; };
  const DRAWN = {
    solo: svg(person(12)), date: svg(person(7) + person(17)), friends: svg(`<g transform="translate(0 .2)">${person(4)}${person(12)}${person(20)}</g>`), laptop: icon('laptop'),
    quiet: svg(wall(5, 19) + dots([[12, 12]])), lively: svg(wall(2, 22) + dots([[7, 7], [12.2, 6.6], [17, 7.4], [6.800, 12.400], [12, 11.800], [17.200, 12.600], [7.400, 17.200], [12.400, 17], [17, 17.400]])),
    linger: svg(wall(2, 22) + '<circle cx="12" cy="12" r="3.600"/>' + dots([[6.600, 12], [17.400, 12]])), quick: svg(wall(0, 0, 'M9 2.200H21.800V21.800H9') + '<path fill="none" stroke="currentColor" stroke-width="2.400" d="M1 8.500h12.500M10 5l3.600 3.500L10 12M14.500 15.500H2M5.500 12l-3.600 3.500L5.500 19"/>'),
    now: () => svg(dial(nowNY().min)), morning: svg(dial(480)), afternoon: svg(dial(900)), late: svg(dial(1260, true)), near: icon('near'), any: icon('train')
  };

  /* ---------------------------------------------------------------- the questions: [answer, line under it] */
  const ASK = [
    { q: 'want', ask: 'What are you after?', a: { coffee: ['A serious coffee', 'Somebody here owns a scale'], tea: ['Tea', 'Or matcha, or chai'], sweet: ['Something sweet', 'Cake, croissants, doughnuts, pie'], plate: ['An actual meal', 'Breakfast or lunch, from all over'], story: ['More than a coffee', 'Books, records, games, old rooms'] } },
    { q: 'who', ask: 'Who is coming?', a: { solo: ['Just me', 'Table for one, no explaining'], date: ['A date', 'It should look like you tried'], friends: ['A few friends', 'We need chairs'], laptop: ['My laptop', 'It has work to do'] } },
    { q: 'room', ask: 'Picture the room.', a: { quiet: ['Small and quiet', 'You can hear the spoons'], lively: ['Busy', 'The good kind of loud'], linger: ['Somewhere to linger', 'Nobody is eyeing your table'], quick: ['In and out', 'I will eat it on the sidewalk'] } },
    { q: 'when', ask: 'When are you going?', a: { now: ['Right now', ''], morning: ['In the morning', 'Before things sell out'], afternoon: ['In the afternoon', 'Around three, when you fade'], late: ['After dark', 'Nine o’clock or so'] } },
    { q: 'where', ask: 'How far will you go?', a: { near: ['Near me', '25 minutes on foot, tops'], any: ['Anywhere', 'I will take the train'], manhattan: ['Manhattan'], brooklyn: ['Brooklyn'], queens: ['Queens'], bronx: ['The Bronx'] } }
  ];
  const TINT = { coffee: 'coffee', tea: 'tea', sweet: 'sweet', plate: 'world', story: 'todo' }; // the colour that takes the stage with each wish

  /* ---------------------------------------------------------------- where we are: the answers live in the address, ?quiz=tea.solo.quiet, and the cafe in its #id. Your location never does */
  let on = false, a = {}, me = null, list = [], ended = null, busy = 0, box, sheet, end, tail = null, status, before = null, deep = 0; const offered = new Set(); // deep: how many steps of the browser's history are ours
  const count = x => ASK.findIndex(q => !x[q.q]) < 0 ? 5 : ASK.findIndex(q => !x[q.q]);
  const read = (p = new URLSearchParams(location.search).get('quiz')) => { if (p == null) return null; const x = {}; for (const [i, v] of p.split('.').entries()) { if (!ASK[i] || !Object.hasOwn(ASK[i].a, v)) break; x[ASK[i].q] = v; } return x; };
  function url(x, hash) { const p = new URLSearchParams(location.search); if (x) p.set('quiz', ASK.map(q => x[q.q]).filter(Boolean).join('.')); else p.delete('quiz'); const t = p.toString(); return location.pathname + (t ? '?' + t : '') + (hash == null ? location.hash : hash && '#' + hash); }
  const cafeInHash = () => { let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* not ours */ } return id && K.find(k => k.c.id === id) || null; };
  const page = () => window.Page || {}, openCafe = (id, from) => page().show ? page().show(id, { from }) : window.PROTO?.open ? window.PROTO.open(id) : void (location.hash = id);
  const wide = matchMedia('(min-width: 900px)');
  const push = (...x) => History.prototype.pushState.apply(history, x), swap = (...x) => History.prototype.replaceState.apply(history, x); // our own steps, unseen by the watch below

  /* ---------------------------------------------------------------- the map */
  function light(ids, extra = {}) {
    if (!window.Atlas) return Promise.resolve(); const type = TINT[a.want] || null;
    return Promise.resolve(Atlas.lit ? Atlas.lit(ids, { type, near: a.where === 'near' ? me : null, ...extra }) : ids && Atlas.show({ results: ids, top: [], saved: window.Core?.saved.all || new Set(), type, others: false, found: [], frame: ids.length < K.length, origin: null }));
  }
  // on a phone the questions cover the lower part of the map: say how much, so the dots gather above them
  function clear(n = sheet) { const map = $('#map'); if (!wide.matches && on && map && (!ended || n === end)) window.Atlas?.padding?.({ top: 0, right: 0, bottom: Math.max(0, map.getBoundingClientRect().bottom - innerHeight + n.offsetHeight), left: 0 }); }

  /* ---------------------------------------------------------------- one question */
  const tint = (n, id) => { for (const t of Site.TYPES) n.classList.toggle('t-' + t.id, t.id === id); };
  function tick(to) { // the number runs down while the dots go out
    const n = $('.z-n b', box), words = $('.z-n span', box); clearInterval(tick.on); const from = +n.textContent || K.length, t0 = performance.now(); words.textContent = to === 1 ? 'cafe left' : to === K.length ? 'cafes' : 'cafes left'; if (calm() || from === to) { n.textContent = to; return; }
    tick.on = setInterval(() => { const x = Math.min(1, (performance.now() - t0) / T.scene); n.textContent = Math.round(from + (to - from) * (1 - (1 - x) ** 3)); if (x === 1) clearInterval(tick.on); }, 32);
  }
  function ask(dir = 0) { // dir: 1 on, -1 back, 0 the first time
    const n = count(a), Q = ASK[Math.min(n, 4)], left = n ? still(a) : K.map(k => k.c.id), t = nowNY(); ended = null; home(); document.body.classList.remove('quiz-end'); box.classList.remove('end', 'landing'); mark(true);
    tint(box, TINT[a.want]); box.style.setProperty('--dir', dir); box.style.setProperty('--gone', Math.min(n, 4) / 4); $('.z-back', box).setAttribute('aria-label', n ? 'Back to the last question' : 'Leave the quiz');
    box.querySelectorAll('.z-line i').forEach((s, i) => { s.className = i < n ? 'done' : i === n ? 'here' : ''; });
    const h = el('h2', { tabindex: '-1', id: 'z-q' }, Q.ask), ul = el('ul', { class: 'z-answers' + (Q.q === 'where' ? ' z-where' : '') }, Object.entries(Q.a).map(([id, [label, line]], i) => answer(Q.q, id, label, id === 'now' ? `It is ${say(t.min)}${t.min >= 60 && t.min < 300 ? '. Most of the city is asleep' : ''}` : line, i)));
    const was = $('#z-q', box); was?.remove(); $('.z-sign', box).insertBefore(h, $('.z-n', box)); const body = $('.z-body', box); body.replaceChildren(ul, el('p', { class: 'z-say', id: 'z-say', role: 'alert' })); body.scrollTop = 0;
    if (dir) { box.classList.remove('turn'); void box.offsetWidth; box.classList.add('turn'); }
    tick(left.length); busy = performance.now() + (dir ? 260 : 0); h.focus({ preventScroll: true }); tell(`Question ${Math.min(n, 4) + 1} of 5. ${left.length} cafes ${n ? 'left' : 'to choose from'}.`);
    clear(); light(left, { frame: true });
  }
  function answer(q, id, label, line, i) {
    const face = () => [el('i', { html: q === 'want' ? icon('type-' + TINT[id]) : typeof DRAWN[id] === 'function' ? DRAWN[id]() : DRAWN[id] || '' }), el('span', {}, el('b', {}, label), line ? el('small', {}, line) : null)];
    const plain = q === 'where' && !line, over = el('span', { class: 'over', 'aria-hidden': 'true' }, ...(plain ? [el('span', {}, el('b', {}, label))] : face()));
    const b = el('button', { type: 'button', class: (plain ? 'plain ' : '') + (q === 'want' ? 't-' + TINT[id] : ''), 'data-a': id, 'aria-pressed': 'false' }, el('span', { class: 'face' }, ...(plain ? [el('span', {}, el('b', {}, label))] : face())), over);
    b.onclick = e => choose(q, id, b, e); return el('li', { style: `--i:${i}` }, b);
  }
  const step = to => push({ ...history.state, quiz: ++deep }, '', to);
  async function choose(q, id, b, e) {
    if (performance.now() < busy) return; busy = Infinity; const r = b.getBoundingClientRect(), x = e.detail ? e.clientX - r.left : r.width / 2, y = e.detail ? e.clientY - r.top : r.height / 2;
    b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px'); b.setAttribute('aria-pressed', 'true');
    if (id === 'near' && !me) { const p = await locate(b); if (!p || !on) { b.setAttribute('aria-pressed', 'false'); busy = 0; return; } me = p; }
    const next = { ...a, [q]: id }; if (q === 'want') { const s = $('.z-sign', box), sr = s.getBoundingClientRect(); s.style.setProperty('--x', x + r.left - sr.left + 'px'); s.style.setProperty('--y', y + r.top - sr.top + 'px'); s.style.setProperty('--far', Math.ceil(Math.hypot(sr.width, y + r.top - sr.top)) + 'px'); tint(box, TINT[id]); }
    box.classList.add('leaving'); await wait(T.quick); box.classList.remove('leaving'); if (!on) return; a = next;
    if (q === 'where') return finish(); step(url(a)); ask(1);
  }
  const SAY = { no: 'No location, no problem. Pick a borough, or anywhere.', far: 'You seem to be outside the four boroughs. Pick one, or anywhere.', wait: 'Finding you.' };
  function locate(b) {
    const p = $('#z-say', box); p.textContent = SAY.wait; b.setAttribute('aria-busy', 'true');
    return new Promise(done => { const no = why => { p.textContent = SAY[why]; b.removeAttribute('aria-busy'); done(null); }; if (!navigator.geolocation) return no('no');
      navigator.geolocation.getCurrentPosition(({ coords: c }) => { const at = { lat: c.latitude, lon: c.longitude }; if (Math.min(...K.map(k => miles(k.c, at))) > 4) return no('far'); p.textContent = ''; b.removeAttribute('aria-busy'); done(at); }, () => no('no'), { timeout: 9000, maximumAge: 3e5 }); });
  }
  const tell = t => { status.textContent = t; };

  /* ---------------------------------------------------------------- the answer. The reason is there at once; one dot is left on the map, and its page opens out of it */
  async function finish() {
    list = ranked(a, me); offered.clear(); tick(1); if (a.where === 'near' && me) window.Atlas?.you?.({ ...me, label: 'You are here', ring: true }); await reveal(list[0], true);
  }
  // on a phone the reason first stands low, under the map, so you see the last dot land; then it rises and the page comes up under it
  async function reveal(k, first) {
    const from = first ? 'Quiz' : ended?.c.name; ended = k; offered.add(k); const x = a, id = k.c.id, mine = () => on && ended === k && a === x; busy = performance.now() + 260; write(k); box.classList.toggle('landing', first && !wide.matches); if (first) { clear(end); if (wide.matches) page().panel?.('cafe', id); /* the panel widens now, with the reason, and only once */ light([id], { frame: true, last: true }); }
    await wait(first ? (wide.matches ? T.arrive : T.scene + T.change) : 0); if (!mine()) return;
    document.body.classList.add('quiz-end'); mark(false); box.classList.remove('landing'); if (cafeInHash() !== k) { const going = openCafe(id, from); settle(k); await going; deep++; } if (!mine()) return;
    if (cafeInHash() === k) swap({ ...history.state, quiz: deep }, '', url(a)); await wait(T.scene); if (mine()) { settle(k); $('h2', end).focus({ preventScroll: true }); }
  }
  function write(k) {
    const r = reason(k, a, me), i = list.indexOf(k), others = list.slice(i + 1, i + 3); home();
    box.classList.add('end'); tint(end, Site.typeOf(k.c)?.id); end.classList.toggle('pics', !!(k.m.photos?.length || k.c.photos?.own?.length));
    end.replaceChildren(el('h2', { class: 'sr', tabindex: '-1' }, 'Your cafe: ' + k.c.name), el('button', { type: 'button', class: 'z-x', 'aria-label': 'Close the quiz and keep this cafe', onclick: () => close(true), html: icon('close') }),
      el('p', { class: 'z-asked' }, r.asked), el('p', { class: 'z-why' }, el('b', {}, k.c.name), r.text.replace(/^This/, '')), r.catch ? el('p', { class: 'z-catch' }, r.catch) : '');
    tail = el('section', { class: 'z-tail', 'aria-label': 'Other answers' }, el('div', { class: 'z-acts' }, others.length ? el('button', { type: 'button', class: 'bar', onclick: () => again(others[0]) }, 'Not this one') : '', el('button', { type: 'button', class: 'bar', onclick: restart }, el('i', { html: icon('again') }), 'Start again')),
      others.length ? el('div', { class: 'z-next' }, el('span', {}, 'Close behind'), others.map(o => { const t = Site.typeOf(o.c); return el('button', { type: 'button', onclick: () => again(o) }, el('i', { html: Site.disc(Site.kindOf(o.c) || 'cafe', { size: 30, edge: 0, color: t?.color, on: t?.on }) }), el('b', {}, o.c.name)); })) : '');
    lift(); tell(`Your cafe: ${k.c.name}. ${r.asked} ${r.text.replace(/^This/, 'It')} ${r.catch}`);
  }
  // the one you turned down goes to the back of the line
  function again(k) { if (performance.now() < busy) return; const i = list.indexOf(ended); if (i > -1 && list.indexOf(k) > i) { list.splice(i, 1); list.push(ended); } light([k.c.id], { frame: false, last: true }); reveal(k, false); }
  const lift = () => { if (end.parentNode === box) document.documentElement.style.setProperty('--quiz-h', end.offsetHeight + 'px'); }; // the cafe's page begins where the reason ends
  const fit = () => { const v = document.body.className; if (/view-cafe/.test(v)) end.classList.toggle('pics', !/view-cafe-plain/.test(v)); lift(); }; // as wide as the page under it
  // once the page stands still the reason becomes its first paragraph, and scrolls away with it. home: back over the page, where it can move by itself
  function settle(k) { const s = $(`.page[data-id="${CSS.escape(k.c.id)}"] .p-scroll`); if (!s || s.contains(end)) return; const f = end.contains(document.activeElement) && document.activeElement, sign = s.querySelector('.sign'); sign ? sign.after(end) : s.prepend(end);
    if (tail) { const line = s.querySelector('.line'); line ? line.before(tail) : end.after(tail); } document.body.classList.add('quiz-in'); f && f.focus({ preventScroll: true }); }
  function home() { document.body.classList.remove('quiz-in'); tail?.remove(); if (end.parentNode !== box) box.insertBefore(end, status); }
  function restart() { me = null; step(url({}, '')); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); } // the page sees its cafe gone from the address and closes it

  /* ---------------------------------------------------------------- opening, closing, and following the address */
  function build() {
    status = el('p', { class: 'sr', role: 'status' });
    box = el('section', { class: 'quiz', id: 'quiz', 'aria-label': 'Cafe quiz' }, sheet = el('div', { class: 'z-sheet' },
      el('header', { class: 'z-sign' }, el('div', { class: 'z-wash', 'aria-hidden': 'true' }), el('div', { class: 'z-top' }, el('button', { type: 'button', class: 'z-back', onclick: back, html: icon('back') }), el('div', { class: 'z-line', 'aria-hidden': 'true' }, ASK.map(() => el('i'))), el('button', { type: 'button', class: 'z-x', 'aria-label': 'Close the quiz', onclick: () => close(), html: icon('close') })), el('p', { class: 'z-n', 'aria-hidden': 'true' }, el('b', {}, String(K.length)), ' ', el('span', {}, 'cafes'))),
      el('div', { class: 'z-body' })), end = el('section', { class: 'z-end', 'aria-label': 'Why this cafe' }), status);
    box.addEventListener('keydown', keys);
    if (window.ResizeObserver) { let was = 0; new ResizeObserver(() => { const h = sheet.offsetHeight; if (on && !ended && h && h !== was) { was = h; clear(); } }).observe(sheet); } // a longer question makes the sheet taller
  }
  // up and down through the answers, a number picks one, Escape goes back
  function keys(e) {
    if (ended) return; if (e.key === 'Escape') { e.stopPropagation(); return back(); } if (e.metaKey || e.ctrlKey || e.altKey) return; const all = [...box.querySelectorAll('.z-answers button')], i = all.indexOf(document.activeElement);
    if (/^[1-6]$/.test(e.key) && all[e.key - 1]) { e.preventDefault(); all[e.key - 1].focus(); all[e.key - 1].click(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); all[Math.max(0, Math.min(all.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); }
  }
  // while the questions are up, the page behind them is out of reach
  const mark = asking => { for (const q of ['#left', '#tools', '#peek']) { const n = $(q); if (n) n.inert = asking; } document.body.classList.toggle('quizzing', asking); };
  function enter() { on = true; learn(); if (!box) build(); document.body.append(box); document.body.classList.add('quiz-on'); hook(true); }
  function start(dir) {
    if (!on) { before = document.activeElement; enter(); box.classList.add('in'); }
    page().panel?.('play'); ask(dir);
  }
  function open() { if (on && (ended || box.classList.contains('aside'))) return restart(); if (on) return; learn(); me = null; a = {}; deep = 0; step(url({}, '')); start(0); }
  function back() { if (performance.now() < busy) return; const n = count(a); if (!n) return close(); if (deep > 1) return history.back(); a = { ...a, [ASK[n - 1].q]: undefined }; swap(history.state, '', url(a)); ask(-1); }
  function close(keep) { // keep: stay on the cafe it found
    if (!on) return; const n = deep; shut(); if (keep || !n) { swap({ ...history.state, quiz: 0 }, '', url(null)); if (!keep) page().panel?.('list'); } else history.go(-n);
  }
  function shut() {
    const was = ended; on = false; ended = null; deep = 0; clearInterval(tick.on); mark(false); home(); document.body.classList.remove('quiz-on', 'quiz-end'); box.classList.remove('in', 'end', 'landing', 'aside', 'turn', 'leaving'); box.remove(); hook(false);
    window.Atlas?.lit?.(null); if (!location.hash) page().panel?.('list'); if (!was) (before?.isConnected ? before : $('#t-quiz'))?.focus?.({ preventScroll: true }); dispatchEvent(new Event('resize'));
  }
  // Back and forward, a shared address, and a cafe opened from the map or from "nearby": the address says what to show
  const same = x => on && ASK.every(({ q }) => x[q] === a[q]);
  function aside() { document.body.classList.remove('quiz-end'); box?.classList.add('aside'); mark(false); }
  function follow() {
    const x = read(); if (!x) { if (on) shut(); return; } learn(); const n = count(x), k = cafeInHash(); if (on) deep = history.state?.quiz ?? deep;
    if (k && (n < 5 || on && list.length && !offered.has(k))) return aside(); // somebody opened another cafe: the quiz waits under it
    if (k) {
      if (on && ended === k && same(x) && !box.classList.contains('aside')) return; if (!same(x) || !list.length) { a = x; list = ranked(a, me || k.c); } if (!list.includes(k)) return shut();
      if (!on) enter(); box.classList.remove('aside'); offered.add(k); ended = k; write(k); document.body.classList.add('quiz-end'); mark(false); fit(); settle(k); light([k.c.id], { last: true }); return;
    }
    box?.classList.remove('aside'); if (n < 5 && same(x) && !ended) { mark(true); clear(); return; }
    const was = count(a), dir = on ? (n < was || ended ? -1 : 1) : 0; a = n === 5 ? { ...x, where: undefined } : x; if (n === 5) swap(history.state, '', url(a, '')); list = []; start(dir);
  }
  // The page changes the address by itself too, and the browser does not say so. So while the quiz is on it looks after each change: another cafe
  // opened, it steps aside; a type or a search chosen instead, it is over
  let hooked = false; const own = History.prototype;
  function hook(yes) {
    if (yes === hooked) return; hooked = yes; if (!yes) { delete history.pushState; delete history.replaceState; return; }
    for (const how of ['pushState', 'replaceState']) history[how] = function (...x) { own[how].apply(this, x); queueMicrotask(watch); };
  }
  function watch() {
    if (!on) return; const x = read(), k = cafeInHash(); if (x && k) return void (k !== ended && follow()); if (x && count(x) < 5 && !box.classList.contains('aside')) return;
    shut(); if (x) swap({ ...history.state, quiz: 0 }, '', url(null));
  }
  addEventListener('popstate', () => setTimeout(follow)); // after the page has followed it
  addEventListener('resize', () => { if (!on) return; if (ended) lift(); else clear(); });
  if (read()) setTimeout(follow); else (window.requestIdleCallback || setTimeout)(() => learn()); // the thinking is done before it is asked for

  // the back button on the cafe's page. true: handled here, because a shared link has no question behind it in the history
  function backFromCafe() { if (!on || !ended || deep || cafeInHash() !== ended) return false; swap({ quiz: 0 }, '', url({ ...a, where: undefined }, '')); dispatchEvent(new PopStateEvent('popstate', { state: history.state })); return true; }

  return { open, close, isOpen: () => on, back: backFromCafe, brain };
})();
