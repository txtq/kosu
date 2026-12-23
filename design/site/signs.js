/* kosu. The seven signs, from design/signs/final (see its NOTES.md). Changed here: title() takes words of its own and leaves a sign alone that already
   hangs there, plates() a name for screen readers, sign() stands in the same frame once the faces are here, and symbols() takes them ready made.  window.Signs:
     sign(el, {type, name, line, corner, score, symbol, tag, still})   sets one sign as live text in el (330 to 760 px wide), and refits it when el changes width
          type    coffee | tea | sweet | old | world | todo | cause
          name    the cafe's name as it is written.  line  'Tearoom in the West Village'
          corner  ['W 10 ST','WAVERLY PL'] or nothing.  score  4.6 or nothing
          symbol  a name from icons/final/set.json (the kind of place). Left out: the family's own symbol
          tag     'h1' or 'h2' (h2).  still  true: no entrance
     enter(el)      plays the entrance again. leave(el)  takes the sign away (200 ms). Both return a promise
     buttons(el, {value, onPick})   the seven small signs. Returns {set(type), face(type), value}
     title(el, type, from, text)    the chosen sign inside a sentence; a second call rolls the new one in
     plates(corner)                 the street plates as html.  icon(name, cut) one symbol as html
     symbols(url or object)         loads the symbols. ready  a promise: faces and symbols are here
   Only transform and opacity move. Under reduced motion nothing does. */
