(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  // DOM helper: text always goes in as text. `html` is only used with the drawings below
  function h(tag, props = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k);
    return e;
  }
  const svg = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild; };
  const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (e) { return null; } };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wideQ = matchMedia('(min-width: 760px) and (min-height: 600px)');
  const wide = () => wideQ.matches;

  /* ---------- paper ---------- */
  const W = '#fff', N = '#16264d', Y = '#ffd341', R = '#f4472f', RD = '#bf2a17', G = '#118a5e', GD = '#0a6141', L = '#a5dd8b',
    P = '#ff8db4', PD = '#e2517f', B = '#2d5be3', BD = '#1b3da8', K = '#5a2a20', C = '#d8f2fd', O = '#ffa24d';
  const p = (d, f) => `<path d="${d}" fill="${f}"/>`, ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`, ci = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  // every drawing: [silhouette paths, coloured pieces], 64 x 64, standing on y = 58
  const A = {
    dripper: [['M10 10H50L49 15H62V29H45L39 34H47L53 58H11L17 34H25Z'], p('M48 14H62V29H44V24H57V19H47Z', RD) + p('M10 10H52L38 32H24Z', R) + p('M17 10H45L42 15H20Z', K) + p('M20 35H44L53 58H11Z', C) + p('M16 45H48L53 58H11Z', K) + p('M15 31H49V37H15Z', RD)],
    cup: [['M8 20H48V25H61V43H46L44 50H55L49 58H9L3 50H14Z'], p('M44 25H61V43H42V37H55V31H44Z', RD) + p('M8 20H50L44 52H14Z', R) + p('M12 20H46L45 27H13Z', K) + p('M2 50H56L49 58H9Z', Y)],
    papercup: [['M11 6H53V15H50L45 58H19L14 15H11Z'], p('M14 13H50L45 58H19Z', R) + p('M11 6H53V15H11Z', RD) + p('M15.6 25H48.4L46.6 41H17.4Z', W) + ln('M18 38V29H26V35H22.5M29 38V29H37V35H33.5M40 38V29H46V35H44', R, 2.6)],
    moka: [['M22 9L32 2L42 9H60V35H48L54 58H10L16 35L14 24L5 13L17 12Z'], p('M43 11H60V35H51V19H43Z', N) + p('M18 13L5 13L17 27Z', RD) + p('M19 10H45L49 33H15Z', R) + p('M22 10L32 2L42 10Z', RD) + p('M16 36H48L54 58H10Z', R) + p('M32 36H48L54 58H32Z', RD) + p('M14 31H50V38H14Z', N)],
    dallah: [['M24 15L32 1L40 15L42 17H60V46H50L43 58H21L13 45L18 30L10 25L1 12L22 19Z'], p('M42 17H60V46H46V39H53V24H42Z', RD) + p('M1 12L25 19L21 33L10 25Z', RD) + p('M24 16H40L44 30L52 44L43 58H21L12 44L20 30Z', R) + p('M23 17L32 1L41 17Z', Y) + p('M15 40H49.500L52 44L50 47H14L12 44Z', Y)],
    cezve: [['M14 14H42L61 3L64 11L41 27L40 31L48 58H8L16 31Z'], p('M38 18L61 3L64 11L40 28Z', N) + p('M14 14H42L39 31L48 58H8L17 31Z', R) + p('M14 14H42L41 21H15Z', K) + p('M12.500 45H43.500L45 50H11Z', Y)],
    phin: [['M27 2H37V8H48V13H45V27H54V34H48L45 58H19L16 34H10V27H19V13H16V8H27Z'], p('M16 32H48L45 58H19Z', C) + p('M17 40H47L46 49H18Z', K) + p('M18 49H46L45 58H19Z', W) + p('M19 12H45V28H19Z', R) + p('M16 7H48V13H16Z', RD) + p('M27 2H37V7H27Z', RD) + p('M10 27H54V34H10Z', RD)],
    teapot: [['M26 7H36V14H44L47 24L55 15L64 19L53 43L45 58H17L9 47H0V22H15L18 14H26Z'], p('M14 22H0V47H12V40H7V29H14Z', GD) + p('M44 33L55 15L64 19L52 45Z', GD) + p('M15 24H47L53 42L45 58H17L9 42Z', G) + p('M18 14H44L48 25H14Z', GD) + p('M26 7H36V14H26Z', Y) + p('M22 34L31 30L40 34L31 45Z', L)],
    bowl: [['M31 2H47L51 29H61L51 55H45V60H19V55H13L3 29H27Z'], p('M31 2H47V16H31Z', Y) + p('M30 15H48L52 32H26Z', '#ffe9a0') + ln('M36 16L34 31M42 16L44 31', '#e0a92c', 2) + p('M3 29H61L51 56H13Z', G) + p('M7 29H57L54 36H10Z', L) + p('M19 55H45V60H19Z', GD)],
    chai: [['M13 10H51L49 26H61V48H48L46 58H18Z'], p('M46 26H61V48H45V42H55V32H46Z', GD) + p('M13 10H51L46 58H18Z', C) + p('M14.600 19H49.400L46 58H18Z', O) + p('M14 33H50L46 58H18Z', G) + p('M20 38L28 38L24 53ZM28 53L32 38L36 53ZM36 38H44L40 53Z', L)],
    boba: [['M33 11L38 -3L46 0L42 11H54V20H49L44 58H20L15 20H10V11Z'], p('M32 14L38 -3L46 0L41 14Z', P) + p('M14 19H50L44 58H20Z', G) + p('M16 27H48L46 41H18Z', '#f3d9b8') + p('M10 11H54V20H10Z', GD) + ci(26, 51, 3.4, N) + ci(34, 48, 3.4, N) + ci(39.500, 53, 3.4, N) + ci(31, 55, 2.6, N)],
    leaf: [['M4 60L9 32L26 13L58 5L53 36L36 52L14 53L10 61Z'], p('M9 54L9 32L26 13L58 5L31 32Z', G) + p('M14 53L36 52L53 36L58 5L31 32Z', GD) + ln('M7 60L44 19M20 46L20 32M28 37H42', L, 3)],
    plant: [['M29 32L10 32L2 14L20 14L25 20L24 2H40L41 18L48 10L63 13L54 30L36 32V36H50L45 60H19L14 36H29Z'], p('M31 36L24 2H40Z', G) + p('M30 34L10 32L2 14L20 14Z', GD) + p('M34 34L48 10L63 13L54 30Z', G) + p('M34 34L63 13L54 30Z', GD) + p('M14 36H50L45 60H19Z', P) + p('M12 34H52V42H12Z', PD)],
    croissant: [['M1 47L9 26L22 12L32 8L42 12L55 26L63 47L50 52L43 40H21L14 52Z'], p('M1 47L9 26L20 34L14 52Z', PD) + p('M63 47L55 26L44 34L50 52Z', PD) + p('M9 26L22 12L27 40H21L17 45Z', P) + p('M55 26L42 12L37 40H43L47 45Z', P) + p('M22 12L32 8L42 12L38 40H26Z', '#ffb6cf')],
    cake: [['M4 30L33 14L35 5H45L47 14L58 30V54H63V60H1V54H4Z'], p('M4 30L40 12L58 30Z', W) + p('M4 30H58V55H4Z', P) + p('M4 39H58V45H4Z', W) + p('M4 30H58V35H52L49 39L45 35H34L30 40L26 35H16L13 38L10 35H4Z', PD) + ci(40, 11, 6.500, R) + p('M1 54H63V60H1Z', PD)],
    bun: [['M32 9L49 14L60 29L58 46L46 58H18L6 46L4 29L15 14Z'], p('M32 9L49 14L60 29L58 46L46 58H18L6 46L4 29L15 14Z', P) + ln('M32 37L38 35L36 28L27 27L21 34L23 45L35 49L47 43L49 30L41 20L27 18L14 25', PD, 5) + p('M20 14L25 13L24 18ZM45 17L50 20L46 22ZM12 41L17 43L13 46ZM40 52L45 50L44 55ZM52 36L56 37L53 40Z', W)],
    bingsu: [['M8 36L16 22L27 14V4H38V13L49 22L56 36H62L49 54H43V60H21V54H15L2 36Z'], p('M8 38L16 22L32 11L49 22L56 38Z', W) + p('M15 24L32 11L50 24L46 31L39 26L32 33L25 26L19 31Z', P) + ci(32, 9, 6, R) + p('M2 36H62L49 55H15Z', PD) + p('M21 54H43V60H21Z', PD)],
    book: [['M1 13L32 20L63 13V52L32 60L1 52Z'], p('M1 13L32 20V60L1 52Z', B) + p('M63 13L32 20V60L63 52Z', BD) + p('M6 11L32 17V54L6 47Z', C) + p('M58 11L32 17V54L58 47Z', '#b4e0f5') + ln('M11 21L27 25M11 29L27 33M11 37L22 40', B, 2.6) + p('M44 14L53 12V33L48 29L44 35Z', P)],
    die: [['M32 2L61 17V46L32 62L3 46V17Z'], p('M32 2L61 17L32 32L3 17Z', '#86a4ff') + p('M3 17L32 32V62L3 46Z', B) + p('M61 17L32 32V62L61 46Z', BD) + p('M32 12L41 17L32 22L23 17Z', W) + p('M9 27L15 30V37L9 34ZM20 44L26 47V54L20 51Z', W) + p('M55 27L49 30V37L55 34ZM38 44L44 41V48L38 51Z', W)],
    cat: [['M6 4L22 17H42L58 4V42L44 59H20L6 42Z'], p('M6 4L22 17H42L58 4V42L44 59H20L6 42Z', B) + p('M10 12L19 19L10 25ZM54 12L45 19L54 25Z', P) + p('M15 28H27L24 37H18ZM49 28H37L40 37H46Z', Y) + p('M20 28H24L23 37H21ZM40 28H44L43 37H41Z', N) + p('M27 41H37L32 47Z', P) + ln('M32 46V51M24 53L32 50L40 53', W, 2.4)],
    record: [['M2 6H44L45 13A24 24 0 0 1 45 56L44 58H2Z'], ci(39, 34, 23, N) + `<circle cx="39" cy="34" r="17" fill="none" stroke="#4d5b82" stroke-width="2"/>` + ci(39, 34, 8, Y) + p('M2 6H36V58H2Z', B) + p('M8 14H30V36H8Z', '#86a4ff') + p('M8 36L19 20L30 36Z', W) + p('M8 43H27V47H8Z', W)],
    palette: [['M3 30L13 13L36 5L56 14L61 32L48 42L44 55L24 60L8 50Z'], p('M3 30L13 13L36 5L56 14L61 32L48 42L40 37L34 42L44 55L24 60L8 50Z', B) + ci(18, 26, 5, Y) + ci(33, 16, 5, P) + ci(49, 24, 5, W) + ci(17, 42, 5, R) + ci(28, 51, 4, L)],
    bag: [['M18 20V4H46V20H56L60 60H4L8 20Z'], p('M18 24V4H46V24H40V10H24V24Z', BD) + p('M8 20H56L60 60H4Z', B) + p('M32 27L36 36L46 37L38 43L41 53L32 47L23 53L26 43L18 37L28 36Z', Y)],
    house: [['M32 2L63 29H55V60H9V29H1Z'], p('M9 26H55V60H9Z', B) + p('M32 2L63 29H1Z', BD) + p('M32 54L18 41V33L25 29L32 35L39 29L46 33V41Z', P)],
    moon: [['M40 3L22 8L10 22L8 38L17 52L33 60L52 55L60 45L46 44L34 36L29 22Z'], p('M40 3L22 8L10 22L8 38L17 52L33 60L52 55L60 45L46 44L34 36L29 22Z', Y) + ln('M50 8V20M44 14H56', Y, 4)],
    laptop: [['M9 12H55V46H63L57 58H7L1 46H9Z'], p('M9 12H55V47H9Z', N) + p('M14 17H50V42H14Z', C) + ln('M19 24H38M19 31H45', B, 3) + p('M1 46H63L57 58H7Z', B)],
    umbrella: [['M32 0L63 27H36V42H50V49H36V60H28V49H14V42H28V27H1Z'], p('M29 24H35V60H29Z', N) + p('M14 42H50V49H14Z', '#5bb9e3') + p('M32 0L63 27H1Z', '#5bb9e3') + p('M32 0L22 27H11ZM32 0L42 27H53Z', W)],
    glass: [['M14 4H50L45 28L36 36V52H47V60H17V52H28V36L19 28Z'], p('M14 4H50L45 28L36 36V52H47V60H17V52H28V36L19 28Z', C) + p('M16.500 15H47.500L45 28L35 36H29L19 28Z', PD)],
    cards: [['M4 14L30 5L36 14L58 18L49 60L20 55L15 47Z'], p('M4 14L30 5L43 44L17 52Z', N) + p('M27 13L58 18L50 60L19 55Z', W) + p('M40 24L49 38L36 50L29 35Z', R)]
  };
  const FAM = {
    bean: { label: 'Coffee', color: R, wall: '#ffdfd3', table: '#ffb8a0' }, leaf: { label: 'Tea and plants', color: G, wall: '#d5f1da', table: '#9adbb0' },
    bake: { label: 'Bakes and sweets', color: P, wall: '#ffe0ea', table: '#ffbcd3' }, plus: { label: 'Cafe plus something', color: B, wall: '#dde7ff', table: '#afc4ff' }
  };
  const KIND = { specialty: ['dripper', 'bean'], italian: ['cup', 'bean'], aussie: ['cup', 'bean'], oldschool: ['papercup', 'bean'], latin: ['moka', 'bean'], mideast: ['dallah', 'bean'], african: ['dallah', 'bean'],
    mediterranean: ['cezve', 'bean'], seasia: ['phin', 'bean'], tea: ['teapot', 'leaf'], japanese: ['bowl', 'leaf'], southasia: ['chai', 'leaf'], chinese: ['boba', 'leaf'], vegan: ['leaf', 'leaf'], plants: ['plant', 'leaf'],
    french: ['croissant', 'bake'], dessert: ['cake', 'bake'], easteuro: ['cake', 'bake'], nordic: ['bun', 'bake'], korean: ['bingsu', 'bake'], books: ['book', 'plus'], games: ['die', 'plus'], animals: ['cat', 'plus'],
    music: ['record', 'plus'], art: ['palette', 'plus'], hobby: ['bag', 'plus'], community: ['house', 'plus'] };
  // moods about a time or a seat are not a kind of place, so they stay on plain paper
  const MOOD_ART = { 'Serious coffee': ['dripper', 'bean'], 'Tea & matcha': ['teapot', 'leaf'], 'Sweet tooth': ['cake', 'bake'], 'Old New York': ['papercup', 'bean'], 'Travel by cup': ['dallah', 'bean'], 'Something to do': ['die', 'plus'],
    'Night owl': ['moon'], 'Laptop day': ['laptop'], 'Sit outside': ['umbrella'], 'Good cause': ['house', 'plus'] };
  const kindOf = c => KIND[c.cats[0]] || ['papercup', 'bean'];
  const sil = (n, a) => `<g ${a}>${A[n][0].map(d => `<path d="${d}"/>`).join('')}</g>`;
  const SH = 'fill="#16264d" fill-opacity=".22"';
  // a loose cut-out with its hard shadow; `edge` adds the white paper margin that says "you can pick this up"
  function cut(name, { edge = false, cls = '' } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="-7 -9 82 82" aria-hidden="true">` +
      (edge ? sil(name, 'fill="#8aa6b8" stroke="#8aa6b8" stroke-width="9" stroke-linejoin="round" transform="translate(4 4)"') + sil(name, 'fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"') : sil(name, SH + ' transform="translate(4 4)"')) + A[name][1] + '</svg>';
  }
  const seed = s => { let n = 7; for (const ch of s) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return n; };
  // The still life on a card. It says what the place is: first kind large, second kind beside it, then wine, a laptop or a parasol;
  // moon in the window when it is open late, sun otherwise.
  function still(c, tall) {
    const [main, fam] = kindOf(c), f = FAM[fam], s = seed(c.id), extra = [];
    for (const k of c.cats.slice(1)) extra.push(KIND[k][0]);
    if (c.feat.includes('alcohol')) extra.push('glass'); if (c.feat.includes('laptop')) extra.push('laptop'); if (c.feat.includes('outdoor')) extra.push('umbrella');
    const rest = [...new Set(extra)].filter(x => x !== main), late = c.feat.includes('late');
    const put = (n, x, base, k, turn = 0) => `<g transform="translate(${x} ${base - 59 * k}) scale(${k}) rotate(${turn} 32 58)">${sil(n, SH + ' transform="translate(4 4)"')}${A[n][1]}</g>`;
    // a sash window with the city in it: sun by day, moon and lit rooms when it is open late
    const win = (x, y, w, hh) => { const l = x + 5, t = y + 6, rr = x + w - 5, b = y + hh - 5, iw = rr - l, ih = b - t, sky = late ? '#2f4b93' : '#9fe0fb', far = late ? N : '#5bb9e3', q = [0, 1, 2, 3].map(i => .26 + ((s >>> (i * 3)) % 8) / 26);
      const frame = `M${x} ${y + 2}L${x + w} ${y}L${x + w - 1} ${y + hh - 1}H${x + w + 5}L${x + w + 4} ${y + hh + 6}H${x - 5}L${x - 4} ${y + hh - 1}H${x + 1}Z`;
      return `<path d="${frame}" ${SH} transform="translate(4 4)"/><path d="${frame}" fill="#fff"/><path d="M${l} ${t}H${rr}V${b}H${l}Z" fill="${sky}"/>` +
        (late ? `<path transform="translate(${l + iw * .57} ${t + ih * .1}) scale(${iw / 190})" d="${A.moon[0][0]}" fill="${Y}"/>` : ci(l + iw * .76, t + ih * .23, iw * .12, Y)) +
        `<path d="M${l} ${b}${q.map((k, i) => `V${(b - ih * k).toFixed(1)}H${(l + iw * (i + 1) / 4).toFixed(1)}`).join('')}V${b}Z" fill="${far}"/>` +
        (late ? q.map((k, i) => `<path d="M${l + iw * (i + .35) / 4} ${b - ih * k + 5}h${iw * .07}v${iw * .08}h${-iw * .07}Z" fill="${Y}"/>`).join('') : '') +
        `<path d="M${x + w / 2 - 2} ${t}H${x + w / 2 + 2}V${b}H${x + w / 2 - 2}ZM${l} ${t + ih * .46}H${rr}V${t + ih * .46 + 4}H${l}Z" fill="#fff"/>`; };
    if (tall) return `<svg viewBox="0 0 116 188" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="${f.wall}" d="M0 0H116V188H0Z"/>` + win(s % 2 ? 14 : 44, 14, 56, 62) +
      `<path d="M0 ${150 + s % 5}L116 ${146 + s % 7}V188H0Z" fill="${f.table}"/>` + (rest[0] ? put(rest[0], 62, 154, .74) : '') + put(main, rest[0] ? 5 : 17, 170, rest[0] ? 1.18 : 1.3) + '</svg>';
    const flip = s % 2, wx = flip ? 34 : 278, mx = rest.length > 1 ? 118 : rest.length ? 128 : 138;
    return `<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path fill="${f.wall}" d="M-60 0H460V200H-60Z"/>` + win(wx, 20, 86, 92) +
      `<path d="M-60 ${148 + s % 6}L460 ${142 + s % 9}V200H-60Z" fill="${f.table}"/>` + (rest[1] ? put(rest[1], flip ? 40 : 296, 162, 1.15) : '') + (rest[0] ? put(rest[0], flip ? 266 : 30, 172, 1.4) : '') + put(main, mx, 184, 2.35, (s % 3) - 1) + '</svg>';
  }
  const I = { search: 'M10 3A7 7 0 1 1 10 17A7 7 0 1 1 10 3M15 15L22 22', x: 'M4 4L20 20M20 4L4 20', left: 'M15 4L7 12L15 20', right: 'M9 4L17 12L9 20', down: 'M4 8L12 16L20 8', list: 'M3 5H21M3 12H21M3 19H21', cards: 'M3 8H17V22H3ZM7 8V3H21V17H17', map: 'M2 5L9 3V19L2 21ZM9 3L15 6V21L9 19M15 6L22 3V18L15 21',
    up: 'M4 16L12 8L20 16', here: 'M3 11L21 3L13 21L11 13Z', plus: 'M12 3V21M3 12H21', minus: 'M3 12H21', out: 'M9 3H3V9M15 3H21V9M9 21H3V15M15 21H21V15', check: 'M4 12L10 18L21 5', no: 'M5 12H19', go: 'M7 17L17 7M8 7H17V16', spot: 'M12 22L5 10L7 4L12 2L17 4L19 10Z', walk: 'M4 12H20M13 5L20 12L13 19' };
  const icon = (n, c = '') => svg(`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`);
  const star = () => svg('<svg class="i solid" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1L15.500 8.500L23 9.500L17.500 15L19 23L12 19L5 23L6.500 15L1 9.500L8.500 8.500Z"/></svg>');
  const RIB = 'M2 2H20V28L11 21L2 28Z';

  /* ---------- state ---------- */
  const S = { mood: null, cats: new Set(), feats: new Set(), boro: '', q: '', saved: false, from: null, city: false };
  let pool = [], deck = [], at = 0, scope = 'all', view = 'deck', openId = null, map = null, aiming = false;
  const cur = () => deck[at];
  const moodPicks = () => S.mood ? Core.MOODS.find(m => m[0] === S.mood)[1] : [];
  const picks = () => [...new Set([...moodPicks(), ...S.cats, ...S.feats])];
  const active = () => S.city || S.mood || S.cats.size || S.feats.size || S.boro || S.q || S.saved || S.from;
  function results(o = {}) {
    const s = { ...S, ...o }, mp = s.mood ? Core.MOODS.find(m => m[0] === s.mood)[1] : [], cats = [...s.cats], feats = [...s.feats];
    const near = s.from, list = Core.find({ q: s.q, boro: s.boro, picks: [...new Set([...mp, ...cats, ...feats])], only: s.saved ? Core.saved.all : null, from: near })
      .filter(c => (!mp.length || Core.match(c, mp).level) && (!cats.length || cats.some(k => c.cats.includes(k))) && feats.every(k => c.feat.includes(k)));
    return near ? list.sort((a, b) => Core.miles(a, near) - Core.miles(b, near)) : list;
  }
  const say = t => { $('#live').textContent = t; };
  const plural = (n, w) => n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's');

  /* ---------- pieces used everywhere ---------- */
  const longName = c => c.name.length > 34 ? ' long vlong' : c.name.length > 22 ? ' long' : '';
  function where(c) {
    return h('span', { class: 'where' }, c.hood || c.boro, c.score && h('span', { class: 'score', 'aria-label': 'Score ' + c.score + ' of 5' }, star(), c.score.toFixed(1)), S.from && h('span', {}, Core.fmtMiles(Core.miles(c, S.from))));
  }
  const have = (c, plain) => c.order && plain ? h('span', { class: 'have' }, c.order) : c.order ? h('span', { class: 'have' }, h('b', {}, 'Order'), c.order) : h('span', { class: 'have' }, c.cats.slice(0, 2).map(Core.LABEL).join(', '));
  function why(c, n = 1) { const m = Core.match(c, picks()); return m.level ? h('span', { class: 'why' }, icon('check'), m.hits.slice(0, n).map(Core.LABEL).join(', ')) : null; }
  function ribbon(c) {
    const b = h('button', { class: 'ribbon', type: 'button', 'data-save': c.id, 'aria-pressed': String(Core.saved.has(c.id)), 'aria-label': 'Save ' + c.name, html: `<svg viewBox="0 0 22 30" aria-hidden="true"><path d="${RIB}"/></svg>` });
    b.addEventListener('click', e => { e.stopPropagation(); save(c); }); return b;
  }
  function save(c) {
    const on = Core.saved.toggle(c.id); say(c.name + (on ? ' saved' : ' removed from saved'));
    document.querySelectorAll('[data-save]').forEach(b => { if (b.dataset.save !== c.id) return; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('pop', on); const w = b.querySelector('.w'); if (w) w.textContent = on ? 'Saved' : 'Save'; });
    pins.get(c.id)?.el.classList.toggle('saved', on); drawDock();
    if (S.saved && !on) { const keep = deck[at + 1] || deck[at - 1]; pool = results(); deck = pool; at = Math.max(0, deck.indexOf(keep)); drawDeck(); drawMap(); if (view === 'list') drawList(); }
  }
  const scene = (c, tall) => { const own = c.photos.own[0]; return own ? h('div', { class: 'scene' }, photo(tall ? own.small : own.src, c.name, c, tall)) : h('div', { class: 'scene', html: still(c, tall) }); };
  function photo(src, alt, c, tall) { const im = h('img', { src: safeUrl(src), alt, draggable: 'false', referrerpolicy: 'no-referrer' }); im.addEventListener('error', () => { const box = im.parentNode; if (box) { box.innerHTML = still(c, tall); } }); return im; }

  // redrawing a group of buttons must not drop the keyboard's place in it
  const nameOf = e => (e.getAttribute('aria-label') || e.textContent).replace(/ \d+$/, '');
  function keep(box, draw) { const a = document.activeElement, was = box.contains(a) && a.matches('button') ? nameOf(a) : null; draw(); if (was && !box.contains(document.activeElement)) { const b = [...box.querySelectorAll('button')].find(x => nameOf(x) === was && !x.disabled); (b || box.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true }); } }

  /* ---------- top ---------- */
  function drawTop() {
    $('#ask').replaceChildren(icon('search'), h('span', {}, 'What are you in the mood for?'));
    const t = [], add = (label, off) => t.push(h('button', { class: 'token paper on', type: 'button', 'aria-label': 'Remove ' + label, onclick: () => { off(); apply(); } }, h('span', {}, label), icon('x')));
    if (S.from) add(S.from.label, () => { S.from = null; me?.remove(); me = null; });
    if (S.mood) add(S.mood, () => S.mood = null);
    if (S.q) add('“' + S.q + '”', () => S.q = '');
    if (S.boro) add(S.boro === 'Bronx' ? 'The Bronx' : S.boro, () => S.boro = '');
    if (S.saved) add('Saved', () => { S.saved = false; if (view === 'list') back(); });
    if (S.city) add('Dots: other shops', () => S.city = false);
    const fine = [...S.cats, ...S.feats];
    if (fine.length > 2) add(fine.length + ' details', () => { S.cats.clear(); S.feats.clear(); }); else fine.forEach(k => add(Core.LABEL(k), () => { S.cats.delete(k); S.feats.delete(k); }));
    $('#tokens').replaceChildren(...t); measure();
  }
  function measure() { document.documentElement.style.setProperty('--top-h', Math.round($('#top').getBoundingClientRect().bottom) + 'px'); }
  function note(text, act, fn) { const n = $('#note'); n.hidden = !text; n.replaceChildren(...(text ? [h('span', {}, text), act && h('button', { type: 'button', onclick: fn }, act)].filter(Boolean) : [])); measure(); }

  /* ---------- the deck ---------- */
  function card(c, cls = '') {
    const tall = !wide();
    return h('article', { class: 'card paper ' + cls, 'data-id': c.id }, scene(c, tall),
      h('div', { class: 'words' }, cls ? null : why(c), h('h2', { class: 'name' + longName(c) }, h('button', { type: 'button', class: 'name tap' + longName(c), 'aria-label': 'Open ' + c.name }, c.name)), where(c), have(c)), ribbon(c), h('span', { class: 'more' }, icon('up')));
  }
  function drawDeck(move) {
    const box = $('#deck'), c = cur();
    if (!c) { box.replaceChildren(empty()); drawDock(); return; }
    const top = card(c), kids = [];
    if (!wide()) { if (deck[at + 2]) kids.push(card(deck[at + 2], 'under third')); if (deck[at + 1]) kids.push(card(deck[at + 1], 'under')); kids.forEach(k => { k.setAttribute('aria-hidden', 'true'); k.inert = true; }); kids.push(top); }
    else kids.push(top);
    const held = box.contains(document.activeElement); box.replaceChildren(...kids); if (held) top.querySelector('.tap').focus({ preventScroll: true });
    if (wide()) { const room = Math.max(0, Math.min(6, Math.floor((innerHeight - 100 - top.getBoundingClientRect().bottom) / 58))); // the rest of the pile shows its top edges
      box.append(...deck.slice(at + 1, at + 1 + room).map((n, i) => h('button', { class: 'strip paper', type: 'button', style: `z-index:${9 - i}`, onclick: () => step(i + 1), onmouseenter: () => hot(n.id, true), onmouseleave: () => hot(n.id, false) }, svg(cut(kindOf(n)[0])), h('span', { class: 'name' }, n.name, ' ', h('small', {}, n.hood))))); }
    grab(top); drawDock();
    if (!calm && move) top.animate(move === 'deal' ? [{ transform: 'translate(30px, 70px) rotate(5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }] : move === 'back' ? [{ transform: 'translateX(-110%) rotate(-9deg)' }, { transform: 'none' }] : [{ transform: wide() ? 'translateY(26px)' : 'translate(5px, -9px) rotate(1.5deg)' }, { transform: 'none' }], { duration: move === 'on' ? 160 : 260, easing: 'cubic-bezier(.2,.8,.25,1)' });
  }
  function empty() {
    if (S.saved && !Core.saved.all.size) return h('div', { class: 'blank paper' }, ribbonArt(), h('div', {}, h('h2', {}, 'Nothing saved yet'), h('p', {}, 'Tap the ribbon on any card to keep it here.'), h('button', { class: 'do paper on', type: 'button', onclick: () => { S.saved = false; apply(); } }, 'Back to all cafes')));
    if (pool.length) { const mid = map ? map.getCenter() : { lng: -73.98, lat: 40.72 }, n = [...pool].sort((a, b) => Core.miles(a, { lat: mid.lat, lon: mid.lng }) - Core.miles(b, { lat: mid.lat, lon: mid.lng }))[0];
      return h('div', { class: 'blank paper' }, svg(cut(kindOf(n)[0])), h('div', {}, h('h2', {}, 'None in this view'), h('p', {}, 'The nearest is ' + n.name + ' in ' + n.hood + '.'), h('button', { class: 'do paper on', type: 'button', onclick: () => { deck = pool.slice().sort((a, b) => Core.miles(a, n) - Core.miles(b, n)); at = 0; scope = 'near'; drawDeck('deal'); travel(n); } }, 'Take me there', icon('walk')))); }
    return h('div', { class: 'blank paper' }, svg(cut('cup')), h('div', {}, h('h2', {}, 'No cafe fits all of that'), h('p', {}, 'Take one filter off, or start again.'), h('button', { class: 'do paper on', type: 'button', onclick: clear }, 'Start again')));
  }
  const ribbonArt = () => svg(`<svg viewBox="-20 -6 64 46" aria-hidden="true"><path d="${RIB}" ${SH} transform="translate(3 3)"/><path d="${RIB}" fill="${N}"/></svg>`);
  function drawDock() {
    const n = deck.length, sub = scope === 'view' ? 'in this view' : S.from ? 'nearest first' : 'best first', inList = view === 'list' && !S.saved, inSaved = view === 'list' && S.saved, k = Core.saved.all.size;
    const turn = (dir, name, label) => h('button', { type: 'button', 'aria-label': label, disabled: !n || (dir < 0 ? at === 0 : at >= n - 1), onclick: () => step(dir) }, icon(name));
    const tab = (on, art, label, fn) => h('button', { class: 'tab' + (on ? ' on paper' : ''), type: 'button', 'aria-pressed': String(on), onclick: () => on ? back() : fn() }, art, label);
    keep($('#dock'), () => $('#dock').replaceChildren(tab(inList, icon('list'), 'List', showList),
      view === 'list' ? h('button', { class: 'tab', type: 'button', onclick: back }, icon(wide() ? 'cards' : 'map'), wide() ? 'Cards' : 'Map') : h('div', { class: 'turn' }, turn(-1, 'left', 'Previous cafe'), h('div', {}, h('strong', {}, n ? (at + 1) + ' of ' + n : '0'), sub), turn(1, 'right', 'Next cafe')),
      tab(inSaved, svg(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path ${k ? 'fill="currentColor"' : ''} d="M5 3H19V21L12 16L5 21Z"/></svg>`), 'Saved' + (k ? ' ' + k : ''), showSaved)));
  }
  function step(n) {
    const to = at + n; if (to < 0 || to >= deck.length) return;
    const gone = n === 1 && !wide() && !calm ? $('#deck').lastElementChild : null; at = to; drawDeck(n < 0 ? 'back' : 'on');
    if (gone?.classList.contains('card')) { gone.inert = true; gone.style.zIndex = 9; $('#deck').append(gone); const from = gone.style.transform || 'none'; gone.animate([{ transform: from }, { transform: 'translate(-120%, 10px) rotate(-11deg)' }], { duration: 230, easing: 'ease-in' }).onfinish = () => gone.remove(); }
    travel(cur()); say(cur().name + ', ' + cur().hood);
  }
  function grab(el) { // swipe sideways to deal, pull up or tap to open
    let x, y, dx = 0, dy = 0, on = false, axis = '';
    el.addEventListener('pointerdown', e => { if (e.target.closest('.ribbon') || e.button) return; on = true; x = e.clientX; y = e.clientY; dx = dy = 0; axis = ''; });
    el.addEventListener('pointermove', e => { if (!on || (wide() && e.pointerType === 'mouse')) return; dx = e.clientX - x; dy = e.clientY - y;
      if (!axis && Math.hypot(dx, dy) > 8) { axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; try { el.setPointerCapture(e.pointerId); } catch (_) { /* already gone */ } }
      if (axis === 'x') { const stuck = (dx > 0 && at === 0) || (dx < 0 && at === deck.length - 1), k = stuck ? .25 : 1; el.style.transform = `translate(${dx * k}px, ${Math.abs(dx) * .03}px) rotate(${dx * k * .03}deg)`; } else if (axis === 'y') el.style.transform = `translateY(${Math.max(-60, Math.min(12, dy * .6))}px)`; });
    const up = e => { if (!on) return; on = false;
      if (axis === 'x' && Math.abs(dx) > 60) { if (dx < 0 && at < deck.length - 1) return step(1); if (dx > 0 && at > 0) { el.style.transform = ''; return step(-1); } }
      if (axis === 'y' && dy < -36) { el.style.transform = ''; return go('detail', cur().id); }
      if (axis) { const from = el.style.transform; el.style.transform = ''; if (!calm) el.animate([{ transform: from }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.25,1)' }); } };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { on = false; el.style.transform = ''; });
    el.addEventListener('click', e => { if (axis || e.target.closest('.ribbon')) return; go('detail', cur().id); });
  }

  /* ---------- list ---------- */
  function row(c, extra) {
    if (c.city) return h('div', { class: 'row plain' }, h('button', { class: 'open', type: 'button', onclick: () => go('detail', c.id) }, h('span', { class: 'name' + longName(c) }, c.name), h('span', { class: 'where' }, c.addr + ', ' + c.boro)));
    return h('div', { class: 'row', onmouseenter: () => hot(c.id, true), onmouseleave: () => hot(c.id, false) }, svg(cut(kindOf(c)[0])),
      h('button', { class: 'open', type: 'button', onclick: () => go('detail', c.id) }, h('span', { class: 'name' + longName(c) }, c.name), extra ? h('span', { class: 'where' }, extra) : where(c), extra ? null : have(c, true)), ribbon(c));
  }
  function drawList() {
    const box = $('#list'), here = scope === 'view' && !S.saved; let body;
    if (!deck.length) { const e = empty(); e.className = 'void'; body = e; }
    else body = [h('div', { class: 'list-head' }, h('h2', {}, S.saved ? plural(deck.length, 'saved cafe') : plural(deck.length, 'cafe') + (here ? ' in this view' : '')), here && pool.length > deck.length && h('button', { type: 'button', onclick: () => { scope = 'all'; deck = pool; at = 0; drawList(); drawDeck(); drawMap(); overview(); } }, 'Show all ' + pool.length)), ...deck.map(c => row(c))];
    box.replaceChildren(h('div', { class: 'scroll' }, body));
  }
  function showList() { go('list'); }
  function showSaved() { S.saved = true; S.mood = null; S.cats.clear(); S.feats.clear(); S.boro = S.q = ''; apply({ stay: true }); if (view === 'list') { drawList(); drawDock(); } else go('list'); }

  /* ---------- detail ---------- */
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const out = (u, text, cls) => { const s = safeUrl(u); return s ? h('a', { href: s, target: '_blank', rel: 'noopener', class: cls }, text) : null; };
  function drawDetail(c) {
    const st = Core.station(c), lk = Core.links(c), box = $('#detail'), own = !c.city && c.photos.own[0], facts = (t, ...d) => h('div', {}, h('dt', {}, t), h('dd', {}, d));
    const closeB = h('button', { class: 'close paper', type: 'button', 'aria-label': 'Close and go back', onclick: back }, icon(wide() ? 'x' : 'down'));
    const acts = h('div', { class: 'acts' }, h('a', { class: 'do paper on', href: lk.directions, target: '_blank', rel: 'noopener' }, icon('here'), 'Directions'));
    const trip = h('section', { class: 'sec' }, h('h3', {}, 'Getting there'), h('dl', { class: 'facts' }, facts('Address', c.addr, h('small', {}, [c.hood, c.boro, c.zip].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(', '))),
      st && facts('Station', st.name, h('small', {}, 'About ' + st.walk + ' min on foot')), S.from && facts('Distance', Core.fmtMiles(Core.miles(c, S.from)), h('small', {}, S.from.label === 'Near me' ? 'from you' : 'from ' + S.from.label.slice(5))), c.since && facts('Open since', String(c.since)), c.city && c.grade && facts('Health', 'Grade ' + c.grade)),
      h('div', { class: 'links' }, out(lk.google, 'Google Maps'), c.web && out(c.web, 'Website')));
    if (c.city) { box.replaceChildren(closeB, h('div', { class: 'scroll' }, h('div', { class: 'body', style: 'padding-top:26px' }, h('header', { class: 'head', style: 'padding-right:64px' }, h('h2', { class: 'title' + longName(c), tabindex: '-1' }, c.name), h('p', { class: 'where' }, c.boro), h('p', { class: 'known' }, 'A licensed coffee or tea shop from the city’s list. It is not one of the hand-picked cafes, so there is no description or score.')), trip)), acts); return; }
    acts.append(h('button', { class: 'do paper', type: 'button', 'data-save': c.id, 'aria-pressed': String(Core.saved.has(c.id)), onclick: () => save(c) }, svg(`<svg class="ribbon-i" viewBox="0 0 22 30" aria-hidden="true"><path d="${RIB}"/></svg>`), h('span', { class: 'w' }, Core.saved.has(c.id) ? 'Saved' : 'Save')));
    const m = picks().length ? why(c, 3) : null, like = Core.likes(c), skip = Core.skips(c), sc = scene(c, false), cap = s => s[0].toUpperCase() + s.slice(1);
    pull(sc);
    box.replaceChildren(closeB, h('div', { class: 'scroll' }, sc, own && h('p', { class: 'credit' }, out(own.page, 'Photo: ' + own.credit)), h('div', { class: 'body' },
      h('header', { class: 'head' }, m, h('h2', { class: 'title' + longName(c), tabindex: '-1' }, c.name), where(c), h('p', { class: 'known' }, c.known)),
      c.order && h('section', { class: 'treat paper' }, h('h3', {}, 'What to order'), h('p', {}, c.order)),
      h('section', { class: 'fit' }, h('div', {}, h('h3', {}, 'You will like it if'), h('ul', {}, like.slice(0, 4).map(t => h('li', {}, icon('check'), t)))), skip.length ? h('div', {}, h('h3', {}, 'Skip it if'), h('ul', {}, skip.map(t => h('li', {}, icon('x'), t)))) : null),
      trip,
      h('section', { class: 'sec' }, h('h3', {}, 'What kind of place'), h('div', { class: 'picks' }, [...c.cats, ...c.feat].map(k => h('button', { class: 'pick', type: 'button', onclick: () => { reset(); (Core.CAT[k] ? S.cats : S.feats).add(k); base(); apply(); } }, KIND[k] ? svg(cut(KIND[k][0])) : null, Core.LABEL(k))))),
      h('section', { class: 'sec' }, h('h3', {}, c.score ? 'Scores, ' + c.score.toFixed(1) + ' overall' : 'Scores'), c.reviews.length ? h('div', { class: 'src' }, c.reviews.map(r => { const s = safeUrl(r.url), via = host(r.url), same = via.includes(r.site.toLowerCase().replace(/[^a-z]/g, '')); return h(s ? 'a' : 'div', { href: s, target: '_blank', rel: 'noopener' }, h('strong', {}, String(r.score)), h('span', {}, r.site, h('small', {}, [r.of && r.of !== 5 ? 'out of ' + r.of : '', r.count ? plural(r.count, 'review') : '', same || !via ? '' : 'read on ' + via].filter(Boolean).join(', '))), s ? icon('go') : null); })) : h('p', { class: 'quiet' }, 'No score collected for this one yet.')),
      c.photos.near.length ? h('section', { class: 'sec' }, h('h3', {}, 'The streets around it'), h('div', { class: 'street' }, c.photos.near.slice(0, 5).map(f => { const fig = h('figure', {}, h('img', { src: safeUrl(f.small), alt: 'A street near ' + c.name, loading: 'lazy', referrerpolicy: 'no-referrer' }), h('figcaption', {}, 'Nearby, not the cafe. ', out(f.page, f.credit))); fig.firstChild.addEventListener('error', () => fig.remove()); return fig; }))) : null,
      h('section', { class: 'sec near' }, h('h3', {}, 'Nearest others'), Core.nearby(c, 4).map(n => row(n.cafe, [n.cafe.hood, h('span', {}, Core.fmtMiles(n.miles))]))))), acts);
  }
  function pull(el) { let y = null, d = 0; const box = $('#detail'); // drag the picture down to put the card back
    el.addEventListener('pointerdown', e => { if (wide() || e.target.closest('a')) return; y = e.clientY; d = 0; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointermove', e => { if (y == null) return; d = Math.max(0, e.clientY - y); box.style.transform = d ? `translateY(${d}px)` : ''; });
    const end = () => { if (y == null) return; y = null; if (d > 80) back(); box.style.transform = ''; }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.style.touchAction = 'none'; }

  /* ---------- the board ---------- */
  let draft = '';
  function drawBoard() {
    const box = $('#board'), inp = h('input', { type: 'search', placeholder: 'Cafe, street or craving', 'aria-label': 'Search cafes', autocomplete: 'off', enterkeyhint: 'search' }); inp.value = draft;
    const body = h('div', { class: 'scroll' }), foot = h('div', { class: 'go' });
    const fill = () => { draft = inp.value; const q = draft.trim(); const top = body.scrollTop, opened = body.querySelector('details')?.open;
      keep(body, () => body.replaceChildren(q ? found(q) : choices(opened, refresh))); if (!q) body.scrollTop = top; feet(q); };
    const feet = q => { const n = results(q ? { q } : {}).length; foot.replaceChildren(...[active() && !q ? h('button', { class: 'do paper', type: 'button', onclick: () => { reset(); fill(); apply({ stay: true }); } }, 'Clear') : null,
      n || !q ? h('button', { class: 'do paper on', type: 'button', 'data-show': '1', onclick: () => { S.q = q; draft = ''; base(); apply(); } }, 'Show ' + plural(n, 'cafe')) : h('button', { class: 'do paper on', type: 'button', onclick: () => { inp.value = ''; fill(); inp.focus(); } }, 'Clear search')].filter(Boolean)); };
    const refresh = () => { apply({ stay: true }); fill(); };
    inp.addEventListener('input', fill); inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const b = foot.querySelector('.on'); if (b?.dataset.show) b.click(); else inp.blur(); /* nothing to show: keep the words */ });
    box.replaceChildren(h('div', { class: 'askline' }, icon('search'), inp, h('button', { type: 'button', 'aria-label': 'Close', onclick: () => { draft = ''; back(); } }, icon('x'))), body, foot); fill(); return inp;
  }
  function choices(open, refresh) {
    const wall = f => f ? FAM[f].wall : '#eef6fb', tog = (on, label, fn, art) => h('button', { class: 'pick', type: 'button', 'aria-pressed': String(!!on), onclick: () => { fn(); refresh(); } }, art, label);
    const flip = (set, k) => set.has(k) ? set.delete(k) : set.add(k);
    const f = document.createDocumentFragment();
    f.append(h('h2', {}, 'Pick a mood'), h('div', { class: 'vibes' }, Core.MOODS.map(([m]) => h('button', { class: 'vibe', type: 'button', 'aria-pressed': String(S.mood === m), style: '--wall:' + wall(MOOD_ART[m][1]), onclick: () => { S.mood = S.mood === m ? null : m; S.saved = false; base(); apply(); } }, svg(cut(MOOD_ART[m][0], { edge: S.mood === m })), m)),
      h('button', { class: 'vibe wide', type: 'button', style: '--wall:' + wall(), onclick: surprise }, svg(cut('cards')), 'Surprise me')),
      h('h2', { style: 'margin-top:30px' }, 'Where'), h('div', { class: 'picks' }, h('button', { class: 'pick', type: 'button', 'aria-pressed': String(S.from?.label === 'Near me'), onclick: () => { base(); nearMe(); } }, icon('here'), 'Near me'), h('button', { class: 'pick', type: 'button', onclick: () => { base(); aim(); } }, icon('spot'), 'Near a spot I pick'), Core.BOROUGHS.map(b => tog(S.boro === b, b === 'Bronx' ? 'The Bronx' : b, () => S.boro = S.boro === b ? '' : b))),
      h('details', { open: open || S.cats.size + S.feats.size > 0 }, h('summary', {}, 'Be more exact', icon('down')), h('h3', {}, 'It has to have'), h('div', { class: 'picks' }, Core.FEATS.map(([k, l]) => tog(S.feats.has(k), l, () => flip(S.feats, k)))),
        Core.GROUPS.map(g => [h('h3', {}, g.label), h('div', { class: 'picks' }, g.cats.map(([k, l]) => tog(S.cats.has(k), l, () => flip(S.cats, k), svg(cut(KIND[k][0], { edge: S.cats.has(k) })))))]), h('h3', {}, 'Also on the map'), h('div', { class: 'picks' }, tog(S.city, 'Dots for ' + CITY.length.toLocaleString('en-US') + ' other licensed shops', () => { S.city = !S.city; }))));
    return f;
  }
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function stations(q) { const words = plain(q).split(/\s+/), seen = new Set(); return q.length < 4 ? [] : STATIONS.filter(([, , n]) => words.every(w => plain(n).includes(w)) && !seen.has(n) && seen.add(n)).sort((a, b) => a[2].length - b[2].length).slice(0, 3); }
  function found(q) {
    const own = results({ q }), all = own.length || !active() ? own : Core.find({ q }), city = Core.find({ q, city: true }), f = h('div', { id: 'found' });
    if (own.length) f.append(h('h2', {}, plural(own.length, 'cafe')), ...own.slice(0, 12).map(c => row(c)));
    else if (all.length) f.append(h('h2', {}, 'Not with your filters on'), h('p', { class: 'quiet', style: 'margin-bottom:8px' }, 'Without them, ' + plural(all.length, 'cafe') + ' would fit.'), ...all.slice(0, 6).map(c => row(c)));
    else { const stops = stations(q);
      f.append(h('h2', {}, 'No picks for “' + q + '”'), h('p', { class: 'quiet', style: 'margin:-6px 0 14px' }, stops.length ? 'Pick a subway stop to see what is close to it.' : city.length ? 'The city’s own list has some, below.' : 'Try a neighborhood, a street or something you crave.'));
      if (stops.length) f.append(h('div', { class: 'picks' }, stops.map(([lon, lat, name]) => h('button', { class: 'pick', type: 'button', onclick: () => { S.q = ''; base(); from(lat, lon, 'Near ' + name); } }, icon('spot'), 'Near ' + name))));
      else if (!city.length) f.append(h('div', { class: 'picks' }, ['matcha', 'cannoli', 'Greenpoint', 'cardamom', 'chess'].filter(w => Core.find({ q: w }).length).map(w => h('button', { class: 'pick', type: 'button', onclick: () => { const i = $('#board input'); i.value = w; i.dispatchEvent(new Event('input')); } }, icon('search'), w)))); }
    if (city.length) f.append(h('h2', { style: 'margin-top:30px' }, 'Other licensed shops'), ...city.slice(0, 8).map(c => row(c)));
    return f;
  }
  function reset() { S.mood = null; S.cats.clear(); S.feats.clear(); S.boro = S.q = ''; S.saved = S.city = false; S.from = null; me?.remove(); me = null; }
  function clear() { reset(); base(); apply(); }
  function surprise() { const list = results(), from = list.length ? list : CAFES, c = from[Math.floor(Math.random() * from.length)]; base(); pool = from; deck = [c, ...from.filter(o => o !== c)]; at = 0; scope = 'all'; drawTop(); drawDeck('deal'); drawMap(); travel(c); }

  // filters changed: new results, new deal, and the map moves only if it has to
  function apply({ stay = false } = {}) {
    pool = results(); drawTop();
    const seen = map && map.getZoom() >= NEAR && !S.boro && !S.q && !S.from && !S.saved ? inView(pool) : [];
    if (seen.length) { deck = seen; scope = 'view'; } else { deck = pool; scope = 'all'; }
    at = 0; drawDeck('deal'); drawMap(); if (view === 'list') drawList();
    if (seen.length || !map) return;
    if (S.from) map.easeTo({ center: [S.from.lon, S.from.lat], zoom: Math.max(13.4, map.getZoom()), duration: 700 });
    else if (pool.length === 1) travel(pool[0]); else if (pool.length && (S.boro || S.q || S.saved)) fit(pool); else overview();
  }

  /* ---------- where you are in the site; the browser's back button always works ---------- */
  let depth = 0, listAt = 0;
  function go(v, id) { depth++; history.pushState({ v, id, depth }, '', v === 'detail' ? '#' + id : location.pathname + location.search); show(v, id); }
  function back() { if (depth > 0) history.back(); else { history.replaceState({ v: 'deck', depth: 0 }, '', location.pathname); show('deck'); } }
  function base() { draft = ''; depth++; history.pushState({ v: 'deck', depth }, '', location.pathname); show('deck'); }
  addEventListener('popstate', e => { const s = e.state || fromHash(); depth = s.depth || 0; show(s.v, s.id); });
  const fromHash = () => { const id = decodeURIComponent(location.hash.slice(1)); return Core.byId[id] ? { v: 'detail', id } : { v: 'deck' }; };
  function sheet(sel, on) { const el = $(sel); clearTimeout(el.t); if (on === !el.hidden && !el.classList.contains('leave')) return; el.classList.remove('enter', 'leave');
    if (on) { el.hidden = false; void el.offsetWidth; el.classList.add('enter'); } else { el.classList.add('leave'); el.t = setTimeout(() => { el.hidden = true; el.classList.remove('leave'); }, calm ? 0 : 170); } }
  function show(v, id) {
    const was = view; if (was === 'list') listAt = $('#list .scroll')?.scrollTop || 0; view = v; openId = v === 'detail' ? id : null; aimOff();
    const c = id && Core.byId[id], under = v === 'detail' && was === 'list';
    if (v === 'list' && was !== 'detail') drawList();
        if (v === 'detail') { drawDetail(c); if (!c.city) { const i = deck.indexOf(c); if (i >= 0) at = i; else { deck = [c, ...deck.filter(o => o !== c)]; at = 0; } drawDeck(); } }
    if (v === 'board') { const inp = drawBoard(); if (wide()) setTimeout(() => inp.focus(), 60); }
    sheet('#list', v === 'list' || (under && wide())); if (v === 'list' && was === 'detail') { drawList(); $('#list .scroll').scrollTop = listAt; } sheet('#detail', v === 'detail'); sheet('#board', v === 'board');
    document.body.dataset.view = v; const cover = v === 'detail' || v === 'board'; for (const s of ['#top', '#deck', '#dock', '#tools', '#list']) $(s).inert = cover && (!wide() || s !== '#tools'); $('#deck').style.visibility = v === 'list' || under ? 'hidden' : '';
    drawDock(); pad(); drawTools(); mark();
    if (v === 'detail') { travel(c, true); if (was !== 'detail' || true) setTimeout(() => $('#detail .title')?.focus({ preventScroll: true }), 40); }
    else if (was === 'detail' && v === 'deck' && cur()) travel(cur());
    $('#map').inert = v === 'board' && !wide();
    if (was !== v && (was === 'detail' || was === 'board') && v !== 'detail' && v !== 'board') (was === 'board' ? $('#ask') : v === 'list' ? [...document.querySelectorAll('#list .row')].find(x => x.querySelector('[data-save]')?.dataset.save === cur()?.id)?.querySelector('.open') : $('#deck .card:not(.under) .tap'))?.focus({ preventScroll: true });
  }
  $('#ask').addEventListener('click', () => go('board'));
  addEventListener('keydown', e => { const typing = e.target.matches('input'); if (e.key === 'Escape') { if (aiming) aimOff(); else if (view !== 'deck') back(); } if (typing) return; if (view === 'deck' && !e.target.closest('#map')) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); } if (e.key === '/' && view !== 'board') { e.preventDefault(); go('board'); } });

  /* ---------- the map ---------- */
  const NEAR = 11.9; // closer than this the neighbourhood badges break into pins
  const HOME = () => wide() ? { center: [-73.93, 40.725], zoom: 10.75 } : { center: [-73.955, 40.735], zoom: 10.35 };
  const FONT = ['Noto Sans Regular'], FONTB = ['Noto Sans Bold'];
  const ramp = (...s) => ['interpolate', ['exponential', 1.5], ['zoom'], ...s];
  // the five boroughs as one bright sheet: the cut runs through the middle of the rivers, so only the water edge shows. It runs on up the Hudson, which the tiles tag as a lake there
  const CITYLINE = [[-73.911, 40.9155], [-73.9065, 40.93], [-73.9005, 40.95], [-73.8925, 40.97], [-73.8845, 41.0], [-73.9005, 41.0], [-73.9085, 40.97], [-73.9175, 40.95], [-73.9235, 40.93], [-73.9275, 40.915], [-73.9335, 40.90], [-73.94, 40.885], [-73.9475, 40.87], [-73.956, 40.85], [-73.985, 40.80], [-74.012, 40.757], [-74.022, 40.722], [-74.03, 40.70], [-74.052, 40.685], [-74.052, 40.655], [-74.09, 40.6485], [-74.12, 40.6425], [-74.146, 40.6415], [-74.175, 40.645], [-74.187, 40.6455], [-74.199, 40.636], [-74.203, 40.62], [-74.203, 40.605], [-74.209, 40.59], [-74.218, 40.575], [-74.225, 40.56], [-74.243, 40.553], [-74.249, 40.543], [-74.247, 40.525], [-74.258, 40.508], [-74.265, 40.495], [-74.22, 40.475], [-74.0, 40.49], [-73.88, 40.53], [-73.755, 40.57], [-73.737, 40.585], [-73.738, 40.594], [-73.748, 40.61], [-73.768, 40.618], [-73.768, 40.627], [-73.741, 40.637], [-73.741, 40.647], [-73.726, 40.652], [-73.7265, 40.683], [-73.7295, 40.70], [-73.7295, 40.722], [-73.7005, 40.7395], [-73.7015, 40.7515], [-73.722, 40.757], [-73.738, 40.77], [-73.758, 40.785], [-73.775, 40.81], [-73.75, 40.84], [-73.765, 40.873], [-73.785, 40.878], [-73.80, 40.882], [-73.823, 40.8895], [-73.838, 40.8945], [-73.8385, 40.904], [-73.861, 40.9015], [-73.878, 40.907], [-73.8965, 40.9115], [-73.911, 40.9155]];
  const green = ['any', ['match', ['get', 'subclass'], ['park', 'garden', 'golf_course', 'nature_reserve', 'recreation_ground', 'cemetery'], true, false], ['match', ['get', 'class'], ['wood', 'grass'], true, false]];
  const road = (id, classes, w, min, f = []) => ({ id, type: 'line', source: 'v', 'source-layer': 'transportation', minzoom: min, filter: ['all', ['match', ['get', 'class'], classes, true, false], ['!=', ['get', 'brunnel'], 'tunnel'], ...f], layout: { 'line-cap': 'butt', 'line-join': 'miter' }, paint: { 'line-color': W, 'line-width': w } });
  const ROADS = (tag, bridge) => { const f = [[bridge ? '==' : '!=', ['get', 'brunnel'], 'bridge']]; return [road('path' + tag, ['path', 'pedestrian'], ramp(14, .6, 18, 5), 14.5, f), road('minor' + tag, ['minor', 'service'], ramp(12.5, .5, 14, 2, 16, 6, 18, 18), 12.8, f),
    road('mid' + tag, ['tertiary', 'secondary'], ramp(11, .5, 13, 2.4, 16, 9, 18, 24), 11.3, f), road('main' + tag, ['primary', 'trunk', 'motorway'], ramp(9, .8, 11, 1.7, 13, 3.6, 16, 12, 18, 30), 9, f)]; };
  const SEA = ['match', ['get', 'class'], ['lake', 'pond', 'swimming_pool'], false, true];
  const STYLE = () => ({ version: 8, glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { v: { type: 'vector', url: 'https://tiles.openfreemap.org/planet', attribution: '<a href="https://openfreemap.org" target="_blank">OpenFreeMap</a> © <a href="https://www.openmaptiles.org/" target="_blank">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap contributors</a>' },
      line: { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [CITYLINE] }, properties: {} } }, veil: { type: 'geojson', data: { type: 'Feature', geometry: { type: 'Polygon', coordinates: [[[-76, 39], [-72, 39], [-72, 42], [-76, 42], [-76, 39]], CITYLINE] }, properties: {} } }, art: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
      stops: { type: 'geojson', data: { type: 'FeatureCollection', features: STATIONS.map(([a, b, name]) => pt(a, b, { name })) } }, other: { type: 'geojson', data: { type: 'FeatureCollection', features: CITY.map(c => pt(c.lon, c.lat, { id: c.id, name: c.name })) } } },
    layers: [{ id: 'bg', type: 'background', paint: { 'background-color': '#e3eee6' } }, { id: 'nyc', type: 'fill', source: 'line', paint: { 'fill-color': '#fff2c4', 'fill-antialias': false } },
      { id: 'green', type: 'fill', source: 'v', 'source-layer': 'landcover', filter: green, paint: { 'fill-color': '#a5dd8b' } }, { id: 'graves', type: 'fill', source: 'v', 'source-layer': 'landuse', filter: ['match', ['get', 'class'], ['cemetery', 'pitch', 'playground', 'zoo'], true, false], paint: { 'fill-color': '#c4e8a8' } },
      { id: 'sand', type: 'fill', source: 'v', 'source-layer': 'landcover', filter: ['==', ['get', 'class'], 'sand'], paint: { 'fill-color': '#ffdf7e' } },
      ...ROADS('', false), { id: 'lakes', type: 'fill', source: 'v', 'source-layer': 'water', filter: ['match', ['get', 'class'], ['lake', 'pond'], true, false], paint: { 'fill-color': '#74cdf2' } }, // under the veil, so lakes outside the city fade with the land
      { id: 'veil', type: 'fill', source: 'veil', paint: { 'fill-color': '#e3eee6', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 9.5, .94, 11.5, .8], 'fill-antialias': false } },
      { id: 'water-shade', type: 'fill', source: 'v', 'source-layer': 'water', filter: SEA, paint: { 'fill-color': '#48a6d4' } }, { id: 'water', type: 'fill', source: 'v', 'source-layer': 'water', filter: SEA, paint: { 'fill-color': '#74cdf2', 'fill-translate': ['interpolate', ['linear'], ['zoom'], 9, ['literal', [1.5, 1.5]], 12, ['literal', [3, 3]], 16, ['literal', [5, 5]]] } },
      { id: 'blocks-shade', type: 'fill', source: 'v', 'source-layer': 'building', minzoom: 15, paint: { 'fill-color': '#e3cf96', 'fill-translate': [2, 2], 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.6, 1] } }, { id: 'blocks', type: 'fill', source: 'v', 'source-layer': 'building', minzoom: 15, paint: { 'fill-color': '#ffeaa8', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 15, 0, 15.6, 1] } },
      ...ROADS('over', true),
      { id: 'names', type: 'symbol', source: 'v', 'source-layer': 'transportation_name', minzoom: 14, filter: ['match', ['get', 'class'], ['minor', 'tertiary', 'secondary', 'primary'], true, false], layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:en'], ['get', 'name']], 'text-font': FONT, 'text-size': ['interpolate', ['linear'], ['zoom'], 14, 11, 17, 14], 'symbol-spacing': 340, 'text-padding': 12 }, paint: { 'text-color': '#7a7458', 'text-halo-color': W, 'text-halo-width': 1.4 } },
      { id: 'other', type: 'circle', source: 'other', minzoom: 12.5, layout: { visibility: 'none' }, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 12.5, 2, 16, 5], 'circle-color': W, 'circle-stroke-color': '#98a6bd', 'circle-stroke-width': 2 } },
      { id: 'stops', type: 'symbol', source: 'stops', minzoom: 14, layout: { 'icon-image': 'stop', 'icon-size': .5, 'text-field': ['step', ['zoom'], '', 15, ['get', 'name']], 'text-font': FONTB, 'text-size': 12, 'text-anchor': 'left', 'text-offset': [.9, 0], 'text-optional': true, 'text-max-width': 8 }, paint: { 'text-color': '#4d5b82', 'text-halo-color': W, 'text-halo-width': 1.5 } },
      ...[['letters', true, 12.4], ['scenery', false, 14.8]].map(([id, words, gone]) => ({ id, type: 'symbol', source: 'art', filter: ['==', ['get', 'words'], words], layout: { 'icon-image': ['get', 'icon'], 'icon-allow-overlap': true, 'icon-ignore-placement': true, 'icon-rotate': ['get', 'turn'], 'icon-rotation-alignment': 'viewport', 'icon-size': words ? ['interpolate', ['exponential', 1.5], ['zoom'], 9, ['*', ['get', 'size'], .56], 13, ['*', ['get', 'size'], 2.85]] : ['interpolate', ['linear'], ['zoom'], 9, ['*', ['get', 'size'], .3], 10.4, ['*', ['get', 'size'], .5], 13, ['*', ['get', 'size'], .72], 16, ['get', 'size']] }, paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], ...(words ? [9.8, 0, 10.2, 1] : []), gone, 1, gone + .7, 0] } }))] });
  const pt = (lon, lat, properties) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties });

  // landmarks, softer than the pins so they never compete. 100 x 100 each
  const LAND = {
    liberty: ['M46 0L56 6L58 14L64 24L70 38L68 62H78V78H86V94H14V78H22V62H34L32 42L40 30L38 16Z', p('M22 62H78V78H22Z', '#f3e3c0') + p('M14 78H86V94H14Z', '#e0c995') + p('M40 24H62L70 62H32Z', '#7fd1b4') + p('M52 24H62L70 62H56Z', '#58b596') + p('M43 14H57V26H43Z', '#7fd1b4') + p('M38 16L42 8L46 13L50 5L54 13L58 8L62 16Z', '#58b596') + p('M36 34L24 12L31 9L43 28Z', '#7fd1b4') + p('M20 10L28 -4L35 9Z', Y)],
    empire: ['M48 -6H52V8H58V22H66V44H74V96H26V44H34V22H42V8H48Z', p('M48 -6H52V10H48Z', '#8ea6bd') + p('M42 8H58V24H42Z', '#f7fbff') + p('M34 22H66V46H34Z', '#f7fbff') + p('M26 44H74V96H26Z', '#f7fbff') + p('M50 8H58V22H66V44H74V96H50Z', '#c9dbe9') + ln('M33 52V90M42 30V90M58 30V90M67 52V90', '#9fb8cc', 3)],
    bridge: ['M-34 74L0 62L20 24L22 14H34L38 30H62L66 14H78L80 24L100 62L134 74V84H-34Z', ln('M-34 72Q8 62 27 22Q50 72 73 22Q92 62 134 72', '#8ea6bd', 3) + ln('M-14 66V76M0 60V76M12 48V76M38 40V76M50 50V76M62 40V76M88 48V76M100 60V76M114 66V76', '#8ea6bd', 1.6) + p('M20 14H35V94H20ZM65 14H80V94H65Z', '#e9b98c') + p('M25 34H30V60H25ZM70 34H75V60H70Z', '#74cdf2') + p('M-34 74H134V82H-34Z', '#fff')],
    wheel: ['M50 2A44 44 0 0 1 66 87L74 100H26L34 87A44 44 0 0 1 50 2Z', p('M50 44L78 100H68L50 62L32 100H22Z', '#86a4ff') + '<circle cx="50" cy="46" r="38" fill="none" stroke="#fff" stroke-width="7"/>' + ln('M50 8V84M12 46H88M23 19L77 73M77 19L23 73', '#fff', 3) + [[50, 8, R], [77, 19, Y], [88, 46, P], [77, 73, G], [50, 84, R], [23, 73, Y], [12, 46, P], [23, 19, G]].map(a => `<path d="M${a[0] - 7} ${a[1] - 5}H${a[0] + 7}L${a[0] + 5} ${a[1] + 7}H${a[0] - 5}Z" fill="${a[2]}"/>`).join('')],
    globe: ['M50 4A40 40 0 0 1 64 81L76 96H24L36 81A40 40 0 0 1 50 4Z', p('M42 80H58L76 96H24Z', '#b9cad9') + ci(50, 44, 39, '#eaf5fb') + '<g fill="none" stroke="#7f9bb3" stroke-width="3.500"><circle cx="50" cy="44" r="38"/><ellipse cx="50" cy="44" rx="17" ry="38"/><path d="M12 44H88M18 25H82M18 63H82"/></g>' + p('M28 24L48 20L44 40L32 48L24 38ZM54 50L70 46L66 66L56 70Z', '#7f9bb3')],
    ferry: ['M18 40H82V52H98L88 76H12L2 52H18Z', p('M2 52H98L88 76H12Z', '#ff8a3c') + p('M18 38H82V54H18Z', '#ffb066') + p('M30 26H70V40H30Z', '#ffb066') + ln('M24 46H76', '#fff', 5) + ln('M36 33H64', '#fff', 4) + p('M46 12H54V26H46Z', N) + p('M-6 76L6 71L18 77L30 71L42 77L54 71L66 77L78 71L90 77L106 72V82H-6Z', '#fff')],
    boat: ['M46 6L78 60H90L80 78H20L10 60H40Z', p('M48 6L80 58H48Z', '#fff') + p('M44 18V58H20Z', '#ff8db4') + p('M10 62H90L80 78H20Z', '#2d5be3')],
    whale: ['M4 60L16 40L44 32L66 40L78 30L74 14L88 22L102 14L98 34L84 50L70 72H22Z', p('M4 60L16 40L44 32L66 40L80 30L74 14L88 22L102 14L98 34L84 50L70 72H22Z', '#5f7fd0') + p('M4 60L30 58L70 72H22Z', '#fff') + p('M22 47H28V53H22Z', N) + ln('M32 28V12M32 14L22 6M32 14L42 6', '#fff', 4)],
    plane: ['M50 0L58 14V38L98 62V72L58 60V80L70 92V98L50 92L30 98V92L42 80V60L2 72V62L42 38V14Z', p('M50 0L58 14V80L50 92L42 80V14Z', '#fff') + p('M58 38L98 62V72L58 60ZM42 38L2 62V72L42 60Z', '#c9dbe9') + p('M42 80L30 92V98L50 92L70 98V92L58 80L50 88Z', R)],
    field: ['M50 6L96 36L84 80H16L4 36Z', p('M50 6L96 36L84 80H16L4 36Z', '#fff') + p('M50 18L82 40L74 70H26L18 40Z', '#7cc862') + p('M50 38L66 54L50 70L34 54Z', '#ffcf8a') + p('M50 45L59 54L50 63L41 54Z', '#7cc862')],
    beach: ['M50 6L96 48H54V92H46V48H4Z', p('M46 40H54V94H46Z', '#fff') + p('M50 6L96 48H4Z', '#ff8db4') + p('M50 6L34 48H18ZM50 6L66 48H82Z', '#fff')],
    tree: ['M50 4L84 52H70L92 80H56V98H44V80H8L30 52H16Z', p('M44 76H56V98H44Z', '#b57b4f') + p('M50 4L84 52H70L92 80H8L30 52H16Z', '#4fb267') + p('M50 4L84 52H70L92 80H50Z', '#3a9a58')]
  };
  const SPOTS = [['liberty', -74.0465, 40.6885, .62], ['empire', -73.9857, 40.7484, .6], ['bridge', -73.9965, 40.7058, .62], ['wheel', -73.979, 40.572, .7], ['globe', -73.8448, 40.7464, .66], ['ferry', -74.062, 40.662, .62], ['boat', -73.79, 40.835, .5], ['whale', -73.985, 40.525, .72], ['plane', -73.782, 40.644, .7],
    ['field', -73.9262, 40.8296, .55], ['beach', -73.835, 40.572, .55], ['tree', -73.9665, 40.7815, .42], ['tree', -73.9585, 40.7935, .34], ['tree', -73.970, 40.6605, .42], ['tree', -73.889, 40.897, .42], ['tree', -73.808, 40.868, .46], ['tree', -74.133, 40.588, .46], ['tree', -73.834, 40.716, .36], ['boat', -74.02, 40.60, .42]];
const LETTERS = [['Manhattan', -73.9965, 40.7815, -61.5, .4], ['Brooklyn', -73.935, 40.622, 0, .62], ['Queens', -73.80, 40.692, 0, .62], ['The Bronx', -73.848, 40.8645, 0, .54], ['Staten Island', -74.155, 40.578, 0, .5]]; // Manhattan floats on the Hudson, the rest are cut through the land
  const load = (src, w, hh) => new Promise(ok => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = hh; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, w, hh); ok(x.getImageData(0, 0, w, hh)); }; im.onerror = () => ok(null); im.src = src; });
  async function scenery() {
    for (const [k, [d, art]] of Object.entries(LAND)) { const b = k === 'bridge' ? [-40, -10, 184, 116] : [-10, -10, 124, 124], img = await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${b[2] * 2}" height="${b[3] * 2}" viewBox="${b.join(' ')}"><path d="${d}" ${SH} transform="translate(5 5)"/>${art}</svg>`), b[2] * 2, b[3] * 2); if (img) map.addImage(k, img, { pixelRatio: 2 }); }
    const stop = await load('data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 32 32"><path d="M3 4L28 2L30 29L2 30Z" fill="#fff"/><path d="M6 7L26 5L27 26L5 27Z" fill="#4d5b82"/><path d="M10 22V11L16 17L22 11V22" fill="none" stroke="#fff" stroke-width="3.500"/></svg>`), 64, 64); if (stop) map.addImage('stop', stop, { pixelRatio: 2 });
    try { await document.fonts.load('400 60px "Londrina Solid"'); } catch (e) { /* falls back to the system face */ }
    LETTERS.forEach(([t], i) => { const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), f = '400 104px "Londrina Solid", "Arial Narrow", sans-serif'; x.font = f; c.width = x.measureText(t).width + 30; c.height = 130; x.font = f; x.textBaseline = 'middle'; if (i) { x.fillStyle = '#48a6d4'; x.fillText(t, 10, 66); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#74cdf2'; x.fillText(t, 14, 70); } else { x.fillStyle = '#48a6d4'; x.fillText(t, 15, 71); x.fillStyle = '#fff'; x.fillText(t, 10, 66); } map.addImage('t' + i, x.getImageData(0, 0, c.width, c.height), { pixelRatio: 2 }); });
    map.getSource('art').setData({ type: 'FeatureCollection', features: [...LETTERS.map((l, i) => pt(l[1], l[2], { icon: 't' + i, words: true, turn: l[3], size: l[4] })), ...SPOTS.map(s => pt(s[1], s[2], { icon: s[0], words: false, turn: 0, size: s[3] * 1.1 }))] });
  }

  const isFar = () => map.getZoom() < NEAR && pool.length > 14; // a handful of results never hides behind a number
  const pins = new Map(), lone = { m: null }; let badges = [], loners = new Set(), me = null, lastKey = '';
  function pinFor(c) {
    if (pins.has(c.id)) return pins.get(c.id);
    const [k, f] = kindOf(c), el = h('button', { class: 'pin' + (Core.saved.has(c.id) ? ' saved' : ''), type: 'button', tabindex: '-1', 'aria-label': c.name + ', ' + c.hood, style: '--kind:' + FAM[f].color, html: cut(k, { edge: true, cls: 'cutout' }) + '<i class="chip"></i><i class="kept"></i>' }, h('span', { class: 'tag' }, c.name));
    el.addEventListener('click', e => { e.stopPropagation(); if (aiming) return; if (cur() === c && view === 'deck') return go('detail', c.id); if (view === 'detail') return go('detail', c.id); choose(c); });
    const o = { el, on: false, m: new maplibregl.Marker({ element: el }).setLngLat([c.lon, c.lat]) }; pins.set(c.id, o); return o;
  }
  function choose(c) { let i = deck.indexOf(c); if (i < 0) { deck = [c, ...deck]; i = 0; } at = i; if (view === 'list') base(); drawDeck('deal'); mark(); travel(c); say(c.name); }
  const hot = (id, on) => pins.get(id)?.el.classList.toggle('hot', on);
  const xy = (c, z) => { const s = 512 * 2 ** z, r = c.lat * Math.PI / 180; return [(c.lon + 180) / 360 * s, (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * s]; };
  function mark() { const c = openId ? Core.byId[openId] : cur(); lone.m?.remove(); lone.m = null;
    if (map && c && c.city) lone.m = new maplibregl.Marker({ element: h('div', { class: 'pin picked lone' }, h('span', { class: 'tag' }, c.name)) }).setLngLat([c.lon, c.lat]).addTo(map);
    for (const [id, o] of pins) { const on = c && id === c.id; o.el.classList.toggle('picked', !!on); } if (map && c && !c.city) { const o = pinFor(c); if (!o.on) { o.m.addTo(map); o.on = true; } o.el.classList.add('picked'); tuck(); if (isFar()) for (const [id, q] of pins) if (q.on && id !== c.id && !loners.has(id)) { q.m.remove(); q.on = false; } } }
  const shapeFor = (name, s) => { const n = seed(name), k = 7 + n % 3, pts = []; for (let i = 0; i < k; i++) { const a = i / k * 6.283 + (n % 7) / 7, r = 44 + ((n >> (i * 3)) % 8) - 4; pts.push((50 + Math.cos(a) * r).toFixed(1) + ' ' + (50 + Math.sin(a) * r).toFixed(1)); } const d = 'M' + pts.join('L') + 'Z'; return `<svg class="shape" viewBox="0 0 108 108"><path d="${d}" ${SH} transform="translate(${400 / s} ${400 / s})"/><path d="${d}" fill="#fff"/></svg>`; };
  const size = n => Math.round(34 + Math.min(34, Math.sqrt(n) * 5.6));
  function drawMap(force = true) {
    if (!map) return; const z = map.getZoom(), far = isFar(), key = far + '|' + Math.round(z * 4); if (!force && key === lastKey) return; lastKey = key; document.body.classList.toggle('far', far);
    const want = new Set(far ? [] : pool.map(c => c.id)), top = cur(); if (top) want.add(top.id); if (openId && !Core.byId[openId].city) want.add(openId);
    badges.forEach(b => b.remove()); badges = []; loners = new Set();
    if (far) { // neighbourhoods that would touch are counted under the largest of them
      const hoods = {}; for (const c of pool) (hoods[c.hood] ||= []).push(c); const groups = [], gap = wide() ? 82 : 78;
      for (const [name, cs] of Object.entries(hoods).sort((a, b) => b[1].length - a[1].length)) { const mid = { lat: cs.reduce((s, c) => s + c.lat, 0) / cs.length, lon: cs.reduce((s, c) => s + c.lon, 0) / cs.length }, [x, y] = xy(mid, z), g = groups.find(o => o.boro === cs[0].boro && Math.hypot(o.x - x, (o.y - y) * .9) < gap) || groups.find(o => Math.hypot(o.x - x, o.y - y) < gap * .72); if (g) { g.cs.push(...cs); g.more = (g.more || 0) + 1; } else groups.push({ name, mid, x, y, cs: [...cs], boro: cs[0].boro }); }
      for (let k = 0; k < 4; k++) for (const a of groups) for (const b of groups) if (a !== b && Math.abs(a.y - b.y) < 60 && a.x <= b.x && b.x - a.x < 90) { const push = (90 - (b.x - a.x)) / 2; a.x -= push; b.x += push; a.dx = (a.dx || 0) - push; b.dx = (b.dx || 0) + push; }
      for (const g of groups) if (g.dx) { const d = Math.max(-20, Math.min(20, g.dx)); g.x += d - g.dx; g.dx = d; }
      if (top) { const [tx, ty] = xy(top, z); for (const g of groups) { const gap = g.x - tx, half = size(g.cs.length) / 2, need = half + 3; if (g.cs.length > 1 && ty - 44 < g.y + half && ty + 4 > g.y - half && Math.abs(gap) < need) g.clear = (gap < 0 ? -1 : 1) * (need - Math.abs(gap)); }
        for (const a of groups) if (a.clear) for (const b of groups) if (b !== a && b.cs.length > 1 && Math.abs(a.y - b.y) < 56) { const at = a.x + a.clear, d = b.x - at; if (Math.sign(d) === Math.sign(a.clear) && Math.abs(d) < 76) b.clear = Math.sign(d) * (76 - Math.abs(d)); } } // and the next badge makes room too // step aside for the cafe on the card
      const label = g => g.name + (g.more > 2 ? ' area' : ''), many = groups.filter(g => g.cs.length > 1).sort((a, b) => a.y - b.y), X = g => g.x + (g.clear || 0), Yy = g => g.y + (g.drop || 0);
      for (const a of many) for (const b of many) { const over = Yy(a) + size(a.cs.length) / 2 + (label(a).length > 13 ? 31 : 17) - (Yy(b) - size(b.cs.length) / 2); if (b.y > a.y + 24 && over > 0 && Math.abs(X(a) - X(b)) < 34 + size(b.cs.length) / 2) b.drop = Math.min(22, (b.drop || 0) + over); } // a badge never sits on the name above it
      for (const g of groups) { const n = g.cs.length, s = size(n); if (n === 1) { const o = pinFor(g.cs[0]); want.add(g.cs[0].id); loners.add(g.cs[0].id); o.el.classList.remove('dot'); if (!o.on) { o.m.addTo(map); o.on = true; } continue; } // one cafe needs no number: it is its own pin
        const el = h('button', { class: 'hoodpin', type: 'button', style: `--s:${s}px`, 'aria-label': `${g.name}${g.more ? ' and around' : ''}, ${plural(n, 'cafe')}. Zoom in` }, h('span', { class: 'in' }, svg(shapeFor(g.name, s)), h('span', { class: 'n' }, n), h('span', { class: 'h' }, label(g))));
        el.addEventListener('click', e => { e.stopPropagation(); if (aiming) return; fit(g.cs, NEAR + .5, true); }); badges.push(new maplibregl.Marker({ element: el, anchor: 'top', offset: [(g.dx || 0) + (g.clear || 0), (g.drop || 0) - s / 2] }).setLngLat([g.mid.lon, g.mid.lat]).addTo(map)); }
    } else { const placed = [], gap = z > 15.5 ? 18 : 31; // best cafes get the full cut-out, crowded ones wait as a scrap of the same paper until there is room
      for (const c of [top, ...pool].filter(Boolean)) { const o = pinFor(c), [x, y] = xy(c, z), hit = c !== top && placed.some(q => Math.hypot(q[0] - x, q[1] - y) < gap); o.el.classList.toggle('dot', hit); if (!hit) placed.push([x, y]); if (!o.on) { o.m.addTo(map); o.on = true; } } }
    for (const [id, o] of pins) if (o.on && !want.has(id)) { o.m.remove(); o.on = false; }
    map.getLayer('other') && map.setLayoutProperty('other', 'visibility', S.city ? 'visible' : 'none'); mark(); drawTools();
  }
  function tuck() { // the name under the chosen pin slides sideways rather than leaving the screen
    const c = openId ? Core.byId[openId] : cur(), t = c && pins.get(c.id)?.el.querySelector('.tag'); if (!t) return; const v = pane(), x = map.project([c.lon, c.lat]).x, w = t.offsetWidth / 2 + 6, by = x < v.l || x > v.r ? 0 : Math.max(v.l + w - x, Math.min(0, v.r - w - x)); t.style.setProperty('--tuck', Math.round(by) + 'px'); }
  // the part of the map you can actually see
  const lying = () => !wide() && innerWidth >= 760; // a phone on its side: cards left, map right
  const deckTop = () => innerHeight - parseFloat(getComputedStyle($('#deck')).bottom) - Math.max(176, $('#deck').lastElementChild?.offsetHeight || 0) - 14; // 14 is the peek of the cards behind
  function pane() { const r = $('#map').getBoundingClientRect(), wd = wide(), side = lying(); return { l: wd ? 440 : side ? 450 : 8, t: wd ? 20 : side ? 8 : $('#top').getBoundingClientRect().bottom + 6, r: r.width - 12, b: r.height - (wd || side ? 20 : innerHeight - deckTop()) }; }
  function inView(list) { const v = pane(); return list.filter(c => { const q = map.project([c.lon, c.lat]); return q.x > v.l && q.x < v.r && q.y > v.t && q.y < v.b; }); }
  function pad() { if (!map) return; const H = innerHeight, wd = wide(); map.setPadding(wd || lying() ? { left: lying() ? 450 : 424, top: 0, right: 0, bottom: 0 } : view === 'detail' ? { left: 0, right: 0, top: 30, bottom: H - Math.max(60, H > 600 ? 148 : 60) } : { left: 0, right: 0, top: 62, bottom: H - deckTop() }); }
  function redeal() { // you moved the map: deal what is in view, but keep the card you were reading if it is still there
    if (view === 'detail' || view === 'board') return; const top = cur(), far = map.getZoom() < 10.9 && !S.boro;
    let next = far ? pool : inView(pool); scope = far ? 'all' : 'view'; const keep = top && next.includes(top);
    if (keep && !far) next = [top, ...next.filter(c => c !== top)]; deck = next; at = keep ? deck.indexOf(top) : 0; drawDeck(keep ? null : 'deal'); drawMap(); if (view === 'list') drawList();
  }
  function travel(c, peek) { if (!map || !c) return; mark(); const z = map.getZoom(), to = Math.max(peek ? 14.4 : 13.4, z), q = map.project([c.lon, c.lat]), v = pane(); drawTools();
    if (!peek && z >= 13 && q.x > v.l + 40 && q.x < v.r - 40 && q.y > v.t + 60 && q.y < v.b - 20) return; // already in plain sight: the pin stands up, the map stays still
    const o = { center: [c.lon, c.lat], zoom: to }; calm ? map.jumpTo(o) : map.flyTo({ ...o, curve: 1.25, speed: 1.7, maxDuration: 1300 }); }
  function fit(list, min = 0, user = false) { const b = new maplibregl.LngLatBounds(); list.forEach(c => b.extend([c.lon, c.lat])); const cam = map.cameraForBounds(b, { padding: wide() ? 70 : 48, maxZoom: 15 }); if (cam) map.easeTo({ center: cam.center, zoom: Math.max(min, cam.zoom), duration: calm ? 0 : 650 }, { user }); }
  function overview() { // the whole city, nudged so the cafe on the card is never hidden behind it
    const o = HOME(), c = cur(); if (c && !wide() && !lying()) { const mid = (62 + deckTop()) / 2, [, y] = xy(c, o.zoom), [, my] = xy({ lon: o.center[0], lat: o.center[1] }, o.zoom), at = mid + y - my, lo = pane().t + 54, hi = deckTop() - 14, by = at < lo ? at - lo : at > hi ? at - hi : 0;
      if (by) { const s = 512 * 2 ** o.zoom, n = Math.PI * (1 - 2 * (my + by) / s); o.center = [o.center[0], Math.atan(Math.sinh(n)) * 180 / Math.PI]; } }
    map.easeTo({ ...o, duration: calm ? 0 : 700 }); }
  function drawTools() {
    const z = map ? map.getZoom() : 10, tool = (name, label, fn) => h('button', { class: 'tool paper', type: 'button', 'aria-label': label, title: label, onclick: fn }, icon(name)), key = (z > 11.3) + '' + wide() + !!map; if ($('#tools').dataset.k === key) return; $('#tools').dataset.k = key;
    $('#tools').replaceChildren(...[map && z > 11.3 && tool('out', 'Whole city', () => { scope = 'all'; deck = pool; at = 0; drawDeck('deal'); overview(); if (view === 'list') drawList(); }), wide() && map && tool('plus', 'Zoom in', () => map.zoomTo(z2(1), {}, { user: true })), wide() && map && tool('minus', 'Zoom out', () => map.zoomTo(z2(-1), {}, { user: true })), tool('here', 'Near me', nearMe)].filter(Boolean));
  }
  const z2 = d => Math.round(map.getZoom() * 2) / 2 + d;

  /* near me, or near a spot you point at */
  function from(lat, lon, label) { S.from = { lat, lon, label }; aimOff(); me?.remove(); if (map) me = new maplibregl.Marker({ element: h('div', { class: 'me', html: `<svg viewBox="-4 -4 32 32"><path d="${I.spot}" ${SH} transform="translate(2 2)"/><path d="${I.spot}" fill="${N}" stroke="#fff" stroke-width="2"/><path d="M9 7H15V12H9Z" fill="#fff"/></svg>` }), anchor: 'bottom' }).setLngLat([lon, lat]).addTo(map); apply(); }
  function nearMe() { if (!navigator.geolocation) return aim(true); note('Finding you'); navigator.geolocation.getCurrentPosition(p => from(p.coords.latitude, p.coords.longitude, 'Near me'), () => aim(true), { timeout: 8000, maximumAge: 60000 }); }
  function aim(failed) { if (!map) return note('The map did not load, so a spot cannot be picked.'); aiming = true; document.body.classList.add('aim'); note(failed ? 'No location from your browser. Tap where you are.' : 'Tap the map where you will be.', 'Cancel', aimOff); }
  function aimOff() { aiming = false; document.body.classList.remove('aim'); note(''); }

  function startMap() {
    if (!window.maplibregl) return;
    try { map = new maplibregl.Map({ container: 'map', style: STYLE(), ...HOME(), minZoom: 9, maxZoom: 18, maxBounds: [[-74.75, 40.32], [-73.2, 41.1]], dragRotate: false, pitchWithRotate: false, touchPitch: false, attributionControl: false, fadeDuration: calm ? 0 : 150 }); }
    catch (e) { map = null; return; }
    map.touchZoomRotate.disableRotation(); map.keyboard.disableRotation(); map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-left');
    pad(); map.jumpTo(HOME()); map.once('style.load', scenery); map.on('zoom', () => drawMap(false)); map.on('moveend', e => { drawMap(false); tuck(); if (e.originalEvent || e.user) redeal(); });
    map.on('click', e => { if (aiming) return from(e.lngLat.lat, e.lngLat.lng, 'Near your spot'); const f = S.city && map.getLayer('other') && map.queryRenderedFeatures([[e.point.x - 12, e.point.y - 12], [e.point.x + 12, e.point.y + 12]], { layers: ['other'] })[0]; if (f) return go('detail', f.properties.id); if (view === 'detail' || view === 'list') back(); });
    map.on('contextmenu', e => from(e.lngLat.lat, e.lngLat.lng, 'Near your spot')); map.on('error', e => { console.warn('map', e.error && e.error.message); /* a missing tile leaves plain paper, the deck still works */ });
  }

  let raf; const relay = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { measure(); pad(); $('#tools').dataset.k = ''; drawTools(); drawDeck(); }); };
  addEventListener('resize', relay);
  pool = deck = results(); startMap(); drawTop(); drawDeck(); drawTools(); drawMap();
  const first = fromHash(); history.replaceState({ v: 'deck', depth: 0 }, '', location.pathname); if (first.id) go('detail', first.id);
  window.PROTO = { open: id => go('detail', id), home: () => { reset(); base(); apply(); overview(); }, mood: m => { S.mood = m; base(); apply(); }, search: t => { if (view !== 'board') go('board'); const i = $('#board input'); i.value = t; i.dispatchEvent(new Event('input')); }, map: () => map, board: () => go('board'), list: showList, saved: showSaved, step };
})();
