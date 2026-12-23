/* THE CITY. window.CitySigns:
     sign(el, {type, name, line, corner, score, still})  sets one sign as live text in el and plays its arrival; el keeps its own width
     play(el)                         plays the arrival again
     token(el, type)                  the type button's face, cut from the same material
     strip(el, {type, text})          the chosen type inside the title line
     station(el, {name, lines, walk}) the black enamel plate
     ready                            a promise: the faces are loaded
   corner is ['W 10 St', '7 Av S']. Nothing moves but transform and opacity, and nothing at all under reduced motion. */
window.CitySigns = (() => {
  'use strict';
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (a, v, b) => Math.max(a, Math.min(b, v)), px = v => v.toFixed(2) + 'px';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const E = { settle: 'cubic-bezier(.16,1,.3,1)', glide: 'cubic-bezier(.4,0,.2,1)', spring: 'cubic-bezier(.34,1.4,.64,1)', leave: 'cubic-bezier(.55,0,1,.45)' };
  // the same signs every time: chance with a fixed start
  const dice = (s = 7) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const div = (cls, parent, html = '') => { const d = document.createElement('div'); d.className = cls; if (html.nodeType) d.append(html); else d.innerHTML = html; if (parent) parent.append(d); return d; };
  const svg = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
  const cloud = (id, freq, oct, matrix, seed) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}"/><feColorMatrix values="${matrix}"/></filter>`;
  let uid = 0;
  // a drawing made once and kept as a picture, so that light and shade cost nothing while a sign moves. x, y: which part of the drawing it shows
  const kept = new Map(); let waiting = [];
  function art(w, h, inner, x = 0, y = 0) {
    const R = clamp(1, devicePixelRatio || 1, 2), c = document.createElement('canvas'), key = [w, h, x, y, R, inner].join('|'); c.width = Math.ceil(w * R); c.height = Math.ceil(h * R); c.style.cssText = `left:${px(x)};top:${px(y)};width:${px(c.width / R)};height:${px(c.height / R)}`;
    if (!kept.has(key)) { if (kept.size > 160) kept.clear(); kept.set(key, new Promise(done => { const i = new Image(), b = document.createElement('canvas'); b.width = c.width; b.height = c.height; i.onload = () => { const g = b.getContext('2d'); g.drawImage(i, 0, 0, b.width, b.height); try { g.getImageData(0, 0, 1, 1); } catch { } done(b); }; i.onerror = () => done(null);
      i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${c.width}" height="${c.height}" viewBox="${x} ${y} ${c.width / R} ${c.height / R}">${inner}</svg>`); })); }
    waiting.push(kept.get(key).then(b => b && c.getContext('2d').drawImage(b, 0, 0))); return c;
  }

  /* ---------------------------------------------------------------- surfaces: two grounds drawn by the browser's own noise */
  const noise = (w, h, freq, oct, matrix, seed = 3) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="n" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="${matrix}"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg>`)}")`;
  const css = document.createElement('style');
  css.textContent = `:root{--grain:${noise(220, 220, '.9', 2, '0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 0 0 0 0 1.1 -.5')};--patina:${noise(700, 340, '.045 .009', 4, '0 0 0 0 .42 0 0 0 0 .86 0 0 0 0 .78 0 0 0 1.9 -.86')};--bricks:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="72" height="23"><rect width="72" height="23" fill="#c98a6c"/><path fill="#a53a29" d="M0 0h35v10.500H0z"/><path fill="#96301f" d="M36 0h35v10.500H36z"/><path fill="#8f2d20" d="M-18 11.500h35V22h-35zM54 11.500h35V22H54z"/><path fill="#a83c2b" d="M18 11.500h35V22H18z"/></svg>')}");--rust:${noise(700, 340, '.011 .016', 4, '0 0 0 0 .62 0 0 0 0 .32 0 0 0 0 .18 0 0 0 1.5 -.68', 12)}}`;
  document.head.append(css);

  /* ---------------------------------------------------------------- lettering: find the largest setting on one to three lines */
  const FACE = {
    coffee: { font: 'Archivo', weight: 900, caps: 1, widths: [125, 112, 100, 87.5, 75], gap: .34, track: .01 },
    tea: { font: 'Archivo', weight: 900, caps: 1, widths: [112.5, 100, 87.5, 75, 62.5], gap: .36, track: 0 },
    sweet: { font: 'Berkshire Swash', weight: 400, gap: .5, track: 0 },
    old: { font: 'Alfa Slab One', weight: 400, caps: 1, gap: .26, track: .005, justify: 1 },
    world: { font: 'Archivo', weight: 800, caps: 1, widths: [112, 100, 87.5, 75, 62.5], gap: .34, track: .015 },
    todo: { font: 'Overpass', weight: 900, gap: .46, track: -.012 },
    cause: { font: 'Cinzel', weight: 900, caps: 1, gap: .36, track: .015 }
  };
  const up = s => s.toLocaleUpperCase('en');
  const STRETCH = { 62.5: 'extra-condensed', 75: 'condensed', 87.5: 'semi-condensed', 100: 'normal', 112.5: 'semi-expanded', 125: 'expanded' };
  const pad = document.createElement('canvas').getContext('2d'), measured = {};
  const metrics = f => measured[f.font] ||= (() => { pad.font = `${f.weight} 200px "${f.font}"`; const H = pad.measureText('H'), a = pad.measureText('x'), g = pad.measureText('gp'); return { cap: H.actualBoundingBoxAscent / 200, asc: H.fontBoundingBoxAscent / 200, desc: H.fontBoundingBoxDescent / 200, low: g.actualBoundingBoxDescent / 200, x: a.actualBoundingBoxAscent / 200 }; })();
  let ruler;
  const widths = {};
  function width(f, text, stretch) { // at 100px, tracking included
    const key = f.font + stretch + text; if (widths[key]) return widths[key];
    if (!ruler) { ruler = document.createElement('span'); ruler.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre'; document.body.append(ruler); }
    ruler.style.font = `${f.weight} 100px "${f.font}"`; ruler.style.fontStretch = stretch + '%'; ruler.style.letterSpacing = f.track + 'em'; ruler.textContent = text;
    return widths[key] = ruler.getBoundingClientRect().width - f.track * 100;
  }
  // every way to break the words over n lines, never leaving "&" at the end of one
  function breaks(words, n) {
    if (n === 1) return [[words.join(' ')]];
    const out = [];
    for (let i = 1; i <= words.length - n + 1; i++) if (words[i - 1] !== '&') for (const rest of breaks(words.slice(i), n - 1)) out.push([words.slice(0, i).join(' '), ...rest]);
    return out;
  }
  const ACCENT = /[À-ÖØ-ÝĀ-Ž]/;
  function fit(type, name, box, max) {
    const f = FACE[type], m = metrics(f), text = f.caps ? up(name) : name, words = text.trim().split(/\s+/), low = f.caps ? (/[ÇŞĢ]/.test(text) ? .16 : 0) : m.low;
    let best = null;
    for (let n = 1; n <= Math.min(3, words.length); n++) for (const lines of breaks(words, n)) for (const s of f.widths || [100]) {
      const w = lines.map(l => width(f, l, s));
      let size, h;
      if (f.justify) { // a wall painter fills the wall: every line its own size, small words small
        const small = lines.map((l, i) => n > 1 && /^(THE|LA|LE|OF|AT)$/.test(l)), top = box.h * (n === 1 ? .74 : n === 2 ? .5 : .36);
        size = lines.map((l, i) => small[i] ? Math.min(top * .42, box.h * .17) / m.cap : Math.min(box.w / w[i] * 100, top / m.cap));
        const big = Math.max(...size); size = size.map((v, i) => small[i] ? v : Math.min(v, big));
        const all = size.reduce((a, v) => a + v * m.cap, 0) + Math.max(...size) * m.cap * f.gap * (n - 1) + (ACCENT.test(lines[0]) ? size[0] * .2 : 0), k = Math.min(1, box.h / all);
        size = size.map(v => v * k);
        const worst = Math.min(...size.filter((v, i) => !small[i])), ink = size.reduce((a, v, i) => a + v * v * w[i] / 100, 0);
        const good = Math.sqrt(ink) * Math.pow(worst / Math.max(...size), .35) * (small.some((v, i) => v && i) ? .8 : 1);
        if (!best || good > best.good) best = { good, lines, size, s, w, small };
      } else {
        const hi = (ACCENT.test(lines[0]) ? .2 : 0), rows = n * m.cap + (n - 1) * m.cap * (f.gap + (lines.slice(1).some(l => ACCENT.test(l)) ? .16 : 0)) + hi + low * .8;
        size = Math.min(box.w / Math.max(...w) * 100, box.h / rows, max || 999);
        const good = size * Math.pow(s / 100, .74) * (1 - .04 * n) * Math.pow(Math.min(...w) / Math.max(...w), .06);
        if (!best || good > best.good) best = { good, lines, size: lines.map(() => size), s, w };
      }
    }
    // where each line stands: x and baseline, the whole set centred in its box
    const { lines, size, s, w, small } = best, S = Math.max(...size), gap = S * m.cap * (f.gap + (lines.slice(1).some(l => ACCENT.test(l)) ? .16 : 0)), hi = ACCENT.test(lines[0]) ? size[0] * .2 : 0;
    const tall = hi + size.reduce((a, v) => a + v * m.cap, 0) + gap * (lines.length - 1) + S * low * .8; let y = box.y + (box.h - tall) / 2 + hi;
    return { f, m, s, set: lines.map((text, i) => { y += size[i] * m.cap; const o = { text, size: size[i], w: w[i] * size[i] / 100, x: box.x + (box.w - w[i] * size[i] / 100) * (box.at ?? .5), y, small: small && small[i] }; y += gap; return o; }) };
  }
  // the lines as real text. Each keeps the cafe's own spelling; capitals are only how the sign shows them
  function letter(nm, name, F) {
    const words = name.trim().split(/\s+/); let i = 0;
    nm.innerHTML = F.set.map(l => { const n = l.text.split(' ').length, own = words.slice(i, i += n).join(' '), h = (F.m.asc + F.m.desc) * l.size;
      return `<span class="l${l.small ? ' sm' : ''}" style="left:${px(l.x)};top:${px(l.y - F.m.asc * l.size)};font:${F.f.weight} ${px(l.size)}/${px(h)} '${F.f.font}';font-stretch:${F.s}%;letter-spacing:${F.f.track}em${F.f.caps ? ';text-transform:uppercase' : ''}">${esc(own)}</span>`; }).join(' ');
  }

  /* ---------------------------------------------------------------- the mosaic
     Pieces are laid the way a setter lays them: rows that follow the edge of each letter inside and out, straight courses for the rest,
     and a border on a grid. Every pixel belongs to its nearest piece; close to two pieces at once it is grout. */
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const GREEN = ['#0d3a28', '#114631', '#0a3122', '#17533a'].map(hex), MATCHA = ['#c9df8f', '#d6e8a4', '#bcd57d', '#d0e498', '#c3da8a', '#dceab3', '#b3ce74'].map(hex),
    CREAM = ['#f7f3df', '#efe9cf', '#fbf8ea'].map(hex), MID = ['#4f9a5c', '#5aa566', '#468d54', '#64ad6c'].map(hex), OCHRE = ['#e8a93a', '#f0b64c', '#dd9a2a'].map(hex), GROUT = hex('#8fa070');
  function edt(on, w, h) { // distance to the nearest pixel that is on (exact, two passes)
    const INF = 1e9, d = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
    const line = (get, set, len) => { let k = 0; for (let q = 0; q < len; q++) f[q] = get(q); v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const p = v[k]; set(q, (q - p) * (q - p) + f[p]); } };
    for (let i = 0; i < d.length; i++) d[i] = on[i] ? 0 : INF;
    for (let x = 0; x < w; x++) line(q => d[q * w + x], (q, r) => { d[q * w + x] = r; }, h);
    for (let y = 0; y < h; y++) line(q => d[y * w + q], (q, r) => { d[y * w + q] = r; }, w);
    for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]);
    return d;
  }
  // a large one is worked out in short turns of 6 ms, so nothing on the page waits for it; small ones at once
  const mosaic = (...a) => { const g = lay(...a); let r; do r = g.next(); while (!r.done); return r.value; };
  const patiently = (...a) => new Promise(done => { const g = lay(...a), turn = () => { const end = performance.now() + 6; let r; do r = g.next(); while (!r.done && performance.now() < end); if (r.done) done(r.value); else setTimeout(turn); }; setTimeout(turn); });
  function* lay(W, H, draw, { t, tb, rows, R = clamp(1, devicePixelRatio || 1, 2) }) {
    const w = Math.round(W * R), h = Math.round(H * R), c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }), rnd = dice(41), T = t * R;
    g.scale(R, R); g.fillStyle = '#000'; draw(g); g.setTransform(1, 0, 0, 1, 0, 0);
    const img = g.getImageData(0, 0, w, h), on = new Uint8Array(w * h), off = new Uint8Array(w * h);
    for (let i = 0; i < on.length; i++) { on[i] = img.data[i * 4 + 3] > 127 ? 1 : 0; off[i] = 1 - on[i]; }
    yield; const din = edt(off, w, h); yield; const out = edt(on, w, h); yield;
    // classes: 1 letter, 0 field, 2.. border courses
    const nx = Math.round(W / tb / 2) * 2 + 1, ny = Math.round(H / tb / 2) * 2 + 1, bw = w / nx, bh = h / ny, edge = rows;
    const S = []; // x, y, class, colour, light, order
    const add = (x, y, k, set) => { const q = set[rnd() * set.length | 0], l = .94 + rnd() * .12; S.push({ x, y, k, r: q[0] * l, g: q[1] * l, b: q[2] * l, o: 0 }); };
    const field = edge ? { x0: edge * bw, y0: edge * bh, x1: w - edge * bw, y1: h - edge * bh } : { x0: 0, y0: 0, x1: w, y1: h };
    const inField = (x, y) => x >= field.x0 && x < field.x1 && y >= field.y0 && y < field.y1;
    const seen = new Uint8Array(w * h);
    function follow(d, at, k, set) {
      seen.fill(0);
      const isOn = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !seen[y * w + x] && Math.abs(d[y * w + x] - at) <= .75 && inField(x, y);
      for (let y0 = field.y0 | 0; y0 < field.y1; y0++) for (let x0 = field.x0 | 0; x0 < field.x1; x0++) {
        if (!isOn(x0, y0)) continue;
        let x = x0, y = y0, run = T, sx = -99, sy = -99;
        for (;;) {
          if (run >= T) { if (Math.hypot(x - sx, y - sy) > T * .6) add(x, y, k, set); sx = x; sy = y; run = 0; }
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = (y + a) * w + x + b; if (x + b >= 0 && x + b < w && q >= 0 && q < seen.length) seen[q] = 1; }
          let bx = -1, by = 0, bd = 99;
          for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const m = a * a + b * b; if (m < bd && isOn(x + b, y + a)) { bd = m; bx = x + b; by = y + a; } }
          if (bx < 0) break; run += Math.sqrt(bd); x = bx; y = by;
        }
      }
    }
    let deep = 0; for (let i = 0; i < din.length; i++) if (on[i] && din[i] > deep) deep = din[i];
    for (let b = 0; (b + .5) * T < deep || b === 0; b++) follow(din, Math.min((b + .5) * T, deep * .8), 1, GREEN); yield;
    follow(out, .55 * T, 0, CREAM); yield; follow(out, 1.6 * T, 0, MATCHA); yield;
    const ch = (field.y1 - field.y0) / Math.round((field.y1 - field.y0) / (T * 1.12));
    for (let y = field.y0 + ch / 2; y < field.y1; y += ch) for (let x = field.x0 + rnd() * T; x < field.x1; x += T * (1 + rnd() * .35)) { const i = (y | 0) * w + (x | 0); if (!on[i] && out[i] > 2.15 * T) add(x, y, 0, MATCHA); }
    if (edge) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const ex = Math.min(i, nx - 1 - i), ey = Math.min(j, ny - 1 - j), r = Math.min(ex, ey); if (r >= edge) continue;
      const corner = ex < edge && ey < edge, along = Math.abs((ey <= ex ? i - (nx - 1) / 2 : j - (ny - 1) / 2)) % 6, band = r - 2; // band 0..2 is the pattern
      let set = r === 0 ? GREEN : r === 1 || r === edge - 1 ? CREAM : MID;
      if (r > 1 && r < edge - 1) { const mid = Math.abs(band - (edge - 4) / 2); set = along === 0 ? (mid < 1 ? GREEN : OCHRE) : (along === 1 || along === 5) && mid < 1 ? OCHRE : MID; }
      if (corner && r > 1 && r < edge - 1) { const a = Math.abs(ex - 3), b = Math.abs(ey - 3); set = Math.max(a, b) < .6 ? OCHRE : GREEN; }
      add((i + .5) * bw, (j + .5) * bh, 2 + r, set);
    }
    // nearest piece of the same class, found cell by cell
    const B = Math.max(T, bw) * 1.02, gx = Math.ceil(w / B), gy = Math.ceil(h / B), cell = Array.from({ length: gx * gy }, () => []);
    const N = 12, reach = w + h * .7;
    S.forEach((s, i) => { s.o = clamp(0, Math.floor(((s.x + s.y * .7) / reach + (rnd() - .5) * .14) * N), N - 1); s.lit = rnd(); cell[Math.min(gy - 1, s.y / B | 0) * gx + Math.min(gx - 1, s.x / B | 0)].push(s); });
    const D = img.data, group = new Uint8Array(w * h), grout = .42 * R + .14, bevel = Math.max(1.1 * R, T * .2);
    for (let cy = 0; cy < gy; cy++) for (let cx = 0; cx < gx; cx++) {
      if (!(cx % 8)) yield;
      const near = [];
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (cy + a >= 0 && cy + a < gy && cx + b >= 0 && cx + b < gx) near.push(...cell[(cy + a) * gx + cx + b]);
      const x1 = Math.min(w, Math.ceil((cx + 1) * B)), y1 = Math.min(h, Math.ceil((cy + 1) * B)), n = near.length;
      for (let y = Math.ceil(cy * B); y < y1; y++) for (let x = Math.ceil(cx * B); x < x1; x++) {
        const p = y * w + x; let k = on[p];
        if (edge && !inField(x, y)) k = 2 + Math.min(x / bw | 0, y / bh | 0, (w - 1 - x) / bw | 0, (h - 1 - y) / bh | 0);
        let s = null, d1 = 1e9;
        for (let i = 0; i < n; i++) { const q = near[i]; if (q.k !== k) continue; const d = (q.x - x) * (q.x - x) + (q.y - y) * (q.y - y); if (d < d1) { d1 = d; s = q; } }
        const o = p * 4; if (!s) { D[o] = GROUT[0]; D[o + 1] = GROUT[1]; D[o + 2] = GROUT[2]; D[o + 3] = 255; continue; }
        let e = 1e9, ux = 0, uy = 0; // the closest edge, and which way it faces
        for (let i = 0; i < n; i++) { const q = near[i]; if (q === s || q.k !== k) continue; const dx = q.x - s.x, dy = q.y - s.y, l = Math.sqrt(dx * dx + dy * dy); if (l < .5) continue; const v = ((q.x - x) * (q.x - x) + (q.y - y) * (q.y - y) - d1) / (2 * l); if (v < e) { e = v; ux = dx / l; uy = dy / l; } }
        if (k < 2) { const v = (k ? din[p] : out[p]) - .35; if (v < e) { e = v; ux = uy = 0; } }
        const a = clamp(0, (e - grout) / .9 + .5, 1), rim = clamp(0, 1 - (e - grout) / bevel, 1), light = 1 + rim * (-(ux * .5 + uy * .85)) * (k === 1 ? .55 : .16) + (s.lit > .93 ? .1 : 0);
        for (let q = 0; q < 3; q++) { const col = (q === 0 ? s.r : q === 1 ? s.g : s.b) * light; D[o + q] = GROUT[q] * (k === 1 ? .55 : 1) * (1 - a) + col * a; }
        D[o + 3] = 255; group[p] = s.o;
      }
    }
    g.putImageData(img, 0, 0); c.style.width = px(W); c.style.height = px(H); c.pieces = { group, N, w, h };
    return c;
  }
  // the pieces again, sorted into twelve handfuls, so they can be laid one after another
  function handfuls(c) {
    const { group, N, w, h } = c.pieces, src = c.getContext('2d').getImageData(0, 0, w, h), a = new Uint32Array(src.data.buffer);
    const box = Array.from({ length: N }, () => [w, h, 0, 0]);
    for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p++) { const b = box[group[p]]; if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y; }
    const scale = parseFloat(c.style.width) / w;
    return box.map((b, n) => { const bw = b[2] - b[0] + 1, bh = b[3] - b[1] + 1; if (bw < 1) return null; const k = document.createElement('canvas'); k.width = bw; k.height = bh; const g = k.getContext('2d'), im = g.createImageData(bw, bh), o = new Uint32Array(im.data.buffer);
      for (let y = 0; y < bh; y++) { const s = (y + b[1]) * w + b[0]; for (let x = 0; x < bw; x++) if (group[s + x] === n) o[y * bw + x] = a[s + x]; }
      g.putImageData(im, 0, 0); k.style.cssText = `position:absolute;left:${b[0] * scale}px;top:${b[1] * scale}px;width:${bw * scale}px;height:${bh * scale}px`; return k; }).filter(Boolean);
  }
  const ink = F => g => { for (const l of F.set) { g.font = `${F.f.weight} ${STRETCH[F.s]} ${l.size}px "${F.f.font}"`; g.textBaseline = 'alphabetic'; g.fillText(l.text, l.x, l.y); } };

  /* ---------------------------------------------------------------- relief: one light, from the upper left, over anything drawn */
  const relief = (id, blur, depth, gloss = .5, shade = [.3, .22, .2]) => `<filter id="${id}" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${blur}" result="b"/><feDiffuseLighting in="b" surfaceScale="${depth}" diffuseConstant="1.18" lighting-color="#fff" result="d"><feDistantLight azimuth="235" elevation="58"/></feDiffuseLighting><feComponentTransfer in="d" result="d">${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${shade[i]} ${((1 + shade[i]) / 2 + .02).toFixed(2)} 1"/>`).join('')}</feComponentTransfer><feSpecularLighting in="b" surfaceScale="${depth}" specularConstant="${gloss}" specularExponent="55" lighting-color="#fff" result="s"><feDistantLight azimuth="235" elevation="52"/></feSpecularLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1" result="l"/><feComposite in="l" in2="s" operator="arithmetic" k2="1" k3="1" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>`;

  /* ---------------------------------------------------------------- the seven. Each draws its material and says where name and rail go */
  const MAKE = {
    coffee({ W, H, u, mat, small }) {
      const plate = div('plate', mat), m = 22 * u, rows = small ? 2 : 3, cols = Math.round((W - 2 * m) / (small ? 13 : 17 * u)), p = (W - 2 * m) / cols, r = dice(19), id = 'i', R = p * .385;
      const at = f => { let s = ''; for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) s += f((m + (c + .5) * p).toFixed(1), (m + (q + .5) * p).toFixed(1), c, q); return s; };
      // the frame the glass sits in: iron webs, a lip round every light, a nib where four of them meet
      const nib = Array.from({ length: cols - 1 }, (_, c) => `<circle cx="${(m + (c + 1) * p).toFixed(1)}" cy="${(m + p).toFixed(1)}" r="${(p * .1).toFixed(1)}"/>`).join('');
      // the rim of a street cover: one course of square teeth all the way round
      const e = 13.500 * u, tx = Math.round((W - e) / (13 * u)), tyy = Math.round((H - e) / (13 * u)), dx = (W - e) / tx, dy = (H - e) / tyy, k = 7 * u; let teeth = '';
      const tooth = (x, y) => { teeth += `<rect x="${(x - k / 2).toFixed(1)}" y="${(y - k / 2).toFixed(1)}" width="${k.toFixed(1)}" height="${k.toFixed(1)}" rx="${1.200 * u}"/>`; };
      for (let i = 0; i <= tx; i++) { tooth(e / 2 + i * dx, e / 2 + 1 * u); tooth(e / 2 + i * dx, H - e / 2 - 1 * u); } for (let j = 1; j < tyy; j++) { tooth(e / 2 + 1 * u, e / 2 + j * dy); tooth(W - e / 2 - 1 * u, e / 2 + j * dy); }
      plate.append(art(W, H, `<defs>${cloud('ru', `${.011 / u} ${.016 / u}`, 4, '0 0 0 0 .62 0 0 0 0 .32 0 0 0 0 .18 0 0 0 1.5 -.68', 12)}${cloud('gn', .9, 2, '0 0 0 0 .05 0 0 0 0 .02 0 0 0 0 0 0 0 0 1.1 -.5', 3)}<clipPath id="pl"><rect width="${W}" height="${H}" rx="${8 * u}"/></clipPath>${relief(id + 'e', 1.100 * u, 3 * u, .5)}<radialGradient id="${id}o" cx=".4" cy=".35"><stop offset="0" stop-color="#a99ab0"/><stop offset=".5" stop-color="#6b5a72"/><stop offset="1" stop-color="#3a2b3f"/></radialGradient></defs>
        <g clip-path="url(#pl)"><rect width="${W}" height="${H}" filter="url(#ru)"/><rect width="${W}" height="${H}" filter="url(#gn)"/></g><rect x="${m - 3 * u}" y="${m - 3 * u}" width="${W - 2 * m + 6 * u}" height="${rows * p + 6 * u}" rx="${4 * u}" fill="#24130c"/><g filter="url(#${id}e)" fill="#6b4a38"><path fill-rule="evenodd" d="M${m} ${m}h${W - 2 * m}v${rows * p}h${2 * m - W}z${at((x, y) => `M${x - R * 1.120} ${y}a${R * 1.120} ${R * 1.120} 0 1 0 ${R * 2.240} 0a${R * 1.120} ${R * 1.120} 0 1 0 ${-R * 2.240} 0z`)}"/></g><g filter="url(#${id}e)" fill="#8a6350">${nib}</g>${at((x, y) => `<circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="url(#${id}o)"/>`)}
        <g filter="url(#${id}e)" fill="#7d6355">${teeth}</g>`));
      // the lamp under the pavement reaches the glass in ten steps. Some of the old glass has gone violet, a few lights stay dark
      const kind = {}; for (let c = 0; c < cols; c++) for (let q = 0; q < rows; q++) { const v = r(); kind[c + ':' + q] = v < .035 ? 0 : v < .15 ? 2 : 1; }
      const lit = []; for (let g = 0; g < 10; g++) {
        const box = div('lit', plate), a = Math.round(cols * g / 10), b = Math.round(cols * (g + 1) / 10); box.style.cssText = 'position:absolute;inset:0'; lit.push(box);
        const lx = m + a * p, ly = m;
        box.append(art((b - a) * p, rows * p, `<defs><radialGradient id="${id}y${g}" cx=".46" cy=".42"><stop offset="0" stop-color="#fffdf2"/><stop offset=".55" stop-color="#ffeebd"/><stop offset=".9" stop-color="#ffcc73"/><stop offset="1" stop-color="#d08a3a"/></radialGradient><radialGradient id="${id}v${g}" cx=".46" cy=".42"><stop offset="0" stop-color="#fffaff"/><stop offset=".6" stop-color="#ecd3f0"/><stop offset="1" stop-color="#a47fb0"/></radialGradient></defs>${at((x, y, c, q) => c < a || c >= b || !kind[c + ':' + q] ? '' : `<circle cx="${x}" cy="${y}" r="${R.toFixed(1)}" fill="url(#${id}${kind[c + ':' + q] === 1 ? 'y' : 'v'}${g})"/><path d="M${(x - R * .52).toFixed(1)} ${(y - R * .3).toFixed(1)}a${(R * .62).toFixed(1)} ${(R * .62).toFixed(1)} 0 0 1 ${(R * .62).toFixed(1)} ${(-R * .34).toFixed(1)}" stroke="#fff" stroke-width="${(R * .16).toFixed(1)}" stroke-linecap="round" fill="none"/>`)}`, lx, ly));
      }
      plate.lit = lit;
      const rh = small ? 44 : 40 * u, y0 = m + rows * p + 13 * u, y1 = H - m - rh + 3 * u;
      return { box: { x: m + 8 * u, y: y0, w: W - 2 * m - 16 * u, h: y1 - y0 - 7 * u }, rail: { x: m + 8 * u, y: y1, h: rh }, max: 122 * u + 10 };
    },
    tea({ W, H, u, mat, small }) {
      const tb = small ? 3.9 : 6.4 * u, rows = 6, b = rows * tb; div('bed', mat);
      const rh = small ? 44 : 42 * u, g = 9 * u;
      return { box: { x: b + 12 * u, y: b + 11 * u, w: W - 2 * b - 24 * u, h: H - 2 * b - rh - g - 27 * u }, rail: { x: b + g, y: H - b - g - rh, h: rh, wide: W - 2 * b - 2 * g }, tb, rows, max: 118 * u + 8 };
    },
    sweet({ W, H, u, mat, small }) {
      const id = 'r', top = 20 * u, c0 = top, f0 = c0 + 45 * u, b0 = H - (small ? 58 : 60 * u), cx = W / 2, IVORY = '#fdeedd', PINK = '#ffb4d5', ROSE = '#f58fbe';
      const defs = `<defs>${relief(id + 'a', 1.500 * u, 3.400 * u, .6, [.72, .3, .44])}${relief(id + 'b', 2.600 * u, 5 * u, .7, [.72, .34, .46])}<linearGradient id="${id}g" x2="0" y2="1"><stop offset="0" stop-color="#ffc2dd"/><stop offset="1" stop-color="#ffa9cf"/></linearGradient></defs>`;
      const F = (k, s) => `<g filter="url(#${id}${k})">${s}</g>`, rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
      const eggs = Math.round((W - 20 * u) / (26 * u) / 2) * 2 + 1, ep = (W - 16 * u) / eggs, dn = Math.round((W - 16 * u) / (17 * u)), dp = (W - 16 * u) / dn;
      // first course: the cornice, with a shell breaking its top edge
      const shell = rep(9, i => { const a = -90 + (i - 4) * 21; return `<path transform="translate(${cx} ${c0 + 16 * u}) rotate(${a + 90}) scale(${u})" d="M0 0C-7-12-8-28 0-38 8-28 7-12 0 0z" fill="${i % 2 ? ROSE : IVORY}"/>`; }) + `<circle cx="${cx}" cy="${c0 + 12 * u}" r="${8 * u}" fill="${IVORY}"/>`;
      const volute = s => `<path transform="translate(${cx + s * 40 * u} ${c0 + 2 * u}) scale(${s * u} ${u})" d="M-8 2C2-14 24-16 44-4c10 6 34 6 52 6v5C70 9 50 8 38 3 26-2 14-2 10 4c-3 5 4 10 8 6 3-3-1-6-4-4" fill="${IVORY}"/>`;
      const cornice = F('b', `<path d="M0 ${c0 + 7 * u}H${W}V${c0 + 17 * u}Q${W - 4 * u} ${c0 + 22 * u} ${W - 8 * u} ${c0 + 38 * u}H${8 * u}Q${4 * u} ${c0 + 22 * u} 0 ${c0 + 17 * u}z" fill="${IVORY}"/>`) +
        F('a', rep(eggs, i => `<ellipse cx="${8 * u + (i + .5) * ep}" cy="${c0 + 27 * u}" rx="${ep * .29}" ry="${8 * u}" fill="${ROSE}"/>`) + rep(eggs - 1, i => `<path transform="translate(${8 * u + (i + 1) * ep} ${c0 + 20 * u}) scale(${u})" d="M-1.800 0h3.600L0 15z" fill="#fff"/>`)) +
        F('b', volute(-1) + volute(1)) + F('b', shell) + F('a', rep(dn, i => `<rect x="${8 * u + (i + .22) * dp}" y="${c0 + 37 * u}" width="${dp * .56}" height="${8 * u}" fill="${IVORY}"/>`));
      // second course: the panel, its moulding notched for four rosettes
      const x = 14 * u, y = f0 + 9 * u, w = W - 2 * x, h = b0 - y - 6 * u, n = 17 * u;
      const notch = (i, r) => `M${x + i + r} ${y + i}H${x + w - i - r}A${r} ${r} 0 0 0 ${x + w - i} ${y + i + r}V${y + h - i - r}A${r} ${r} 0 0 0 ${x + w - i - r} ${y + h - i}H${x + i + r}A${r} ${r} 0 0 0 ${x + i} ${y + h - i - r}V${y + i + r}A${r} ${r} 0 0 0 ${x + i + r} ${y + i}z`;
      const rose = (a, b) => `<g transform="translate(${a} ${b}) scale(${u})">${rep(6, i => `<ellipse transform="rotate(${i * 60})" cy="-5.600" rx="3.600" ry="4.800" fill="${IVORY}"/>`)}<circle r="3.400" fill="${ROSE}"/></g>`;
      const panel = `<rect x="${6 * u}" y="${f0}" width="${W - 12 * u}" height="${b0 - f0}" fill="${ROSE}"/><path d="${notch(0, n)}" fill="url(#${id}g)"/>` + F('b', `<path d="${notch(0, n)}" fill="none" stroke="${IVORY}" stroke-width="${6.5 * u}"/>`) + F('a', [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(p => rose(p[0] + (p[0] === x ? 2 * u : -2 * u), p[1] + (p[1] === y ? 2 * u : -2 * u))).join(''));
      // last course: a beaded plinth that ends in scallops
      const sc = Math.round(W / (27 * u)), sp = W / sc, bn = Math.round((W - 16 * u) / (11 * u)), bp = (W - 16 * u) / bn, yb = H - 13 * u;
      const joint = (y0, y1, k) => `<path d="${Array.from({ length: k - 1 }, (_, i) => `M${(W * (i + 1) / k).toFixed(1)} ${y0.toFixed(1)}V${y1.toFixed(1)}`).join('')}" stroke="#c2497f" stroke-width="${Math.max(.8, 1.200 * u)}" opacity=".55"/>`, nb = small ? 3 : 5;
      const base = F('b', `<path d="M0 ${b0}H${W}V${yb}${rep(sc, () => `a${sp / 2} ${11 * u} 0 0 1 ${-sp} 0`)}z" fill="#ffd3e5"/><rect y="${b0}" width="${W}" height="${11 * u}" rx="${2 * u}" fill="${IVORY}"/>`) + F('a', rep(bn, i => `<circle cx="${8 * u + (i + .5) * bp}" cy="${b0 + 5.5 * u}" r="${3.700 * u}" fill="${ROSE}"/>`));
      for (const [k, s] of [['panel', panel], ['base', base], ['cornice', cornice + joint(c0 + 7 * u, c0 + 37 * u, nb)]]) div('course ' + k, mat, art(W, H + 6, defs + s));
      return { box: { x: x + 22 * u, y: y + 12 * u, w: w - 44 * u, h: h - 22 * u }, rail: { x: 16 * u, y: b0 + 11 * u, h: yb - b0 - 10 * u }, max: 104 * u + 6 };
    },
    old({ W, H, u, mat, small, el }) {
      const r = dice(23), bh = (small ? 9.5 : 13.2 * u), n = Math.round(H / bh), ph = H / n, bw = ph * 3.15, TONE = ['#a53a29', '#9c3324', '#b04332', '#8f2d20', '#a83c2b', '#96301f', '#b34732', '#7f271b']; let s = '', lines = '';
      for (let j = 0; j < n; j++) for (let x = (j % 2 ? -bw / 2 : 0) - r() * 2; x < W; x += bw) { s += `<rect x="${x.toFixed(1)}" y="${(j * ph).toFixed(1)}" width="${(bw - 1.400 * u).toFixed(1)}" height="${(ph - 1.500 * u).toFixed(1)}" rx="1" fill="${TONE[r() * TONE.length | 0]}"/>`; lines += `M${(x + bw - .8 * u).toFixed(1)} ${(j * ph).toFixed(1)}v${ph.toFixed(1)}`; if (x < 0 || j === 0) lines += `M0 ${(j * ph + ph - .8 * u).toFixed(1)}h${W}`; }
      const p = 12 * u, rh = small ? 46 : 46 * u;
      // an old painted panel under the lettering, worn through to the brick
      const wall = div('wall', mat, art(W, H, `<defs>${cloud('so', `${.012 / u} ${.02 / u}`, 3, '0 0 0 0 .13 0 0 0 0 .03 0 0 0 0 .02 0 0 0 1.5 -.62', 8)}</defs><rect width="${W}" height="${H}" fill="#c98a6c"/>${s}<rect x="${p}" y="${p}" width="${W - 2 * p}" height="${H - 2 * p}" fill="#571710" opacity=".5"/><rect x="${p}" y="${p}" width="${W - 2 * p}" height="${H - 2 * p}" fill="none" stroke="#fff0d2" stroke-width="${3 * u}" opacity=".85"/><path d="M${p} ${H - p - rh}h${W - 2 * p}" stroke="#fff0d2" stroke-width="${2 * u}" opacity=".85"/><rect width="${W}" height="${H}" filter="url(#so)"/>`));
      // over the lettering: the joints of the brickwork, then the shadow of the fire escape next door
      const over = div('over', el, art(W, H, `<path d="${lines}" stroke="#6d2015" stroke-width="${1.300 * u}" opacity=".34" fill="none"/>`)), k = H / 254, X = W - 300 * k;
      const slats = (y, n) => Array.from({ length: n }, (_, i) => `M${10 + i * 15} ${y - 46}v46`).join('');
      const escape = `<g transform="translate(${X} 0) scale(${k}) skewY(-13)"><path d="M0 116h330M0 124h330M0 70h330M0 92h330${slats(116, 22)}M0 300h330M0 308h330M0 254h330${slats(300, 22)}" stroke-width="4"/><path d="M70 124l150 178M100 124l150 178${Array.from({ length: 11 }, (_, i) => `M${80 + i * 13.200} ${137 + i * 15.700}h28`).join('')}M70 78l150 178" stroke-width="5"/></g>`;
      div('shade', over, art(W, H, `<filter id="s" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${1.300 * u}"/></filter><g filter="url(#s)" fill="none" stroke="#1d0503" opacity=".36">${escape}</g>`)).style.cssText = 'position:absolute;inset:0';
      return { box: { x: p + 16 * u, y: p + 14 * u, w: W - 2 * p - 36 * u, h: H - 2 * p - rh - 28 * u }, rail: { x: p + 16 * u, y: H - p - rh, h: rh } };
    },
    world({ W, H, u, mat, small, el }) {
      const p = 15 * u, rh = small ? 44 : 42 * u, g = 13 * u; div('case', mat);
      const wh = H - 2 * p - rh - g, w = W - 2 * p, bolt = (x, y) => `<circle cx="${x}" cy="${y}" r="${2.600 * u}" fill="#7b868d"/><circle cx="${x - .6}" cy="${y - .8}" r="${1.300 * u}" fill="#eef2f4"/>`;
      mat.append(art(W, H, [[p * .5, p * .5], [W - p * .5, p * .5], [p * .5, H - p * .5], [W - p * .5, H - p * .5]].map(q => bolt(...q)).join('')));
      return { win: { x: p, y: p, w, h: wh }, box: { x: 16 * u, y: wh * .185, w: w - 32 * u, h: wh * .63 }, rail: { x: p, y: H - p - rh, h: rh, wide: w }, max: 132 * u + 8 };
    },
    todo({ W, H, u, mat, small }) {
      const rh = small ? 44 : 44 * u, py = 8 * u, ph = H - rh - 32 * u - py, plank = py + ph + 9 * u, kh = rh + 10 * u, a = W * .12, st = 34 * u, id = 't';
      const post = x => `<g transform="translate(${x} 0)"><rect x="${-9 * u}" width="${18 * u}" height="${H + 6 * u}" fill="url(#${id}p)"/>${Array.from({ length: Math.floor((H / u - 6) / 18) }, (_, i) => `<circle cy="${(8 + i * 18) * u}" r="${2.900 * u}" fill="#3b4348"/>`).join('')}</g>`;
      const bolt = (x, y) => `<g transform="translate(${x} ${y}) scale(${u})"><circle cy="1.500" r="7" fill="#8a6a00" opacity=".5"/><circle r="6.500" fill="#cfd6d9"/><path d="M-3.700-2.100 0-4.300l3.700 2.200v4.200L0 4.300l-3.700-2.200z" fill="#8a959b"/></g>`;
      let stripes = ''; for (let x = -kh; x < W + kh; x += st * 2) stripes += `<path d="M${x} ${plank + kh}l${kh} ${-kh}h${st}l${-kh} ${kh}z"/>`;
      const defs = `<defs><linearGradient id="${id}p"><stop offset="0" stop-color="#78838a"/><stop offset=".3" stop-color="#e3e8ea"/><stop offset=".5" stop-color="#9ba6ac"/><stop offset=".72" stop-color="#d4dbde"/><stop offset="1" stop-color="#6d777d"/></linearGradient><linearGradient id="${id}y" x2=".2" y2="1"><stop offset="0" stop-color="#ffd843"/><stop offset=".5" stop-color="#ffc81f"/><stop offset="1" stop-color="#ffbc08"/></linearGradient><clipPath id="${id}c"><rect y="${plank}" width="${W}" height="${kh}" rx="${3 * u}"/></clipPath></defs>`;
      div('posts', mat, art(W, H, defs + post(a) + post(W - a)));
      div('plank', mat, art(W, H, defs + `<rect y="${plank + 3 * u}" width="${W}" height="${kh}" rx="${3 * u}" fill="#7a2a10"/><rect y="${plank}" width="${W}" height="${kh}" rx="${3 * u}" fill="#fff"/><g clip-path="url(#${id}c)" fill="#f4581c">${stripes}</g>`));
      div('plate', mat, art(W, H, defs + `<rect y="${py + 4 * u}" width="${W}" height="${ph}" rx="${13 * u}" fill="#9b7200"/><rect y="${py}" width="${W}" height="${ph}" rx="${13 * u}" fill="url(#${id}y)"/><rect x="${8 * u}" y="${py + 8 * u}" width="${W - 16 * u}" height="${ph - 16 * u}" rx="${8 * u}" fill="none" stroke="#15181a" stroke-width="${5 * u}"/>${bolt(a, py + 8 * u)}${bolt(W - a, py + 8 * u)}${bolt(a, py + ph - 8 * u)}${bolt(W - a, py + ph - 8 * u)}`));
      return { plate: { x: 0, y: py, w: W, h: ph, r: 13 * u }, box: { x: 26 * u, y: py + 22 * u, w: W - 52 * u, h: ph - 42 * u }, rail: { x: 14 * u, y: plank + 5 * u, h: rh, hug: 1 }, max: 122 * u + 6 };
    },
    cause({ W, H, u, mat, small }) {
      const id = 'c', n = 20 * u, o = 2, rep = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join('');
      const shape = i => { const a = o + i, b = n + i * .3, r = W - a, d = H - a; return `M${a + b} ${a}H${r - b}V${a + b * .5}H${r - b * .5}V${a + b}H${r}V${d - b}H${r - b * .5}V${d - b * .5}H${r - b}V${d}H${a + b}V${d - b * .5}H${a + b * .5}V${d - b}H${a}V${a + b}H${a + b * .5}V${a + b * .5}H${a + b}z`; };
      const star = (x, y, r) => `<path d="M${rep(10, i => { const q = i % 2 ? r * .42 : r, t = i * Math.PI / 5 - Math.PI / 2; return `${i ? 'L' : ''}${(x + q * Math.cos(t)).toFixed(1)} ${(y + q * Math.sin(t)).toFixed(1)}`; })}z"/>`;
      const rh = small ? 44 : 44 * u, y = H - 24 * u - rh, k = Math.round((W - 90 * u) / (15 * u)), kp = (W - 90 * u) / k;
      div('bed', mat).style.cssText = `inset:${px(14 * u)};background:#0f554e`;
      mat.append(art(W, H, `<defs><filter id="pt" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${.045 / u} ${.009 / u}" numOctaves="4" seed="3"/><feColorMatrix values="0 0 0 0 .42 0 0 0 0 .86 0 0 0 0 .78 0 0 0 1.9 -.86"/></filter>${relief(id + 'a', 2 * u, 5 * u, .35, [.1, .36, .36])}${relief(id + 'b', 1.200 * u, 3 * u, .6, [.5, .34, .1])}<linearGradient id="${id}f" x2=".3" y2="1"><stop offset="0" stop-color="#17665c"/><stop offset=".5" stop-color="#0f554e"/><stop offset="1" stop-color="#0b423e"/></linearGradient><clipPath id="${id}c"><path d="${shape(12 * u)}"/></clipPath></defs>
        <path d="${shape(0)}" fill="#0a332f" transform="translate(0 ${4 * u})"/><g filter="url(#${id}a)"><path d="${shape(0)}" fill="#6fd8ca"/></g><path d="${shape(12 * u)}" fill="url(#${id}f)"/>
        <rect width="${W}" height="${H}" clip-path="url(#${id}c)" filter="url(#pt)" opacity=".24"/>
        <path d="${shape(12 * u)}" fill="none" stroke="#062a27" stroke-width="${2 * u}"/>
        <g filter="url(#${id}b)" fill="#f0c76e">${[[24, 24], [W / u - 24, 24], [24, H / u - 24], [W / u - 24, H / u - 24]].map(q => star(q[0] * u + (q[0] < 30 ? 13 : -13) * u, q[1] * u + (q[1] < 30 ? 13 : -13) * u, 9 * u)).join('')}</g>`));
      const shine = div('shine', mat); shine.innerHTML = '<i></i>'; shine.style.cssText = `inset:${px(13 * u)}`;
      return { box: { x: 48 * u, y: 32 * u, w: W - 96 * u, h: y - 37 * u }, rail: { x: 62 * u, y, h: rh }, max: 108 * u + 6 };
    }
  };

  /* ---------------------------------------------------------------- one function sets them all */
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.500l3.200 7 7.600.9-5.600 5.200 1.500 7.500L12 18.300l-6.700 3.800 1.500-7.500L1.200 9.400l7.600-.9z"/></svg>';
  const blade = s => { const m = String(s).match(/^(.*?)(?:\s+(St|Av|Pl|Ln|Sq|Blvd|Dr|Rd|Pkwy)(\s+[NSEW])?)?$/i); return `<div class="blade">${esc(up(m[1]))}${m[2] ? ` <i>${esc(up(m[2]))}</i>` : ''}${m[3] ? '&nbsp;' + esc(m[3].trim()) : ''}</div>`; };
  function sign(el, o) {
    const W = el.clientWidth, H = Math.round(150 + .16 * W), u = clamp(.6, W / 653, 1.16), small = W < 480, hang = Math.round(15 * u), f = FACE[o.type];
    el.getAnimations({ subtree: true }).forEach(a => a.cancel());
    for (const c of [...el.classList]) if (c.startsWith('sgn')) el.classList.remove(c); el.classList.add('sgn', `sgn-${o.type}`); el.innerHTML = ''; el.style.height = H + hang + 'px'; el.style.setProperty('--u', u); el.style.setProperty('--t', clamp(.79, u, 1.1)); el.sign = o;
    waiting = []; const mat = div('mat', el); mat.setAttribute('aria-hidden', 'true'); mat.style.height = H + 'px'; mat.style.bottom = 'auto';
    const nm = document.createElement(o.tag || 'h1'); nm.className = 'nm';
    const G = MAKE[o.type]({ W, H, u, mat, small, el }), B = clamp(.76, .28 + u * .72, 1.08); if (o.corner) G.box.h = Math.min(G.box.h, H + hang - 78 * B - 3 - G.box.y); const F = fit(o.type, o.name, G.box, G.max); letter(nm, o.name, F);
    if (o.type === 'world') { // the name is one stop on a long roll
      const v = G.win, step = v.h * .74, win = div('win', el); win.style.cssText = `left:${px(v.x)};top:${px(v.y)};width:${px(v.w)};height:${px(v.h)}`;
      const roll = div('roll', win), KIND = ['Korean', 'Nordic', 'Turkish', 'Latin American', 'Ethiopian', 'Yemeni', 'Chinese'], BAND = ['#0a1c5c', '#1b49cf', '#0d2f9e'], q = o.name.length % 7;
      nm.style.cssText = `left:0;top:0;width:${px(v.w)};height:${px(v.h)}`;
      for (let i = -5; i <= 1; i++) { const s = document.createElement('div'); s.className = 'entry'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `top:${px(v.h * .13 + i * step)};height:${px(step)};background:${i ? BAND[(i + 6) % 2 ? 0 : 2] : BAND[1]};font-size:${px(step * 1.16)};font-stretch:75%`; if (i) s.textContent = KIND[(q + i + 7) % 7]; roll.append(s); }
      roll.append(nm); el.roll = { step };
    } else el.insertBefore(nm, o.type === 'old' ? el.querySelector('.over') : null);
    let hold = 0;
    if (o.corner) { const b = div('blades', el, o.corner.map(blade).join('')); b.style.setProperty('--b', B); b.setAttribute('role', 'img'); b.setAttribute('aria-label', `Corner of ${o.corner.join(' and ')}`); hold = b.offsetWidth + 34 * u; }
    const rail = document.createElement('p'); rail.className = 'rail'; rail.style.cssText = `left:${px(G.rail.x)};top:${px(G.rail.y)};height:${px(G.rail.h)};${G.rail.wide ? `width:${px(G.rail.wide)};padding-right:${px(hold)}` : `max-width:${px(W - G.rail.x - hold)}`}`;
    rail.innerHTML = `<span>${esc(o.line || '')}</span>${o.score ? ` <b aria-label="Score ${o.score} of 5">${STAR}${Number(o.score).toFixed(1)}</b>` : ''}`; nm.closest('.win') ? el.querySelector('.win').after(rail) : nm.after(rail);
    const sp = rail.firstChild, tight = () => { const q = document.createRange(); q.selectNodeContents(sp); return q.getBoundingClientRect(); };
    for (let z = parseFloat(getComputedStyle(rail).fontSize); z > 13 && (sp.scrollHeight > G.rail.h - 1 || rail.scrollWidth > rail.clientWidth + 1); z -= .5) rail.style.fontSize = z + 'px';
    sp.style.width = Math.ceil(tight().width + 1) + 'px'; if (o.type === 'old') el.append(rail);
    if (o.type === 'tea') { const stem = Math.min(...F.set.map(l => l.size)) * (F.s < 80 ? .16 : .205), t = clamp(2.7, stem / (small ? 3 : 3.6), 5.4); const over = div('laid', el); over.setAttribute('aria-hidden', 'true'); over.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none'; el.insertBefore(over, rail); waiting.push(patiently(W, H, ink(F), { t, tb: G.tb, rows: G.rows }).then(c => over.append(c))); }
    if (o.type === 'todo') { const f = div('flash', el, '<i></i>'), p = G.plate; f.style.cssText = `left:0;top:${px(p.y)};width:${px(p.w)};height:${px(p.h)};border-radius:${px(p.r)};pointer-events:none`; el.insertBefore(f, nm); }
    // the lettering stands at once; the arrival starts when the material is ready
    const run = el.run = {}; el.classList.toggle('sgn-wait', !o.still); el.set = Promise.all(waiting).then(() => { if (el.run !== run) return; el.classList.remove('sgn-wait'); if (!o.still) play(el); });
    return el;
  }

  // draws all seven materials ahead of time for one width, one per quiet moment, so the first sign opened is as quick as the tenth
  function warm(W) {
    const box = document.createElement('div'); box.style.cssText = `position:absolute;left:0;top:0;width:${W}px;visibility:hidden;pointer-events:none;contain:strict`; document.body.append(box);
    const rest = window.requestIdleCallback || (f => setTimeout(f, 60)), left = Object.keys(FACE); (function next() { const type = left.shift(); if (!type) return box.remove(); rest(() => { sign(box, { type, name: 'New York', still: true, tag: 'p' }).set.then(next); }); })();
  }

  /* ---------------------------------------------------------------- arrivals: each sign comes the way the real one goes up. All under 1.3 s, the name readable throughout */
  const go = (n, frames, ms, delay = 0, easing = E.settle) => n && n.animate(frames, { duration: ms, delay, easing, fill: 'backwards' });
  const ARRIVE = {
    // lowered into its frame, a heavy knock, then the lamp below comes on from left to right
    coffee(el) {
      for (const n of el.querySelectorAll('.mat,.nm,.rail')) go(n, [{ transform: 'translateY(-26px)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'translateY(-4px)', offset: .68, easing: 'ease-in' }, { transform: 'none', offset: .84 }, { transform: 'none' }], 440, 0, 'linear');
      el.querySelector('.plate').lit.forEach((n, i) => go(n, [{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: .35, offset: .5 }, { opacity: 1 }], 380, 330 + i * 55, 'linear'));
    },
    // the lettering is drawn on the bed; the pieces are pressed in, a handful at a time
    tea(el) {
      const box = el.querySelector('.laid'), flat = box.querySelector('canvas:not(.h)'); if (!flat) return; box.querySelectorAll('.h').forEach(n => n.remove());
      const set = handfuls(flat); flat.style.opacity = 0; let last;
      set.forEach((n, i) => { n.classList.add('h'); box.append(n); last = go(n, [{ opacity: 0, transform: 'translate(-7px,-16px) scale(1.04)' }, { opacity: 1, transform: 'none' }], 340, 90 + i * 62); });
      const done = () => { flat.style.opacity = ''; set.forEach(n => n.remove()); }; last.finished.then(done, done);
    },
    // three courses are set: panel, plinth, and the cornice last, from above
    sweet(el) {
      for (const n of [el.querySelector('.panel'), el.querySelector('.nm')]) go(n, [{ transform: 'scale(.97)' }, { transform: 'none' }], 420);
      for (const n of [el.querySelector('.base'), el.querySelector('.rail')]) go(n, [{ transform: 'translateY(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 460, 90);
      go(el.querySelector('.cornice'), [{ transform: 'translateY(-46px)', opacity: 0, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translateY(0)', opacity: 1, offset: .55, easing: 'ease-out' }, { transform: 'translateY(-5px)', offset: .72, easing: 'ease-in' }, { transform: 'none' }], 620, 200, 'linear');
    },
    // the wall was always there: the paint comes up out of it line by line, and the sun moves the fire escape's shadow into place
    old(el) {
      el.querySelectorAll('.nm .l').forEach((n, i) => go(n, [{ opacity: .7 }, { opacity: 1 }], 420, 60 + i * 120, E.glide)); go(el.querySelector('.rail'), [{ opacity: .75 }, { opacity: 1 }], 420, 300, E.glide);
      go(el.querySelector('.shade'), [{ transform: 'translate(120px,-70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 1250, 0, 'cubic-bezier(.2,.7,.2,1)');
    },
    // the roll runs past three other parts of the world, slows, goes a little too far and settles
    world(el) { const s = el.roll.step; go(el.querySelector('.roll'), [{ transform: `translateY(${3 * s}px)`, easing: 'cubic-bezier(.12,.6,.3,1)' }, { transform: `translateY(${-.09 * s}px)`, offset: .7, easing: 'cubic-bezier(.4,0,.3,1)' }, { transform: 'none' }], 680, 0, 'linear'); },
    // the plank drops across the street, the plate hangs from its left bolt, swings level and rattles; then a car's headlights cross it
    todo(el) {
      go(el.querySelector('.plank'), [{ transform: 'translateY(-60px) rotate(-2deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 360, 60, E.spring);
      const W = el.clientWidth; for (const n of [el.querySelector('.plate'), el.querySelector('.nm')]) { n.style.transformOrigin = `${W * .12}px 16px`; go(n, [{ transform: 'rotate(5deg)', easing: 'ease-in-out' }, { transform: 'rotate(-1.300deg)', offset: .42, easing: 'ease-in-out' }, { transform: 'rotate(.6deg)', offset: .68, easing: 'ease-in-out' }, { transform: 'rotate(-.2deg)', offset: .86, easing: 'ease-in-out' }, { transform: 'none' }], 700, 0, 'linear'); }
      go(el.querySelector('.rail'), [{ transform: 'translateY(-12px) scale(.94)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320, 260, E.spring);
      go(el.querySelector('.flash i'), [{ transform: 'translateX(-60%)', opacity: 0 }, { opacity: .9, offset: .3 }, { opacity: .9, offset: .7 }, { transform: 'translateX(230%)', opacity: 0 }], 620, 620, E.glide);
    },
    // screwed to the wall, then a sleeve runs over the letters and they shine
    cause(el) {
      for (const n of [el.querySelector('.mat'), el.querySelector('.nm'), el.querySelector('.rail')]) go(n, [{ transform: 'scale(1.045)', opacity: .55 }, { transform: 'none', opacity: 1 }], 380, 0, 'cubic-bezier(.3,0,.1,1)');
      go(el.querySelector('.shine i'), [{ transform: 'translateX(-120%) skewX(-18deg)', opacity: 1 }, { transform: 'translateX(120%) skewX(-18deg)', opacity: 1, offset: .5 }, { transform: 'translateX(360%) skewX(-18deg)', opacity: 1 }], 900, 300, E.glide);
    }
  };
  function play(el) {
    if (calm.matches || !el.sign) return;
    el.getAnimations({ subtree: true }).forEach(a => a.cancel());
    ARRIVE[el.sign.type](el);
    // the corner always comes the same way: the blades swing round the pole and stop
    el.querySelectorAll('.blade').forEach((n, i) => go(n, [{ transform: `rotateY(${i ? -78 : 78}deg)` }, { transform: 'rotateY(-14deg)', offset: .55 }, { transform: 'rotateY(5deg)', offset: .8 }, { transform: 'none' }], 620, 120 + i * 80, 'ease-out'));
  }

  /* ---------------------------------------------------------------- the type buttons */
  const TOKEN = {
    coffee: id => { const lamp = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<circle cx="${(30 + 22.300 * Math.cos(a)).toFixed(1)}" cy="${(30 + 22.300 * Math.sin(a)).toFixed(1)}" r="3.100" fill="${i % 7 === 2 ? '#e3c9ea' : '#ffe2a0'}" stroke="#1c1410" stroke-width="1"/>`; }).join(''); return `<circle cx="30" cy="31.500" r="28.500" fill="#1d110b"/><circle cx="30" cy="30" r="28.500" fill="#4b3c35"/><circle cx="30" cy="30" r="27.700" fill="none" stroke="#a08a7d" stroke-width="1.200"/>${lamp}<circle cx="30" cy="30" r="16.500" fill="#6b4632" stroke="#211713" stroke-width="1.500"/><text x="30" y="38.300" text-anchor="middle" style="font:900 23px Archivo;font-stretch:112%" fill="#1a0e09" dy="1.600">C</text><text x="30" y="38.300" text-anchor="middle" style="font:900 23px Archivo;font-stretch:112%" fill="#f6e9db">C</text>`; },
    sweet: id => `<defs>${relief(id, 1.400, 3, .5)}</defs><g filter="url(#${id})">${Array.from({ length: 10 }, (_, i) => `<circle cx="${(30 + 20.500 * Math.cos(i * Math.PI / 5)).toFixed(1)}" cy="${(30 + 20.500 * Math.sin(i * Math.PI / 5)).toFixed(1)}" r="8" fill="#fff1e4"/>`).join('')}</g><g filter="url(#${id})"><circle cx="30" cy="30" r="20.500" fill="#ff9fca"/></g><circle cx="30" cy="30" r="16.500" fill="none" stroke="#fff1e4" stroke-width="1.500"/><text x="29.500" y="39" text-anchor="middle" style="font:400 28px 'Berkshire Swash'" fill="#7d0f45">S</text>`,
    old: () => { let s = ''; const T = ['#a53a29', '#b04332', '#96301f', '#a83c2b', '#8f2d20']; for (let j = 0; j < 7; j++) for (let i = -1; i < 4; i++) s += `<rect x="${i * 19 + (j % 2 ? 9.500 : 0) + 2}" y="${2 + j * 8}" width="18" height="7" fill="${T[(i * 3 + j * 2 + 9) % 5]}"/>`; return `<clipPath id="tb"><path d="M2 2h56v24h0v8h0v24H2z"/></clipPath><g clip-path="url(#tb)"><rect width="60" height="60" fill="#d29a7e"/>${s}</g><g style="font:400 41px 'Alfa Slab One'" text-anchor="middle"><text x="32.500" y="47" fill="#2b0d0a">O</text><text x="31.200" y="45.700" fill="#2b0d0a">O</text><text x="29.500" y="44" fill="#fff0d2">O</text></g>`; },
    world: () => `<rect x="1" y="4" width="58" height="52" rx="8" fill="#8b969d"/><rect x="2" y="4" width="56" height="50" rx="7.500" fill="#dbe1e4"/><rect x="6" y="8" width="48" height="42" rx="4" fill="#20262d"/><svg x="7.500" y="9.500" width="45" height="39" viewBox="0 0 45 39" style="position:static;overflow:hidden;width:45px;height:39px"><rect width="45" height="39" fill="#0a1c5c"/><rect y="5" width="45" height="29" fill="#1b49cf"/><path d="M0 5h45M0 34h45" stroke="#fff" stroke-opacity=".6"/><g fill="#fff" text-anchor="middle" style="font:800 30px Archivo"><text x="22.500" y="30.200">W</text><text x="22.500" y="1.500" opacity=".85">N</text><text x="22.500" y="59" opacity=".85">K</text></g></svg>`,
    todo: () => `<rect x="25.500" y="0" width="9" height="60" fill="#aab4b9"/><rect x="28.500" y="0" width="2" height="60" fill="#e9eef0"/><g transform="translate(30 30)"><rect x="-20" y="-20" width="40" height="40" rx="5" transform="translate(0 1.500) rotate(45)" fill="#9b7200"/><rect x="-20" y="-20" width="40" height="40" rx="5" transform="rotate(45)" fill="#ffc81f"/><rect x="-17" y="-17" width="34" height="34" rx="3" transform="rotate(45)" fill="none" stroke="#15181a" stroke-width="2.600"/></g><text x="30.500" y="39.500" text-anchor="middle" style="font:900 28px Overpass" fill="#15181a">D</text>`,
    cause: id => `<defs>${relief(id, 1.300, 3.400, .4)}</defs><path d="M18 3.500h24l16 16v24l-16 16H18l-16-16v-24z" fill="#0a332f"/><g filter="url(#${id})"><path d="M18 2h24l16 16v24L42 58H18L2 42V18z" fill="#6fd8ca"/></g><path d="M20 7.500h20L52.500 20v20L40 52.500H20L7.500 40V20z" fill="#125f57"/><g text-anchor="middle" style="font:900 31px Cinzel"><text x="30" y="43" fill="#4c3617">G</text><text x="30" y="41.500" fill="#ffe7ad">G</text></g>`
  };
  function token(el, type) {
    el.classList.add('tok'); const d = el.clientWidth || 60;
    if (type !== 'tea') { el.innerHTML = `<svg viewBox="0 0 60 60" aria-hidden="true">${TOKEN[type]('k' + ++uid)}</svg>`; return el; }
    const w = d * 56 / 60, o = (d - w) / 2, c = mosaic(w, w, g => { const m = metrics(FACE.tea), s = w * .74; g.font = `900 semi-expanded ${s}px Archivo`; g.textAlign = 'center'; g.fillText('T', w / 2, w / 2 + s * m.cap / 2); }, { t: w / 15, tb: w / 15, rows: 2, R: 2 });
    c.style.cssText = `position:absolute;left:${o}px;top:${o}px;width:${w}px;height:${w}px;border-radius:2px;box-shadow:0 1.5px 0 #0a3122`; el.replaceChildren(c); return el;
  }
  function strip(el, { type, text }) {
    el.className = `strip strip-${type}`; el.innerHTML = `<span>${esc(text)}</span>`;
    if (type === 'tea') {
      const f = FACE.tea, s = 26, m = metrics(f), w = width(f, up(text), 100) * s / 100, tb = 4, W = Math.ceil(w + 40), H = el.clientHeight || 46; el.style.width = W + 'px';
      el.firstChild.style.cssText = `width:100%;text-align:center;font-size:${s}px`; // the canvas goes over the same words
      const c = mosaic(W, H, g => { g.font = `900 ${s}px Archivo`; g.fillText(up(text), (W - w) / 2, H / 2 + s * m.cap / 2); }, { t: 3, tb, rows: 2, R: 2 }); c.setAttribute('aria-hidden', 'true'); el.append(c);
    }
    return el;
  }
  function station(el, { name, lines, walk }) { el.className = 'station'; el.innerHTML = `<span>${esc(name)}${walk ? `<br><small>${esc(walk)}</small>` : ''}</span><em aria-label="Trains ${esc(lines)}">${esc(lines)}</em>`; return el; }

  const ready = Promise.all(['400 20px Overpass', '700 20px Overpass', '900 20px Overpass', '900 20px Archivo', '20px "Alfa Slab One"', '20px "Berkshire Swash"', '900 20px Cinzel'].map(f => document.fonts.load(f, 'ABCé')));
  return { sign, warm, play, token, strip, station, blade, ready, TYPES: Object.keys(FACE) };
})();