window.Signs = (() => {
  'use strict';
  const NS = 'xmlns="http://www.w3.org/2000/svg"', cl = (a, v, b) => Math.max(a, Math.min(b, v)), n1 = v => Math.round(v * 10) / 10, px = v => n1(v) + 'px';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/'/g, '’');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const E = { settle: 'cubic-bezier(.16,1,.3,1)', glide: 'cubic-bezier(.4,0,.2,1)', spring: 'cubic-bezier(.34,1.4,.64,1)', leave: 'cubic-bezier(.55,0,1,.45)' };
  // chance with a fixed start: the same name is always cut, taped and pasted the same way
  const dice = s => { let a = 7; for (const c of String(s)) a = (a * 31 + c.codePointAt(0)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const TYPES = { coffee: ['Serious', 'coffee'], tea: ['Tea &', 'matcha'], sweet: ['Sweet', 'tooth'], old: ['Old', 'New York'], world: ['Around', 'the world'], todo: ['Something', 'to do'], cause: ['Good', 'cause'] };

  /* ---------------------------------------------------------------- symbols, stars, plates */
  let SYM = {}, coming = Promise.resolve();
  const symbols = src => { if (typeof src === 'string') return coming = fetch(src).then(r => r.ok ? r.json() : {}).catch(() => ({})).then(o => { SYM = o || {}; }); SYM = src || {}; return coming; };
  const icon = (name, cut) => SYM[name] ? `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" aria-hidden="true">${SYM[name].svg.replace(/"F"/g, '"currentColor"').replace(/"K"/g, `"${cut}"`)}</svg>` : '';
  const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .8l3.400 7.300 7.900.9-5.900 5.400 1.600 7.900L12 18.300l-7 4 1.600-7.900L.7 9l7.900-.9z"/></svg>';
  const SHORT = { AVE: 'AV', AVENUE: 'AV', STREET: 'ST', PLACE: 'PL', ROAD: 'RD', BOULEVARD: 'BLVD' };
  const plate = s => { const m = String(s).toUpperCase().replace(/^MAC DOUGAL/, 'MACDOUGAL').replace(/^AVE(NUE)? /, 'AV ').match(/^(.*?) (ST|AVE?|AVENUE|STREET|PL|PLACE|RD|ROAD|BLVD|BOULEVARD|LN|SQ|DR|CT|PKWY|TER|PLZ|EXPY)( [NSEW])?\.?$/); return m ? `<b>${esc(m[1])}<small>${(SHORT[m[2]] || m[2]) + (m[3] || '')}</small></b>` : `<b>${esc(String(s).toUpperCase().replace(/^AVE(NUE)? /, 'AV '))}</b>`; };
  const plates = (c, label) => c && c.length ? `<span class="pl" role="img" aria-label="${esc(label || 'Corner of ' + c.slice(0, 2).join(' and '))}">${c.slice(0, 2).map(plate).join('')}</span>` : '';

  /* ---------------------------------------------------------------- lettering
     Every face says how it may be set. widths: how far the letters may be squeezed. The largest setting on one to three lines wins,
     words break by sense, and lines stand on measured baselines, so a sign is centred on its letters and not on their boxes. */
  const FACE = {
    coffee: { font: 'Archivo', weight: 900, caps: 1, widths: [125, 118, 112, 106, 100, 94, 88, 82, 76, 70], track: .012, gap: .36, wide: .55, space: .25 },
    tea: { font: 'Archivo', weight: 900, caps: 1, widths: [112, 106, 100, 94, 88, 82, 76, 70], track: .012, gap: .34, wide: .7, space: .32 },
    sweet: { font: 'Kosu Showcard', weight: 900, track: -.005, gap: .62, hang: .55 },
    old: { font: 'Borel', weight: 400, track: 0, gap: .42, hang: .72 },
    world: { font: 'Caprasimo', weight: 400, track: -.022, gap: .42, small: .54 },
    todo: { font: 'Archivo', weight: 800, caps: 1, widths: [100, 92, 84, 76, 70, 66, 62], track: .05, gap: .3, wide: .25, space: .34 },
    cause: { font: 'Archivo', weight: 900, caps: 1, widths: [118, 112, 106, 100, 94, 88, 82, 76, 70, 66, 62], track: -.012, gap: .22, wide: .4 }
  };
  // the script and the awning face know western accents only. A name with other letters (Sữa, Sōrate) is set whole in Archivo, never in two faces
  const SPARE = { old: { font: 'Archivo', weight: 700, caps: 1, widths: [112, 100, 88, 76, 66], track: .03, gap: .4, wide: .3, space: .34 }, world: { font: 'Archivo', weight: 900, widths: [100, 88, 76], track: -.01, gap: .42, small: .54, wide: .3 } }, knows = {};
  const has = (f, c) => knows[f.font + c] ??= (() => { const w = s => { pen.font = s; return pen.measureText(c).width; }; return ['serif', 'monospace'].some(b => Math.abs(w(`${f.weight} 100px "${f.font}", ${b}`) - w(`${f.weight} 100px ${b}`)) > .01); })();
  const faceOf = (type, name) => SPARE[type] && [...name].some(c => /[^\x00-\x7f’]/.test(c) && !has(FACE[type], c)) ? SPARE[type] : FACE[type];
  const CATCH = /^(the|of|and|&|at|for|la|le|el)$/i, LEAD = /^(&|of|and|at|for)$/i;
  const COMMON = /^(coffee|cafe|café|caffe|caffè|house|shop|bakery|pastry|tea|room|tearoom|kitchen|roasters?|co\.?|company|bar|books?|bookstore|donuts?|desserts|patisserie|pasticceria|parlou?r|garden|space|studio)$/i;
  const up = s => s.toLocaleUpperCase('en'), pen = document.createElement('canvas').getContext('2d'), met = {}, wid = new Map(); let ruler;
  const metrics = f => met[f.font] ||= (() => { pen.font = `${f.weight} 200px "${f.font}"`; const q = t => pen.measureText(t), H = q('H'), b = Math.max(q('b').actualBoundingBoxAscent, H.actualBoundingBoxAscent); return { cap: H.actualBoundingBoxAscent / 200, up: b / 200, x: q('x').actualBoundingBoxAscent / 200, low: q('gpy').actualBoundingBoxDescent / 200, f: Math.max(q('f').actualBoundingBoxDescent, 0) / 200, base: .5 + (H.fontBoundingBoxAscent - H.fontBoundingBoxDescent) / 400 }; })();
  // widths of all words at every stretch, read in one go. At 100 px
  function measure(f, words, S) {
    const need = []; for (const s of S) for (const w of words) { const k = f.font + s + w; if (!wid.has(k)) need.push([k, s, w]); }
    if (need.length) {
      if (!ruler) { ruler = document.createElement('div'); ruler.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;contain:layout'; } if (!ruler.isConnected) document.body.append(ruler);
      ruler.innerHTML = need.map(([, s, w]) => `<span style="position:absolute;font:${f.weight} 100px '${f.font}';font-stretch:${s}%;letter-spacing:${f.track}em">${esc(w)}</span>`).join('');
      need.forEach(([k], i) => wid.set(k, ruler.children[i].getBoundingClientRect().width / 100 - f.track)); ruler.textContent = '';
    }
    return (s, w) => wid.get(f.font + s + w);
  }
  const splits = (n, max) => { const out = [[[0, n]]]; for (let a = 1; a < n && max > 1; a++) { out.push([[0, a], [a, n]]); for (let b = a + 1; b < n && max > 2; b++) out.push([[0, a], [a, b], [b, n]]); } return out; };
  // a last word of one to three letters never stands alone: "L'Appartement 4F" stays together
  const tokens = name => { const w = name.trim().split(/\s+/); if (w.length > 1 && w[w.length - 1].length < 4 && !/^the$/i.test(w[w.length - 2])) w.splice(-2, 2, w[w.length - 2] + ' ' + w[w.length - 1]); return w; };
  /* box: {x, y, w, h} or a function of the number of lines. o.each: every line its own size. o.the: "The" may stand alone. o.cap: largest letter size */
  function fit(type, name, box, o = {}) {
    const f = faceOf(type, name), m = metrics(f), at = typeof box === 'function' ? box : () => box, raw = tokens(name), W = raw.map(w => f.caps ? up(w) : w), S = f.widths || [100], sp = f.space || .25, get = measure(f, W, S);
    const part = i => f.small && CATCH.test(raw[i]) && W.length > 1 ? f.small : 1; let best = null;
    for (const cut of splits(W.length, o.max || 3)) {
      const n = cut.length, b = at(n); if (!b) continue;
      if (n > 1 && cut.some(([, e], i) => i < n - 1 && LEAD.test(raw[e - 1]))) continue;
      if (!o.the && n > 1 && cut.some(([a, e]) => e - a === 1 && CATCH.test(raw[a]))) continue;
      const T = cut.map(([a, e]) => W.slice(a, e).join(' ')), hi = f.caps ? T.map(t => /[À-ÖØ-ÝĀ-Ž]/.test(t) ? .2 : 0) : T.map((t, i) => m.up - m.cap), low = T.map(t => f.caps ? (/[ÇŞQ,]/.test(t) ? .12 : 0) : /[gjpqyç,]/.test(t) ? m.low : /f/.test(t) ? m.f : type === 'sweet' && /G/.test(t) ? m.low * .5 : 0);
      const plain = raw.map(w => COMMON.test(w)), dull = cut.map(([a, e]) => raw.slice(a, e).every(w => COMMON.test(w) || CATCH.test(w)));
      let sense = 1; if (o.each && n > 1) T.forEach((t, i) => { if (i && t.length < 4) sense *= .7; }); cut.forEach(([a, e], i) => { if (n > 1 && a > 0 && plain[a] && plain[a - 1]) sense *= .86; if (n > 1) for (let k = a + 1; k < e; k++) if (plain[k] && !plain[k - 1] && !CATCH.test(raw[k - 1]) && plain[k + 1]) sense *= .8; });
      for (const s of S) {
        const w = cut.map(([a, e]) => { let t = 0; for (let i = a; i < e; i++) t += get(s, W[i]) * part(i) + (i > a ? sp + f.track * 2 : 0); return t; });
        // relative sizes: a poster gives its largest letters to the words only this cafe has
        let rel = cut.map(() => 1);
        if (o.each && n > 1) { const some = dull.some(d => !d), own = w.map((v, i) => dull[i] && some ? 0 : v), wide = Math.max(...own); rel = w.map((v, i) => dull[i] && some ? Math.min(.8, wide / v) : cl(.8, wide / v, 1.12)); }
        // the letters that count are capitals and what sticks out above the first line and below the last
        const gap = i => m.cap * f.gap * Math.max(rel[i], rel[i + 1]) + (f.caps ? hi[i + 1] * rel[i + 1] * .7 + low[i] * rel[i] : low[i] * (f.hang || 0));
        const tall = rel.reduce((t, r) => t + r * m.cap, 0) + rel.slice(1).reduce((t, _, i) => t + gap(i), 0) + hi[0] * rel[0] * (f.caps ? 1 : .6) + low[n - 1] * rel[n - 1] * (f.caps ? 1 : .8);
        const size = Math.min(b.w / Math.max(...w.map((v, i) => v * rel[i] * (o.tail && n > 1 && i === n - 1 ? o.tail : 1))), b.h / tall, o.cap || 999), area = w.reduce((t, v, i) => t + v * rel[i] * rel[i], 0) * size * size * m.cap;
        const good = o.each ? Math.sqrt(area) * (1 - .02 * n) * (s / 100) ** .22 * (n > 2 ? Math.min(...w.map((v, i) => v * rel[i])) / Math.max(...w.map((v, i) => v * rel[i])) : 1) ** .7 : size * (s / 100) ** (f.wide || 0) * (1 - .035 * (n - 1)) * (Math.min(...w) / Math.max(...w)) ** (o.the ? 0 : .07);
        const good2 = good * sense;
        if (!best || good2 > best.good) best = { good: good2, s, size, rel, w, cut, T, b, hi, low, gap, tall };
      }
    }
    const { s, size, rel, w, cut, T, b, hi, gap, tall } = best; let y = b.y + (b.h - tall * size) / 2 + hi[0] * rel[0] * size * (f.caps ? 1 : .6);
    const lines = T.map((text, i) => { const z = size * rel[i], q = { text, words: raw.slice(...cut[i]).flatMap(t => t.split(' ')), z, w: w[i] * z, x: b.x + (b.w - w[i] * z) / 2, y: y += m.cap * z, dull: 0 }; if (i < T.length - 1) y += gap(i) * size; return q; });
    return { f, m, s, lines, box: b };
  }
  const gapOf = f => (f._sp ??= (() => { const g = measure(f, ['n n', 'nn'], [100]); return g(100, 'n n') - g(100, 'nn') - f.track; })());
  const css = (F, l) => `word-spacing:${((F.f.space || .25) + F.f.track - gapOf(F.f)).toFixed(3)}em;left:${px(l.x)};top:${px(l.y - F.m.base * l.z)};font:${F.f.weight} ${l.z.toFixed(2)}px/1 '${F.f.font}';font-stretch:${F.s}%;letter-spacing:${F.f.track}em${F.f.caps ? ';text-transform:uppercase' : ''}`;
  // the cafe's own spelling goes into the page; capitals are only how a sign shows it
  const set = (F, wrap = t => t) => F.lines.map((l, i) => `<span class="l" style="${css(F, l)};--i:${i}">${wrap(l.words.map(w => F.f.small && CATCH.test(w) && l.words.length > 0 && F.lines.length + l.words.length > 2 ? `<small>${esc(w)}</small>` : esc(w)).join(' '), l, i)}</span>`).join(' ');
  const svg = (w, h, inner, extra = '') => `<svg class="m" ${NS} width="${n1(w)}" height="${n1(h)}" viewBox="0 0 ${n1(w)} ${n1(h)}" aria-hidden="true" ${extra}>${inner}</svg>`;
  const drop = (d, o = .17) => `<path transform="translate(3 4)" d="${d}" fill="#14181b" opacity="${o}"/>`, box = (x, y, w, h) => `M${n1(x)} ${n1(y)}h${n1(w)}v${n1(h)}h${n1(-w)}z`;

  /* ---------------------------------------------------------------- the seven materials
     g: {W, H, u, L, Z, SB, SH, rnd, id, name}. Z is where the strip begins. Each returns F (the lettering), cut (the colour behind a symbol)
     and html(name, kind, score) */
  const strip = (kind, score) => `<p class="sg-strip">${kind}${score}</p>`;
  const MAKE = {
    /* the sidewalk over a cellar: an iron plate full of round glass, lit from below, with the name cast into a band across it.
       Old clear glass goes violet in the sun. One light is dead. */
    coffee(g) {
      const { W, H, u, L, Z, rnd, id } = g, m = 9 * u, cols = Math.round((W - 2 * m) / cl(17, 23 * u, 27)), p = (W - 2 * m) / cols, rows = Math.round((Z - m) / p), q = (Z - m) / rows, R = p * .42;
      const band = n => rows - (n > 2 ? 1 : n > 1 ? 2 : rows > 7 ? 4 : 3), F = fit('coffee', g.name, n => { const k = band(n), top = rows - k; return { x: L, y: m + top * q + 13 * u, w: W - 2 * L, h: k * q - 19 * u, top, k }; }, { cap: 128 * u, max: g.name.length > 30 ? 3 : 2 }), { top, k } = F.box;
      let glass = '', nib = ''; const dead = [Math.round(cols * .71), 0];
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const cx = n1(m + (x + .5) * p), cy = n1(m + (y + .5) * q), v = rnd();
        if (y < top || y >= top + k) glass += x === dead[0] && y === dead[1] ? `<use href="#${id}d" x="${cx}" y="${cy}"/>` : `<use href="#${id}${v < .08 ? 'v' : v < .45 ? 'h' : 'g'}" x="${cx}" y="${cy}"/>`;
        if (x && y && (y < top || y > top + k)) { const a = n1(m + x * p), b = n1(m + y * q), r = n1(p * .115); nib += `M${n1(a - r)} ${b}l${r} ${-r} ${r} ${r} ${-r} ${r}z`; }
      }
      const lens = (key, a, b, e, c) => `<g id="${id}${key}"><circle r="${n1(R + 1.500 * u)}" fill="#120d0b"/><circle r="${n1(R)}" fill="${a}"/><circle cx="${n1(R * .07)}" cy="${n1(R * .09)}" r="${n1(R * .8)}" fill="${b}"/><circle cx="${n1(R * .14)}" cy="${n1(R * .18)}" r="${n1(R * .5)}" fill="${e}"/><path d="M${n1(-R * .62)} ${n1(-R * .2)}A${n1(R * .66)} ${n1(R * .66)} 0 0 1 ${n1(R * .05)} ${n1(-R * .64)}" fill="none" stroke="${c}" stroke-width="${n1(R * .17)}" stroke-linecap="round"/></g>`;
      const y0 = n1(m + top * q), y1 = n1(m + (top + k) * q), plate = `M2 0H${W - 2}l2 2V${H - 2}l-2 2H2l-2-2V2z`, D = 9;
      return { F, cut: '#33261f', html: (nm, kind, score) => svg(W, H, `<defs>${lens('g', '#8fb3ab', '#cfe6df', '#f1fbf7', '#fff')}${lens('h', '#86aba4', '#c2ddd6', '#e2f3ee', '#fff')}${lens('v', '#8f78b8', '#c4b0e2', '#e6dbf6', '#fff')}${lens('d', '#3f3f3e', '#4d4d4b', '#565654', '#8c8b87')}</defs>${drop(plate)}<path d="${plate}" fill="#6b3412"/><path d="${box(3 * u, 3 * u, W - 6 * u, H - 6 * u)}" fill="#33261f"/><path d="M1 ${H - 2}V1H${W - 2}" fill="none" stroke="#b0734a" stroke-width="1.500"/>${glass}<path d="${nib}" fill="#7d6557"/>`)
        + Array.from({ length: D }, (_, i) => { const a = Math.round(cols * i / D), b = Math.round(cols * (i + 1) / D); return `<i class="dark" style="left:${px(m + a * p)};width:${px((b - a) * p + .6)};top:${px(m)};height:${px(Z - m)};opacity:0"></i>`; }).join('')
        + svg(W, H, `<path d="${box(m - 3 * u, y0, W - 2 * m + 6 * u, y1 - y0)}" fill="#33261f"/><path d="M${n1(m - 3 * u)} ${y0 + .75}H${n1(W - m + 3 * u)}" stroke="#8a6a57" stroke-width="1.500"/>`) + nm + strip(kind, score) };
    },

    /* a tile name tablet: the letters laid first, then two rows of cream round every letter, then the field. One tile was replaced with the wrong one */
    tea(g) {
      const { W, H, u, L, Z, SB, SH } = g, tb = cl(4.400, 5.600 * u, 6.600), b = 4 * tb;
      const F = fit('tea', g.name, { x: b + 13 * u, y: b + 9 * u, w: W - 2 * b - 26 * u, h: Z - b - 19 * u }, { cap: 124 * u });
      return { F, cut: '#f6f2e0', tb, html: (nm, kind, score) => `<div class="bed"></div>${nm}<div class="laid" aria-hidden="true"></div>${strip(kind, score)}` };
    },

    /* how a bakery talks: cards cut by hand, lettered with a wide brush and taped to the glass, one line to a card. One tape has let go at one end */
    sweet(g) {
      const { W, H, u, v, L, Z, SB, SH, rnd, id } = g, f = 5 * u, free = W - L + 10 * u - 74 * v - 24 * u, F = fit('sweet', g.name, n => ({ x: L + (n > 1 ? 22 : 15) * u, y: f + (n > 2 ? 15 : 21) * u, w: W - 2 * L - (n > 1 ? 44 : 30) * u, h: Z - f - (n > 2 ? 26 : 37) * u }), { cap: 104 * u, tail: g.score ? (W - 2 * L - 44 * u) / (free - L - 8 * u) : 1 }), N = F.lines.length;
      const j = a => (rnd() - .5) * a, tape = (x, y, r, w = 46) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(r)})"><path d="M${-w / 2 * u} ${-8 * u}l${3 * u} ${4 * u} ${-3 * u} ${4 * u} ${3 * u} ${4 * u} ${-3 * u} ${4 * u}h${w * u}l${-3 * u} ${-4 * u} ${3 * u} ${-4 * u} ${-3 * u} ${-4 * u} ${3 * u} ${-4 * u}z" fill="#fff3c4" stroke="#d8c486" stroke-width=".8" opacity=".9"/></g>`;
      // each line of the name sits on its own card, a little off from the last
      const lean = N > 1 ? [-1.200, 1, -.8] : [-1], slide = N > 1 ? [-1, 1, -.6] : [0];
      const cards = F.lines.map((l, i) => {
        const under = N < 3 && i === N - 1 && !/[gjpqyQG,]/.test(l.text), px0 = 22 * u, top = F.m.cap * l.z + Math.min(F.m.cap * l.z * .34, 20 * u), low = (/[gjpqy,]/.test(l.text) ? F.m.low * l.z : /G/.test(l.text) ? F.m.low * l.z * .5 : 0) + (under ? 19 : 13) * u, room = Math.max(0, (W - 2 * L - l.w - 2 * px0) / 2 + 8 * u), dx = slide[i] * Math.min(room, 26 * u); l.x += dx; if (g.score && N > 1 && i === N - 1) l.x = Math.max(L + 6 * u, Math.min(l.x, free - l.w));
        const x = l.x - px0, y = l.y - top, w = l.w + 2 * px0, h = top + low, P = [[0, 0], [.34, j(2)], [.67, j(2)], [1, 0]].map(([a, b]) => `${n1(a * w + j(3) * u)} ${n1(b * u + j(3) * u)}`), Q = [[1, .5], [1, 1], [.6, 1], [.3, 1], [0, 1], [0, .5]].map(([a, b]) => `${n1(a * w + j(3) * u)} ${n1(b * h + j(3.500) * u)}`), d = `M${P.join('L')}L${Q.join('L')}z`, uy = l.y - y + 12 * u;
        const line = under ? `<path d="M${n1(px0 + l.w * .1)} ${n1(uy + 1 * u)}C${n1(px0 + l.w * .4)} ${n1(uy - 5 * u)} ${n1(px0 + l.w * .7)} ${n1(uy - 5 * u)} ${n1(px0 + l.w * .93)} ${n1(uy - 2 * u)}C${n1(px0 + l.w * .7)} ${n1(uy - 1.500 * u)} ${n1(px0 + l.w * .4)} ${n1(uy)} ${n1(px0 + l.w * .1)} ${n1(uy + 1 * u)}z" fill="#c8104f" stroke="#c8104f" stroke-width="${2 * u}" stroke-linejoin="round"/>` : '';
        return { x, y, w, h, r: lean[i], svg: `<svg class="m card" ${NS} width="${n1(w)}" height="${n1(h)}" aria-hidden="true">${drop(d, .2)}<path d="${d}" fill="${i % 2 ? '#ff94c4' : '#f77fb6'}"/>${line}${i ? tape(w * (i % 2 ? .88 : .12), 1, i % 2 ? 5 : -7) : tape(w * .16, 0, -6) + tape(w * .82, 1, 4)}</svg>` };
      });
      const e = 9 * u, sheen = `M${n1(W * .60)} ${e}h${n1(W * .13)}L${n1(W * .60)} ${n1(H - e)}h${n1(-W * .13)}zM${n1(W * .76)} ${e}h${n1(W * .025)}L${n1(W * .655)} ${n1(H - e)}h${n1(-W * .025)}z`;
      return { F, cut: '#fffdf6', html: (nm, kind, score) => {
        let i = 0; const words = nm.replace(/<span class="l"[\s\S]*?<\/span>/g, m => { const c = cards[i++]; return `<span class="cardbox" data-c style="position:absolute;display:block;left:${px(c.x)};top:${px(c.y)};width:${px(c.w)};height:${px(c.h)};transform:rotate(${c.r}deg)">${c.svg}${m}</span>`; });
        return svg(W, H, `${drop(box(0, 0, W, H))}<path d="${box(0, 0, W, H)}" fill="#8f9da4"/><path d="${box(1.500, 1.500, W - 3, H - 3)}" fill="#c9d3d7"/><path d="${box(f, f, W - 2 * f, H - 2 * f)}" fill="#e4eff1"/><path d="${sheen}" fill="#fff" opacity=".7"/><path d="M${f} ${H - f}V${f}H${W - f}" fill="none" stroke="#6f7e85" stroke-width="1.500"/>`) + words
          + strip(kind.replace('<span class="sg-kind">', `<span class="sg-kind"><svg class="m" ${NS} width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none"><path transform="translate(.8 3)" d="M.4 1L99.500 0 99 39.500 0 40z" fill="#14181b" opacity=".17"/><path d="M.4 1L99.500 0 99 39.500 0 40z" fill="#fffdf6"/></svg>`), score.replace('<b class="sg-score"', '<b class="sg-score"').replace(/(<b[^>]*>)/, `$1<svg class="burst" viewBox="-50 -50 100 100" aria-hidden="true"><path d="M${Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14, r = i % 2 ? 38 : 48.500; return `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`; }).join('L')}z" fill="#14181b" opacity=".17" transform="translate(3 4)"/><path d="M${Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14, r = i % 2 ? 38 : 48.500; return `${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`; }).join('L')}z" fill="#ffee32"/></svg>`)); }, fix: (h) => h, cards };
    },

    /* one glass tube bent by hand in a dark window: a red tube for the name, a cold white one for what they are. One letter always comes on late */
    old(g) {
      const { W, H, u, L, Z, id, rnd } = g, f = 6 * u, F = fit('old', g.name, n => ({ x: L + 12 * u, y: f + 15 * u, w: W - 2 * L - 24 * u, h: Z - f - 24 * u }), { cap: 104 * u });
      const all = F.lines.map(l => l.text).join(''), z = F.lines[0].z, t = Math.max(.9, .028 * z);
      const wires = F.lines.map((l, i) => { const x0 = l.x + 3 * u, x1 = l.x + l.w - 2 * u, y = l.y - F.m.x * l.z * .3; return `<path d="M${n1(x0)} ${n1(y)}h${n1(-7 * u)}${i ? '' : `V${n1(f)}`}M${n1(x1)} ${n1(y)}h${n1(8 * u)}${i ? '' : `V${n1(f)}`}" fill="none" stroke="#120506" stroke-width="${n1(2.600 * u)}" stroke-linejoin="round"/>`; }).join('');
      // glass standoffs hold the tube off the pane
      const posts = F.lines.map(l => rep(Math.max(2, Math.round(l.w / (120 * u))), i => { const n = Math.max(2, Math.round(l.w / (120 * u))), x = l.x + l.w * (i + .5) / n; return `<path d="M${n1(x)} ${n1(l.y + 1 * u)}v${n1(9 * u)}" stroke="#a88580" stroke-width="${n1(2 * u)}" opacity=".55"/><circle cx="${n1(x)}" cy="${n1(l.y + 10 * u)}" r="${n1(2.200 * u)}" fill="#a88580" opacity=".6"/>`; })).join('');
      const pick = Math.max(0, F.lines.length - 1), last = F.lines[pick].words.join(' '), k = cl(1, last.length - 3, last.length - 1);
      return { F, cut: '#2c0f10', late: { line: pick, at: k }, vars: `--t:${n1(t)}px`,
        wrap: (html, l, i) => { let body = html; if (i === pick) { const w = l.words, s = w.join(' '), c = s[k]; if (c && /[a-z]/i.test(c)) body = esc(s.slice(0, k)) + `<span class="late">${esc(c)}</span>` + esc(s.slice(k + 1)); } return `<span class="off" aria-hidden="true">${body}</span><span class="tube">${body}</span><span class="core" aria-hidden="true">${body}</span>`; },
        html: (nm, kind, score) => svg(W, H, `<defs><radialGradient id="${id}s" cx=".5" cy=".42" r=".6"><stop stop-color="#a3241a"/><stop offset=".6" stop-color="#651712"/><stop offset="1" stop-color="#651712" stop-opacity="0"/></radialGradient></defs>${drop(box(0, 0, W, H))}<path d="${box(0, 0, W, H)}" fill="#41474a"/><path d="M1 ${H - 1}V1H${W - 1}" fill="none" stroke="#7e878b" stroke-width="2"/><path d="${box(f, f, W - 2 * f, H - 2 * f)}" fill="#2c0f10"/>`)
          + `<div class="spill">${svg(W, H, `<path d="${box(f, f, W - 2 * f, H - 2 * f)}" fill="url(#${id}s)"/>`)}</div>` + svg(W, H, `<path d="M${n1(W * .16)} ${n1(f)}h${n1(W * .11)}L${n1(W * .13)} ${n1(H - f)}h${n1(-W * .11)}zM${n1(W * .30)} ${n1(f)}h${n1(W * .02)}L${n1(W * .18)} ${n1(H - f)}h${n1(-W * .02)}z" fill="#fff" opacity=".05"/>${wires}${posts}<path d="M${f} ${H - f}V${f}H${W - f}" fill="none" stroke="#120506" stroke-width="2"/>`) + nm + strip(kind, score) };
    },

    /* vinyl on a pipe frame: the first sign a family puts up. Big letters, set tight, and everything else along the edge. The edge has come loose at one end */
    world(g) {
      const { W, H, u, L, Z, id } = g, top = Z - 3 * u, val = H - top, tp = 5 * u, F = fit('world', g.name, { x: L, y: 14 * u, w: W - 2 * L, h: top - 29 * u }, { cap: 132 * u }), n = W < 480 ? 5 : 7;
      const X = i => [tp + (W - 2 * tp) * i / n, W * i / n];
      const panel = Array.from({ length: n }, (_, i) => { const [a, c] = X(i), [b, d] = X(i + 1); return i % 2 ? `<path d="M${n1(a)} 0H${n1(b)}L${n1(d)} ${n1(top)}H${n1(c)}z" fill="#1845c4"/>` : ''; }).join('');
      const seam = Array.from({ length: n - 1 }, (_, i) => { const [a, c] = X(i + 1); return `<path d="M${n1(a)} 0L${n1(c)} ${n1(top)}" stroke="#0f2f91" stroke-width="1.200"/><path d="M${n1(a + 1.500)} 0L${n1(c + 1.500)} ${n1(top)}" stroke="#5f86f2" stroke-width="1" opacity=".55"/>`; }).join('');
      const hem = 7 * u, sag = 7 * u, xs = n1(W * (n - 1) / n), edge = `M0 0H${W}L${n1(W - 2 * u)} ${n1(val + sag)}Q${n1(W - W / n * .5)} ${n1(val + sag * .15)} ${xs} ${n1(val)}H0z`, stitch = `M2 ${n1(val - hem)}H${xs}Q${n1(W - W / n * .5)} ${n1(val - hem + sag * .15)} ${n1(W - 3 * u)} ${n1(val - hem + sag)}`;
      return { F, cut: '#ffd23a', html: (nm, kind, score) => `<div class="face" style="height:${px(top)}">${svg(W, top, `<path d="M${n1(tp)} 0H${n1(W - tp)}L${W} ${n1(top)}H0z" fill="#1d4fd7"/>${panel}${seam}<path d="M${n1(tp)} 1.500H${n1(W - tp)}" stroke="#8fabf7" stroke-width="3"/><path d="M0 ${n1(top - 1)}H${W}" stroke="#0f2f91" stroke-width="2"/>`)}${nm}</div>
        <div class="val" style="top:${px(top)};height:${px(val)}">${svg(W, val, `<path transform="translate(3 5)" d="${edge}" fill="#14181b" opacity=".17"/><path d="${edge}" fill="#ffd23a"/><path d="M0 0H${W}V${n1(5 * u)}H0z" fill="#8a6a00" opacity=".32"/>${Array.from({ length: n - 1 }, (_, i) => `<path d="M${n1(W * (i + 1) / n)} ${n1(5 * u)}V${n1(val - 1)}" stroke="#a88300" stroke-width="1" opacity=".45"/>`).join('')}<path d="${stitch}" fill="none" stroke="#8a6a00" stroke-width="1.200" stroke-dasharray="5 3.500" opacity=".7"/>`)}<div style="position:absolute;left:0;right:0;bottom:0;height:${px(H)}">${strip(kind, score)}</div></div>` };
    },

    /* a neighborhood movie house: a milk-white box, letters that slide along tracks, small words in red. One letter hangs crooked */
    todo(g) {
      const { W, H, u, L, Z, SB, rnd } = g, f = 4 * u, lip = 13 * u, y0 = f + 2 * u, area = Z - y0, F = fit('todo', g.name, n => ({ x: L, y: y0, w: W - 2 * L, h: area * (n > 2 ? .93 : n > 1 ? .86 : .62) }), { the: 1, cap: 170 * u }), cap = F.m.cap;
      const tiny = l => l.words.length === 1 && CATCH.test(l.words[0]), solo = F.lines.filter(l => !tiny(l)), part = F.lines.map(l => tiny(l) ? .74 : 1), sum = part.reduce((a, b) => a + b, 0), size = Math.min((W - 2 * L) / Math.max(...solo.map(l => l.w / l.z)), area / sum * .80 / cap); let c = 0, yy = y0;
      F.lines.forEach((l, i) => { const z = size * (tiny(l) ? .72 : 1), rh = area * part[i] / sum; l.w *= z / l.z; l.z = z; l.x = (W - l.w) / 2; l.y = yy + rh / 2 + cap * l.z / 2; yy += rh; l.rh = rh; });
      const total = F.lines.reduce((t, l) => t + l.text.replace(/ /g, '').length, 0), off = 2 + Math.floor(rnd() * Math.max(1, total - 3));
      const rails = F.lines.map((l, i) => { const a = l.y - cap * l.z - Math.min(7 * u, (l.rh - cap * l.z) * .38), b = l.y + Math.min(6 * u, (l.rh - cap * l.z) * .34); l.a = a; l.b = b; return [a, b]; }), track = y => `<path d="M${n1(f)} ${n1(y)}H${n1(W - f)}" stroke="#a9aba4" stroke-width="${n1(2 * u)}"/><path d="M${n1(f)} ${n1(y + 1.600 * u)}H${n1(W - f)}" stroke="#d9d8cc" stroke-width="1"/>`;
      const nb = Math.round(W / (19 * u)), bulbs = Array.from({ length: nb }, (_, i) => `<circle cx="${n1(W * (i + .5) / nb)}" cy="${n1(lip * .52)}" r="${n1(3.700 * u)}" fill="#9b7100"/>`).join(''), third = Math.round(W / 3);
      const B = 8, lights = Array.from({ length: B }, (_, k) => svg(W, lip, Array.from({ length: nb }, (_, i) => Math.floor(i * B / nb) === k ? `<circle cx="${n1(W * (i + .5) / nb)}" cy="${n1(lip * .52)}" r="${n1(3.500 * u)}" fill="#fffbe6"/>` : '').join(''), `style="top:${n1(H - lip)}px" data-b`)).join('');
      return { F, cut: '#fffdf4',
        wrap: (h, l) => l.words.map(w => `<span class="w${CATCH.test(w) ? ' red' : ''}">${[...up(w).replace(/'/g, '’')].map(ch => { const i = c++; return `<span class="c" style="--ct:${((l.a - (l.y - F.m.base * l.z)) / l.z + .035).toFixed(3)}em;--cb:${((l.y - F.m.base * l.z + l.z - l.b) / l.z + .035).toFixed(3)}em;margin-left:${((rnd() - .5) * .022).toFixed(3)}em;${i === off ? '--r:-4deg;--d:.02em' : ''}">${esc(ch)}</span>`; }).join('')}</span>`).join(`<span style="width:${F.f.space + F.f.track}em"> </span>`),
        html: (nm, kind, score) => svg(W, H, `${drop(box(0, 0, W, H))}<path d="${box(0, 0, W, H)}" fill="#2b3033"/><path d="M1 ${H - 1}V1H${W - 1}" fill="none" stroke="#6d777c" stroke-width="2"/><path d="${box(f, f, W - 2 * f, H - lip - f - 1 * u)}" fill="#fffdf4"/><path d="M${third} ${f}V${n1(H - lip - u)}M${W - third} ${f}V${n1(H - lip - u)}" stroke="#e3e1d3" stroke-width="1.500"/>${rails.map(([a, b]) => track(a) + track(b)).join('')}${track(Z + 1 * u)}<path d="${box(0, H - lip, W, lip)}" fill="#ffc20a"/><path d="M0 ${n1(H - lip + .75)}H${W}" stroke="#ffe48a" stroke-width="1.500"/><g transform="translate(0 ${n1(H - lip)})">${bulbs}</g>`) + lights + nm + strip(kind, score) };
    },

    /* paste and a wide brush: a printed sheet on the green fence round a building site, over POST NO BILLS. One corner is torn */
    cause(g) {
      const { W, H, u, L, Z, SB, SH, rnd, id } = g, x0 = 9 * u, y0 = 9 * u, pw = W * (W < 480 ? .755 : .775) - x0, ph = H - 17 * u, mg = 9 * u, foot = ph - (Z - y0) + 1 * u, bh = ph - foot - mg;
      const F = fit('cause', g.name, { x: mg + 12 * u, y: mg + 14 * u, w: pw - 2 * mg - 24 * u, h: bh - 26 * u }, { each: 1, cap: 150 * u }), j = a => n1((rnd() - .5) * a * u);
      const tear = `M${j(2)} ${j(2)}L${n1(pw * .5)} ${j(2)}L${n1(pw - 30 * u)} ${j(2)}l${n1(5 * u)} ${n1(6 * u)} ${n1(6 * u)} ${n1(2 * u)} ${n1(5 * u)} ${n1(8 * u)} ${n1(8 * u)} ${n1(3 * u)} ${n1(4 * u)} ${n1(9 * u)}L${n1(pw + j(2))} ${n1(ph * .5)}L${n1(pw + j(2))} ${n1(ph + j(2))}L${n1(pw * .4)} ${n1(ph + j(2))}L${j(3)} ${n1(ph + j(3))}z`;
      // the ink goes on dry: its edge wanders and it stops before the paper does
      const ink = (() => { const P = [], n = 26, e = () => (rnd() - .5) * 2.200 * u, w = pw - 2 * mg, h = bh; for (let i = 0; i <= n; i++) P.push([mg + w * i / n, mg + e()]); for (let i = 1; i <= 9; i++) P.push([mg + w + e(), mg + h * i / 9]); for (let i = n - 1; i >= 0; i--) P.push([mg + w * i / n, mg + h + e()]); for (let i = 8; i > 0; i--) P.push([mg + e(), mg + h * i / 9]); const q = 25 * u; return 'M' + P.filter(([x, y]) => !(x > pw - mg - q && y < mg + q && x - (pw - mg - q) > y - mg + 0)).map(p => p.map(n1).join(' ')).join('L') + 'z'; })();
      const fx = x0 + pw, fw = W - fx, sz = cl(20, fw * .42, 42 * u), word = (t, y) => { const k = FACE.todo, w = measure({ ...k, track: .09 }, [...t], [70]); let x = fx - 13 * u, s = ''; for (const c of t) { const cw = (w(70, c) + .09) * sz; s += `<text x="${n1(x)}" y="${n1(y)}">${c}</text>` + (/[OSBP]/.test(c) ? `<path d="M${n1(x + cw * .42)} ${n1(y - sz * .7)}v${n1(sz * .715)}" stroke="#3b655e" stroke-width="${n1(sz * .07)}"/>` : ''); x += cw; } return s; };
      const sy = y0 + 12 * u + sz * .7, board = `<path d="${box(0, 0, W, H)}" fill="#3b655e"/>`;
      return { F, cut: '#f7f3e6', html: (nm, kind, score) => svg(W, H, `<defs><filter id="${id}w" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .30" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .08  0 0 0 0 .17  0 0 0 0 .15  0 0 0 1.500 -.62"/></filter><filter id="${id}k" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".22 .7" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .97  0 0 0 0 .95  0 0 0 0 .9  0 0 0 9 -6.750"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>${drop(box(0, 0, W, H))}${board}<path d="${box(0, 0, W, H)}" filter="url(#${id}w)" opacity=".7"/><path d="M0 1H${W}" stroke="#7fa39b" stroke-width="2"/>
          
          <g font-family="Archivo" font-weight="800" style="font-stretch:70%" font-size="${n1(sz)}" fill="#e6eee6" opacity=".92">${word('POST', sy)}${word('NO', sy + sz * .92)}${word('BILLS', sy + sz * 1.840)}</g>
          <path d="M${-0} ${n1(y0 + 14 * u)}l${n1(16 * u)} ${n1(-2 * u)}V${n1(H - 4 * u)}L0 ${n1(H - 6 * u)}z" fill="#cfe9e4"/>`)
        + `<div class="poster" style="left:${px(x0)};top:${px(y0)};width:${px(pw)};height:${px(ph)}">${svg(pw, ph, `<path transform="translate(2 3)" d="${tear}" fill="#0c1a17" opacity=".45"/><path d="${tear}" fill="#f7f3e6"/><path d="${ink}" fill="#4ddad6"/><path d="${ink}" filter="url(#${id}k)"/>`)}${nm}<p class="sg-strip" style="left:${px(L - x0)};right:${px(8 * u)};bottom:${px(SB - (H - y0 - ph))}">${kind}</p></div>`
        + (score ? `<p class="sg-strip" style="justify-content:flex-end;right:${px(12 * u)}">${score.replace(/(<b[^>]*>)/, `$1<svg class="stk" viewBox="-50 -50 100 100" aria-hidden="true"><circle cx="3" cy="4" r="46" fill="#0c1a17" opacity=".4"/><circle r="46" fill="#fff"/><circle r="40" fill="none" stroke="#14181b" stroke-width="2.500"/></svg>`)}</p>` : '') };
    }
  };

  /* ---------------------------------------------------------------- the tile setter
     Rows of small tiles follow each letter inside and out, the rest is laid in straight courses, the border on a grid.
     Every pixel belongs to its nearest tile; between two tiles is grout. The pieces come back sorted into handfuls, left to right */
  // only numbers in here, no page: it runs in a worker, so the page never waits for the tiles
  const SETTER = (cl, dice) => {
    const HANDS = 9;
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), pal = a => a.map(hex);
    const P = { ink: pal(['#16201a', '#1c2821', '#111a15', '#223027']), field: pal(['#dcebb0', '#e4f0bf', '#d3e4a2', '#e8f2c8', '#d8e8ab']), cream: pal(['#fbf8ea', '#f6f1de', '#fffdf3', '#f3eeda']), matcha: pal(['#a9cf6b', '#9fc75f', '#b3d67a', '#a4cb66']), ox: pal(['#93392b', '#9c4031', '#8a3326']), grout: hex('#a8ad8c'), odd: hex('#e9b23f') };
    const wait = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    function edt(on, w, h) { // distance to the nearest pixel that is on: exact, two passes
      const INF = 1e9, d = new Float32Array(w * h), n = Math.max(w, h) + 1, f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
      const line = (o, st, len) => { let k = 0; for (let q = 0; q < len; q++) f[q] = d[o + q * st]; v[0] = 0; z[0] = -INF; z[1] = INF;
        for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
        k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[o + q * st] = (q - p) * (q - p) + f[p]; } };
      for (let i = 0; i < d.length; i++) d[i] = on[i] ? 0 : INF; for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w); for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]); return d;
    }
    return async ({ src, W, H, w, h, R, T, tb, cream, seed }) => {
      const rnd = dice(seed), S = [], ACC = .5, on = new Uint8Array(w * h), off = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) { on[i] = src[i * 4 + 3] > 127 ? 1 : 0; off[i] = 1 - on[i]; }
      const din = edt(off, w, h); await wait(); const out = edt(on, w, h); await wait();
      const nx = Math.round(W / tb / 2) * 2 + 1, ny = Math.round(H / tb / 2) * 2 + 1, bw = w / nx, bh = h / ny, edge = 4, fx0 = edge * bw, fy0 = edge * bh, fx1 = w - fx0, fy1 = h - fy0;
      // the cream band for the strip, on the same grid as the border
      const cy0 = Math.round(cream[0] * R / bh) * bh, cls = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = y * w + x; cls[p] = x < fx0 || x >= fx1 || y < fy0 || y >= fy1 ? 2 + Math.min(x / bw | 0, y / bh | 0, (w - 1 - x) / bw | 0, (h - 1 - y) / bh | 0) : y >= cy0 ? (y < cy0 + bh ? 7 : 8) : on[p]; }
      const add = (x, y, k, set, v = .09) => { const q = set[rnd() * set.length | 0], l = 1 - v / 2 + rnd() * v; S.push({ x, y, k, r: q[0] * l, g: q[1] * l, b: q[2] * l }); };
      const seen = new Uint8Array(w * h);
      const follow = (d, at, k, set) => { seen.fill(0); const c = k; const is = (x, y) => { const p = y * w + x; return x >= 0 && y >= 0 && x < w && y < h && !seen[p] && cls[p] === c && Math.abs(d[p] - at) <= .75; };
        for (let y0 = fy0 | 0; y0 < cy0; y0++) for (let x0 = fx0 | 0; x0 < fx1; x0++) { if (!is(x0, y0)) continue; let x = x0, y = y0, run = T, sx = -99, sy = -99;
          for (;;) { if (run >= T) { if (Math.hypot(x - sx, y - sy) > T * .6) add(x, y, k, set); sx = x; sy = y; run = 0; }
            for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = (y + a) * w + x + b; if (q >= 0 && q < seen.length) seen[q] = 1; }
            let nxp = -1, nyp = 0, bd = 99; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const m = a * a + b * b; if (m < bd && is(x + b, y + a)) { bd = m; nxp = x + b; nyp = y + a; } }
            if (nxp < 0) break; run += Math.sqrt(bd); x = nxp; y = nyp; } } };
      let deep = 0; for (let i = 0; i < din.length; i++) if (on[i] && din[i] > deep) deep = din[i];
      const cours = Math.max(1, Math.round(deep / T)); for (let b = 0; b < cours; b++) follow(din, deep * (b + .5) / cours, 1, P.ink); await wait();
      follow(out, .55 * T, 0, P.cream); await wait();
      const ch = (cy0 - fy0) / Math.round((cy0 - fy0) / (T * 1.250));
      for (let y = fy0 + ch / 2; y < cy0; y += ch) for (let x = fx0 + rnd() * T; x < fx1; x += T * (1.150 + rnd() * .35)) { const i = (y | 0) * w + (x | 0); if (cls[i] === 0 && out[i] > 1.150 * T) add(x, y, 0, P.field, .06); }
      // border: ink, two rows of matcha with one small oxblood diamond at every ninth tile, cream
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const ex = Math.min(i, nx - 1 - i), ey = Math.min(j, ny - 1 - j), r = Math.min(ex, ey), x = (i + .5) * bw, y = (j + .5) * bh;
        if (r < edge) { const k = Math.abs(ey <= ex ? i - (nx - 1) / 2 : j - (ny - 1) / 2) % 9, c = ex < edge && ey < edge; add(x, y, 2 + r, r === 1 && j === 1 && i === Math.round(nx * .69) ? [P.odd] : r === 0 ? P.ink : r === 3 ? P.cream : (!c && k === 0) || (c && ex === ey) ? P.ox : P.matcha, .07); }
        else if (y >= cy0 && y < cy0 + bh) add(x, y, 7, P.ox, .07); }
      const n8 = Math.max(2, Math.round((fy1 - cy0 - bh) / (bh * 1.900))), h8 = (fy1 - cy0 - bh) / n8, c8 = Math.round((fx1 - fx0) / (h8 * 1.900)), w8 = (fx1 - fx0) / c8; for (let j = 0; j < n8; j++) for (let i = -1; i <= c8; i++) add(fx0 + (i + (j % 2 ? 1 : .5)) * w8, cy0 + bh + (j + .5) * h8, 8, P.cream, .035);
      await wait();
      // nearest tile of the same class: each tile claims the pixels round it, then a second pass finds how far the next one is
      const N = w * h, d1 = new Float32Array(N).fill(1e9), who = new Int32Array(N).fill(-1), dx = new Float32Array(N).fill(1e9), D = new Uint8ClampedArray(N * 4), grp = new Uint8Array(S.length), Rf = T * 1.450, Rb = bw * 1.050;
      const reach = s => s.k < 2 ? [Rf, Rf] : s.k === 8 ? [w8 * .56, h8 * .56] : [Rb, Rb], span = (s, f) => { const [a, b] = reach(s), x0 = Math.max(0, Math.ceil(s.x - a)), x1 = Math.min(w - 1, s.x + a), y1 = Math.min(h - 1, s.y + b); for (let y = Math.max(0, Math.ceil(s.y - b)); y <= y1; y++) { const e = y * w + (x1 | 0); for (let p = y * w + x0, X = x0; p <= e; p++, X++) if (cls[p] === s.k) f(p, X, y); } };
      S.forEach((s, i) => span(s, (p, x, y) => { const q = s.k === 8 ? Math.max(Math.abs(s.x - x) / w8, Math.abs(s.y - y) / h8) : (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y); if (q < d1[p]) { d1[p] = q; who[p] = i; } })); await wait();
      S.forEach((s, i) => { if (s.k === 8) return; span(s, (p, x, y) => { const j = who[p]; if (j === i || j < 0) return; const o = S[j], l = Math.hypot(s.x - o.x, s.y - o.y); if (l < .5) return; const v = ((s.x - x) * (s.x - x) + (s.y - y) * (s.y - y) - d1[p]) / (2 * l); if (v < dx[p]) dx[p] = v; }); }); await wait();
      const far = w + h * .5; S.forEach((s, i) => { grp[i] = cl(0, Math.floor(((s.x + s.y * .5) / far + (rnd() - .5) * .16) * HANDS), HANDS - 1); });
      const gr = .36 * R + .12, boxes = Array.from({ length: HANDS }, () => [w, h, 0, 0]), G = P.grout, own = new Uint8Array(N);
      for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const j = who[p], k = cls[p], o = p * 4; let q = 0; if (j < 0) { D[o] = G[0]; D[o + 1] = G[1]; D[o + 2] = G[2]; } else { const s = S[j]; let e = dx[p];
          if (k === 8) e = Math.min(w8 / 2 - Math.abs(s.x - x), h8 / 2 - Math.abs(s.y - y)); else if (k < 2) e = Math.min(e, (k ? din[p] : out[p]) - .3); else if (k < 8) e = Math.min(bw / 2 - Math.abs(s.x - x), bh / 2 - Math.abs(s.y - y));
          const a = cl(0, (e - gr) / .9 + .5, 1) * (k === 8 ? 1 : 1), lit = (s.x - x) + (s.y - y) > 0 && e < gr + 1.100 * R && k !== 8 ? (k === 1 ? 1.500 : 1.050) : 1, m = k === 1 ? ACC : k === 8 ? 1.120 : 1; q = grp[j]; D[o] = Math.min(255, G[0] * m) * (1 - a) + s.r * lit * a; D[o + 1] = Math.min(255, G[1] * m) * (1 - a) + s.g * lit * a; D[o + 2] = Math.min(255, G[2] * m) * (1 - a) + s.b * lit * a; }
        D[o + 3] = 255; own[p] = q; const b = boxes[q]; if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; if (y < b[1]) b[1] = y; if (y > b[3]) b[3] = y; }
      const all = new Uint32Array(D.buffer), hands = boxes.map((b, n) => { const a = b[2] - b[0] + 1, e = b[3] - b[1] + 1; if (a < 1) return null; const o = new Uint32Array(a * e); for (let y = 0; y < e; y++) for (let x = 0, s = (y + b[1]) * w + b[0]; x < a; x++, s++) if (own[s] === n) o[y * a + x] = all[s]; return { x: b[0], y: b[1], w: a, h: e, px: o.buffer }; }).filter(Boolean);
      return { flat: { x: 0, y: 0, w, h, px: D.buffer }, hands };
    };
  };
  let bench, jobs = new Map(), job = 0;
  const here1 = d => (bench && bench.set ? bench : (bench = { set: SETTER(cl, dice) })).set(d); // no worker to be had: the same work, in small steps on the page
  function hire() {
    if (!bench) try { const w = new Worker(URL.createObjectURL(new Blob([`const set=(${SETTER})(${cl},${dice});onmessage=async e=>{const r=await set(e.data);postMessage({job:e.data.job,r},[r.flat.px,...r.hands.map(h=>h.px)])}`], { type: 'text/javascript' })));
      bench = { w }; w.onmessage = e => { jobs.get(e.data.job).done(e.data.r); jobs.delete(e.data.job); }; w.onerror = () => { const left = [...jobs.values()]; jobs.clear(); bench = { set: SETTER(cl, dice) }; for (const j of left) here1(j.d).then(j.done); }; } catch { bench = null; }
  }
  function compute(d) {
    hire();
    if (!bench || !bench.w) return here1(d);
    return new Promise(done => { jobs.set(++job, { d, done }); bench.w.postMessage({ ...d, job }); });
  }
  const kept = new Map();
  async function lay(W, H, F, tb, cream) {
    const R = cl(1, devicePixelRatio || 1, 2), w = Math.round(W * R), h = Math.round(H * R), stem = Math.min(...F.lines.map(l => l.z)) * (.115 + .085 * F.s / 100), t = cl(3.200, stem / 3, 6), T = t * R;
    const mask = document.createElement('canvas'); mask.width = w; mask.height = h; const g = mask.getContext('2d', { willReadFrequently: true });
    // the letters as the page itself shows them, squeezed the same way in every browser
    g.scale(R, R); for (const l of F.lines) { g.save(); g.font = `${F.f.weight} ${l.z}px Archivo`; if ('letterSpacing' in g) g.letterSpacing = F.f.track * l.z + 'px'; const base = g.measureText(l.text).width - ('letterSpacing' in g ? F.f.track * l.z : 0); if ('fontStretch' in g) { const near = [[62.500, 'extra-condensed'], [75, 'condensed'], [87.500, 'semi-condensed'], [100, 'normal'], [112.500, 'semi-expanded'], [125, 'expanded']].reduce((a, b) => Math.abs(b[0] - F.s) < Math.abs(a[0] - F.s) ? b : a); g.fontStretch = near[1]; } const now = g.measureText(l.text).width - ('letterSpacing' in g ? F.f.track * l.z : 0); g.translate(l.x, l.y); g.scale(l.w / (now || base), 1); g.fillText(l.text, 0, 0); g.restore(); }
    const src = g.getImageData(0, 0, w, h).data, r = await compute({ src, W, H, w, h, R, T, tb, cream, seed: 'tile' + F.lines[0].text });
    const paint = p => { const c = document.createElement('canvas'); c.width = p.w; c.height = p.h; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.px), p.w, p.h), 0, 0); c.style.cssText = `left:${p.x / R}px;top:${p.y / R}px;width:${p.w / R}px;height:${p.h / R}px`; return c; };
    return { flat: paint(r.flat), hands: r.hands.map(paint) };
  }

  /* ---------------------------------------------------------------- putting a sign up */
  const faces = Promise.all([['Archivo', 900], ['Archivo', 700], ['Kosu Showcard', 900], ['Borel', 400], ['Caprasimo', 400], ['Overpass', 700], ['Overpass', 400]].map(([f, w]) => document.fonts.load(`${w} 40px "${f}"`, 'aé')));
  let hung = false; const here = () => faces.then(() => coming); here().then(() => { hung = true; }); // hung: faces and symbols are here, so a sign can stand in the same frame
  faces.then(() => (window.requestIdleCallback || setTimeout)(hire)); // the tile setter is at work before the first tile sign
  let uid = 0; const tall = W => Math.round(cl(188, 126 + W * .2, 280));
  function draw(el, o, deep = false) {
    const W = Math.round(el.clientWidth); if (!W) return 0;
    const u = cl(.72, W / 605, 1.200), v = cl(.84, W / 605, 1.100), H = tall(W), L = Math.round(24 * u), SB = deep ? Math.round(4 * cl(4.400, 5.600 * u, 6.600)) + 1 : Math.round(14 * u), SH = Math.round(cl(34, 42 * u, 46)), Z = H - SB - SH - 3 * u, id = 'g' + ++uid;
    const has = o.score != null && o.score !== '', q = MAKE[o.type]({ W, H, u, L, SB, SH, Z, v, id, rnd: dice(o.name), name: o.name, score: has }), T = o.tag || 'h2';
    const nm = `<${T} class="sg-name" aria-label="${esc(o.name)}">${set(q.F, q.wrap)}</${T}>`, sym = icon(o.symbol, q.cut) || icon('type-' + o.type, q.cut);
    const kind = `<span class="sg-kind">${sym ? `<span class="sg-sym">${sym}</span>` : ''}<span class="sg-line">${esc(o.line || '')}</span></span>`, score = has ? `<b class="sg-score" role="img" aria-label="Rated ${(+o.score).toFixed(1)} of 5">${STAR}<span>${(+o.score).toFixed(1)}</span></b>` : '';
    el.innerHTML = `<div class="sg sg-${o.type}" data-size="${W < 480 ? 's' : 'l'}" style="--u:${u.toFixed(3)};--v:${v.toFixed(3)};--H:${H}px;--L:${L}px;--SB:${SB}px;--SH:${SH}px;--P:${o.corner && o.corner.length ? 60 : 0}px;${q.vars || ''}">${o.corner && o.corner.length ? `<div class="sg-post">${plates(o.corner, o.label)}</div>` : ''}<div class="sg-body">${q.html(nm, kind, score)}</div></div>`;
    if (o.type === 'sweet') el.querySelectorAll('.cardbox').forEach((c, i) => { const l = c.querySelector('.l'), k = q.cards[i]; l.style.left = px(parseFloat(l.style.left) - k.x); l.style.top = px(parseFloat(l.style.top) - k.y); });
    if (o.type === 'todo') { const Q = [...el.querySelectorAll('.l')], k = Math.min(1, (W - 2 * L) / Math.max(...Q.map(l => l.offsetWidth))); for (const l of Q) { if (k < 1) { const z = parseFloat(l.style.fontSize), b = q.F.m.base; l.style.top = px(parseFloat(l.style.top) + z * (1 - k) * (b - q.F.m.cap / 2)); l.style.fontSize = z * k + 'px'; } l.style.left = px((W - l.offsetWidth) / 2); } }
    // a long line first gets a little smaller, then takes two lines. It never leaves its strip
    const ln = el.querySelector('.sg-line'), par = ln.closest('.sg-strip'), room = () => par.clientWidth - (score && par.querySelector('.sg-score') ? par.querySelector('.sg-score').offsetWidth + 12 * u : 0) - 1, kd = ln.parentNode, wide = () => { kd.style.flexShrink = 0; const w = kd.offsetWidth; kd.style.flexShrink = ''; return w; };
    const a = wide(), b = room(); if (a > b) { const s = parseFloat(getComputedStyle(ln).fontSize), text = ln.offsetWidth, z = s * (b - (a - text)) / text; if (z >= (W < 480 ? 14.500 : 15.500)) ln.style.fontSize = z - .1 + 'px'; else { if (o.type === 'tea' && !deep) return draw(el, o, true); /* two lines stand clear of the tile border */ ln.classList.add('two'); kd.style.maxWidth = b + 'px'; const g = document.createRange(); g.selectNodeContents(ln); ln.style.width = Math.ceil(g.getBoundingClientRect().width / (o.type === 'cause' ? .995 : 1)) + 2 + 'px'; } }
    el._anim = null; el._tiles = null; // a sign set again leaves an entrance that was under way
    const run = el._run = {}; let set1 = Promise.resolve();
    if (o.type === 'tea') { const key = [W, H, o.name, devicePixelRatio, deep].join('|'), body = el.querySelector('.laid'); if (!kept.has(key)) { if (kept.size > 6) kept.clear(); kept.set(key, lay(W, H, q.F, q.tb, [Z - 1 * u])); } set1 = kept.get(key).then(r => { if (el._run !== run) return; el._tiles = r; body.replaceChildren(r.flat); }); }
    return { W, set: set1 };
  }
  function sign(el, o) {
    if (el._sg) el._sg.stop(); const me = el._sg = { o, W: 0, stop() { me.gone = 1; ro.disconnect(); el._run = null; } };
    const ro = new ResizeObserver(() => { if (!me.gone && Math.round(el.clientWidth) !== me.W) me.W = (draw(el, o) || me).W; });
    // the sign's place is kept from the start, so nothing below it moves when the faces arrive
    if (el.clientWidth) el.style.minHeight = tall(el.clientWidth) + (o.corner && o.corner.length ? 60 : 0) + 'px';
    const put = () => { if (me.gone) return; const d = draw(el, o); el.style.minHeight = ''; me.W = d ? d.W : 0; ro.observe(el); if (!d) return; if (o.still || calm.matches) return d.set; if (o.type === 'tea') return go(el, d.set); go(el); };
    me.up = hung ? Promise.resolve(put()) : here().then(put);
    return { ready: me.up, enter: () => enter(el), leave: () => leave(el) };
  }

  /* ---------------------------------------------------------------- entrances: how each one really goes up. Under 1.1 s; the name can be read from the first picture */
  const mv = (list, n, fr, ms, delay = 0, easing = E.settle) => { if (n) list.push(n.animate(fr, { duration: ms, delay, easing, fill: 'backwards' })); };
  const COME = {
    // the plate drops into the pavement; the cellar lights come on from left to right, each with a blink
    coffee(q, A, qq) { mv(A, q('.sg-body'), [{ transform: 'translateY(-9px)', easing: E.leave }, { transform: 'none', offset: .55 }, { transform: 'translateY(-2px)', offset: .75 }, { transform: 'none' }], 260, 0, 'linear'); qq('.dark').forEach((n, i) => mv(A, n, [{ opacity: 1 }, { opacity: 1, offset: .35 }, { opacity: .1, offset: .45 }, { opacity: .7, offset: .6 }, { opacity: 0 }], 420, i * 66, 'linear')); },
    // handfuls of tile are pressed in along the wall
    tea(q, A, qq, el) { const t = el._tiles, box = q('.laid'); if (!t) return; box.replaceChildren(...t.hands); t.hands.forEach((n, i) => mv(A, n, [{ opacity: 0, transform: 'translate(-6px,-14px) scale(1.03)' }, { opacity: 1, transform: 'none' }], 300, 20 + i * 70)); },
    // the first card is up; the rest are slapped on, each with a thumb on the tape
    sweet(q, A, qq) { qq('.cardbox').forEach((n, i) => { const r = n.style.transform; mv(A, n, i ? [{ opacity: 0, transform: `translate(${i % 2 ? 16 : -16}px,-20px) rotate(${i % 2 ? 9 : -9}deg) scale(1.14)` }, { opacity: 1, offset: .3 }, { opacity: 1, transform: r }] : [{ transform: 'rotate(-5deg) scale(1.05)' }, { transform: r }], 340, i * 100, E.spring); }); const d = qq('.cardbox').length * 100; mv(A, q('.sg-kind'), [{ opacity: 0, transform: 'translateY(-12px) rotate(-3deg)' }, { opacity: 1, offset: .4 }, { opacity: 1, transform: 'none' }], 320, d, E.spring); mv(A, q('.sg-score'), [{ opacity: 0, transform: 'rotate(40deg) scale(1.7)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'rotate(-7deg)' }], 380, d + 110, E.spring); },
    // the tube stutters, catches, and one letter needs a moment longer
    old(q, A, qq) { const f = [{ opacity: .12 }, { opacity: .9, offset: .08 }, { opacity: .1, offset: .14 }, { opacity: .1, offset: .34 }, { opacity: 1, offset: .38 }, { opacity: .25, offset: .46 }, { opacity: 1, offset: .56 }, { opacity: 1 }]; for (const n of qq('.tube,.core,.spill')) mv(A, n, f, 620, 40, 'linear'); for (const n of qq('.tube .late,.core .late')) mv(A, n, [{ opacity: 0 }, { opacity: 0, offset: .72 }, { opacity: .8, offset: .76 }, { opacity: .15, offset: .82 }, { opacity: 1, offset: .93 }, { opacity: 1 }], 1050, 40, 'linear'); mv(A, q('.sg-strip'), [{ opacity: .55 }, { opacity: 1, offset: .4 }, { opacity: .6, offset: .6 }, { opacity: 1 }], 300, 180, 'linear'); },
    // cranked down from half way; the edge swings after it
    world(q, A) { const top = parseFloat(q('.face').style.height); mv(A, q('.face'), [{ transform: 'scaleY(.52)' }, { transform: 'none' }], 520); mv(A, q('.val'), [{ transform: `translateY(${-top * .48}px)` }, { transform: 'none' }], 520); const s = q('.val').firstElementChild; mv(A, s, [{ transform: 'none' }, { transform: 'scaleY(.86)', offset: .3 }, { transform: 'scaleY(1.07)', offset: .55 }, { transform: 'scaleY(.98)', offset: .8 }, { transform: 'none' }], 620, 220, 'ease-in-out'); },
    // letters are pushed together along their tracks; the bulbs run once along the lip
    todo(q, A, qq) { qq('.l').forEach((l, k) => { const c = [...l.querySelectorAll('.c')], mid = (c.length - 1) / 2; c.forEach((n, i) => { const r = getComputedStyle(n).transform; mv(A, n, [{ transform: `translateX(${(i - mid) * 3 + (k % 2 ? -9 : 9)}px) ${r === 'none' ? '' : r}` }, { transform: r === 'none' ? 'none' : r }], 420, Math.abs(i - mid) * 14 + k * 50); }); }); qq('[data-b]').forEach((n, i) => mv(A, n, [{ opacity: .1 }, { opacity: 1, offset: .5 }, { opacity: 1 }], 160, 160 + i * 60, 'linear')); mv(A, q('.sg-line'), [{ transform: 'translateX(7px)' }, { transform: 'none' }], 420, 60); },
    // slapped on, smoothed down, and the sticker last
    cause(q, A) { mv(A, q('.poster'), [{ transform: 'translate(5px,-12px) rotate(2.400deg) scale(1.045)' }, { transform: 'rotate(-.7deg) scale(.995)', offset: .6 }, { transform: 'rotate(-.7deg)' }], 340, 0, E.settle); mv(A, q('.sg-score'), [{ opacity: 0, transform: 'rotate(-30deg) scale(1.8)' }, { opacity: 1, offset: .3 }, { opacity: 1, transform: 'rotate(6deg)' }], 360, 300, E.spring); }
  };
  function go(el, wait) {
    const root = el.querySelector('.sg'); if (!root) return Promise.resolve(); const type = el._sg.o.type, A = el._anim = [], q = s => root.querySelector(s), qq = s => [...root.querySelectorAll(s)];
    // the city's own plates swing a little on their pole, on every sign
    qq('.sg-post .pl b').forEach((n, i) => { n.style.transformOrigin = '100% 50%'; mv(A, n, [{ transform: `perspective(300px) rotateY(${i ? -48 : 42}deg)` }, { transform: 'perspective(300px) rotateY(-9deg)', offset: .5 }, { transform: 'none' }], 620, i * 70, 'ease-out'); });
    const start = () => { if (el._anim !== A) return; COME[type](q, A, qq, el); return Promise.all(A.map(a => a.finished.catch(() => 0))).then(() => { if (type === 'tea' && el._anim === A && el._tiles) q('.laid').replaceChildren(el._tiles.flat); }); };
    return wait ? wait.then(start) : start();
  }
  function enter(el) { if (!el._sg) return Promise.resolve(); return el._sg.up.then(() => { for (const a of el._anim || []) a.cancel(); el._gone && el._gone.cancel(); el._gone = null; if (!calm.matches) return go(el); }); }
  function leave(el) { const r = el.querySelector('.sg'); if (!r || calm.matches) return Promise.resolve(); el._gone = r.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 200, easing: E.leave, fill: 'forwards' }); return el._gone.finished.catch(() => 0); }

  /* ---------------------------------------------------------------- small signs */
  const lensRow = `<svg viewBox="0 0 76 9" preserveAspectRatio="xMidYMax meet"><g fill="#e9f5f0">${rep(61, i => `<circle cx="${4 + (i - 26) * 8.500}" cy="3.800" r="2.900" ${i === 32 ? 'fill="#c8b5e6"' : ''}/>`)}</g></svg>`;
  const CUE = {
    coffee: lensRow, tea: `<svg viewBox="0 0 76 9" preserveAspectRatio="xMidYMax meet"><path fill="#fbf8ea" d="M-220 0h520v9h-520z"/><path fill="#16201a" d="${rep(58, i => `M${i * 9 - 224} 0h4.500v4.500h-4.500zM${i * 9 - 219.500} 4.500h4.500V9h-4.500z`)}"/></svg>`,
    sweet: '', old: '', world: '<svg viewBox="0 0 76 9" preserveAspectRatio="none"><path fill="#ffd23a" d="M0 0h76v9H0z"/></svg>',
    todo: `<svg viewBox="0 0 76 9" preserveAspectRatio="xMidYMax meet"><path fill="#ffc20a" d="M-220 0h520v9h-520z"/><g fill="#fffbe6" stroke="#9b7100" stroke-width=".8">${rep(61, i => `<circle cx="${4 + (i - 26) * 8.500}" cy="4.500" r="2.300"/>`)}</g></svg>`, cause: '<svg viewBox="0 0 76 9" preserveAspectRatio="none"><path fill="#3b655e" d="M0 1.500l76-1.500v9H0z"/></svg>'
  };
  const face = (type, one, text, symbol) => `<span class="sf sf-${type}"><i class="cue">${CUE[type]}</i><span class="sf-sym">${icon(symbol, 'var(--g)') || icon('type-' + type, 'var(--g)')}</span><span class="sf-w">${text ? esc(text) : TYPES[type].map(esc).join(one ? ' ' : '<br>')}</span></span>`;
  function buttons(el, { value = null, onPick } = {}) {
    const api = { value, set(t) { api.value = t || null; el.classList.toggle('has', !!t); for (const b of el.children) b.setAttribute('aria-pressed', b.dataset.type === t); }, face: t => el.querySelector(`[data-type=${t}] .sf`) };
    const fill = () => { el.classList.add('sb-row'); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Kinds of cafe'); el.innerHTML = Object.keys(TYPES).map(t => `<button type="button" class="sb" data-type="${t}" aria-label="${esc(TYPES[t].join(' '))}">${face(t)}<span class="off" aria-hidden="true">${TYPES[t].map(esc).join('<br>')}</span></button>`).join(''); api.set(api.value); };
    fill(); coming.then(fill); el.onclick = e => { const b = e.target.closest('.sb'); if (!b) return; const t = b.dataset.type === api.value ? null : b.dataset.type; api.set(t); if (onPick) onPick(t, b.querySelector('.sf').getBoundingClientRect()); };
    return api;
  }
  // the first sign is hung in the sentence; after that the next one rolls in, as on the front of a bus. from: where it was carried from
  function title(el, type, from, text) {
    const key = type + (text || ''), old = el._type, was = el.querySelector('.sf:not(.out)'); if (was && old === key) return; el._type = key; el.classList.add('st'); el.querySelector('.out')?.remove(); const t = document.createElement('div'); t.innerHTML = face(type, 1, text); const now = t.firstChild;
    if (was) { el.replaceChildren(now, was); was.classList.add('out'); if (calm.matches) was.remove(); else { const o = { duration: 320, easing: E.settle }, k = el.animate([{ width: was.offsetWidth + 'px' }, { width: now.offsetWidth + 'px' }], { duration: 1 }); k.cancel(); now.animate([{ transform: 'translateY(46px)' }, { transform: 'none' }], o); was.animate([{ transform: 'none' }, { transform: 'translateY(-46px)' }], o).finished.then(() => was.remove(), () => was.remove()); } }
    else { el.replaceChildren(now); if (from && !calm.matches) { el.style.overflow = 'visible'; const b = now.getBoundingClientRect(), s = Math.min(from.width / b.width, from.height / b.height), x = from.left - b.left, y = from.top - b.top; now.style.transformOrigin = '0 0'; now.animate([{ transform: `translate(${x}px,${y}px) scale(${s})` }, { transform: `translate(${x * .3}px,${y * .3 - 12}px) scale(1.03) rotate(2deg)`, offset: .5 }, { transform: 'none' }], { duration: 420, easing: E.settle }).finished.then(() => { el.style.overflow = ''; }, () => 0); } }
  }

  return { sign, enter, leave, buttons, title, face, plates, icon, symbols, STAR, TYPES, esc, get ready() { return here(); } };
})();
