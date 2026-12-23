/* THE STREET. One function sets every sign:  sign(el, {type, name, line, corner, score})
     type    coffee | tea | sweet | old | world | todo | cause
     name    the cafe's name, as it is written. line: one short phrase. corner: ['W 10 St','Waverly Pl'] or nothing. score: 4.6 or nothing
     tag     'h1' or 'h2' (h2). still: true skips the entrance
   Returns {replay()}. The sign refits itself when its box changes width (330 to 760 px).
   Also here: tag(type, text) the small sign used for a type button and the title, chip(type) the wordless one for rows and map pins, plates(corner). */
(() => {
  'use strict';
  const NS = 'xmlns="http://www.w3.org/2000/svg"', cl = (a, v, b) => Math.max(a, Math.min(b, v)), r1 = n => Math.round(n * 10) / 10;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/'/g, '’');
  // the same name always hangs at the same angle
  const dice = s => { let a = 7; for (const c of s) a = (a * 31 + c.codePointAt(0)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pen = document.createElement('canvas').getContext('2d');
  const CATCH = /^(the|of|and|&|at|for|la|le|el)$/i;                       // sign painters set these small
  // letters that hang below the line need room above whatever is under them
  const tail = (name, up, u) => ((up ? /[ÇQ,]/ : /[gjpqyçQ,]/).test((up ? name.toUpperCase() : name).split(' ').slice(-2).join(' ')) ? 13 * u : 0);
  const STAR = '<svg class="star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.500l3.200 7.100 7.700.8-5.800 5.100 1.700 7.600L12 18.200l-6.800 3.900 1.700-7.600L1.100 9.400l7.700-.8z"/></svg>';

  const plate = s => { const m = String(s).match(/^(.*) (St|Av|Ave|Pl|Rd|Blvd|Ln|Sq|Dr|Ct|Pkwy|Ter)\.?$/i); return `<b>${m ? `${esc(m[1]).toUpperCase()}<small>${m[2].toUpperCase().replace('AVE', 'AV')}</small>` : esc(s).toUpperCase()}</b>`; };
  const plates = c => c && c.length ? `<span class="pl" role="img" aria-label="Corner of ${c.map(esc).join(' and ')}">${c.slice(0, 2).map(plate).join('')}</span>` : '';

  /* ------------------------------------------------------------ fitting: one to three lines, as large as the box allows */
  function widths(words, font, up, track, small) {
    pen.font = `100px "${font}"`; pen.fontKerning = 'normal';
    return words.map(w => { const t = up ? w.toUpperCase() : w; return (pen.measureText(t).width / 100 + track * t.length) * (small && CATCH.test(w) ? .5 : 1); });
  }
  const splits = n => { const out = [[[0, n]]]; for (let a = 1; a < n; a++) { out.push([[0, a], [a, n]]); for (let b = a + 1; b < n; b++) out.push([[0, a], [a, b], [b, n]]); } return out; };
  function fit(name, box, o) {
    const words = name.split(/\s+/), W = widths(words, o.font, o.up, o.track || 0, o.small), gap = o.gap || .24; let best = null;
    for (const s of splits(words.length)) {
      if (!o.lone && s.some(([a, b]) => b - a === 1 && words.length > 1 && CATCH.test(words[a]))) continue;            // never a lonely "The"
      if (s.some(([, b], i) => i < s.length - 1 && /^(&|of|the)$/i.test(words[b - 1]))) continue;           // "&" and "of" start the next line
      const ws = s.map(([a, b]) => W.slice(a, b).reduce((x, y) => x + y, 0) + gap * (b - a - 1) + (o.pad || 0) * (b - a));
      const size = Math.min(o.cap, box.w / Math.max(...ws), box.h / (s.length * o.lh + (o.extra || 0)));
      const even = 1 - .05 * (s.length - 1) - .04 * (1 - Math.min(...ws) / Math.max(...ws));
      if (!best || size * even > best.k) best = { k: size * even, size, lines: s.map(([a, b]) => words.slice(a, b)), ws };
    }
    return best || { size: 20, lines: [words], ws: [1] };
  }
  const word = (w, small) => small && CATCH.test(w) ? `<small>${esc(w)}</small>` : esc(w);
  const lineHtml = (ws, small) => ws.map(w => word(w, small)).join(' ').replace(/<\/small> /g, '</small>');

  /* ------------------------------------------------------------ the seven ways to make a sign. Each gets the box and returns its parts */
  const MAKE = {
    // gold leaf: laid by hand, letter by letter, on the inside of the window. The first line is arched, as on the old glass doors
    coffee({ W, H, u, name, line, score }) {
      const m = 9 * u, q = 15 * u, w = W, h = H, bx = { x: 34 * u, y: 20 * u, w: W - 68 * u, h: H - 74 * u - tail(name, 1, u) };
      const f = fit(name, { w: bx.w * .95, h: bx.h }, { font: 'St Gothic', up: 1, track: .075, lh: 1.14, cap: 122 * u, gap: .3, extra: .1 });
      const bend = f.lines.length < 3, notch = (a, r) => `M${a + r} ${a}H${w - a - r}a${r} ${r} 0 0 0 ${r} ${r}V${h - a - r}a${r} ${r} 0 0 0 ${-r} ${r}H${a + r}a${r} ${r} 0 0 0 ${-r} ${-r}V${a + r}a${r} ${r} 0 0 0 ${r} ${-r}z`;
      let n = 0;
      const lines = f.lines.map((ws, k) => {
        const t = ws.join(' ').replace(/'/g, '’').toUpperCase(), chars = [...t], arc = bend && k === 0 && chars.length > 3;
        pen.font = '100px "St Gothic"'; const cw = chars.map(c => c === ' ' ? .3 : pen.measureText(c).width / 100 + .075), tot = cw.reduce((a, b) => a + b, 0) * f.size;
        const sag = arc ? Math.min(tot * .045, f.size * .26, f.lines.length > 1 ? f.size * .2 : 99) : 0, R = sag ? tot * tot / (8 * sag) : 0; let x = 0;
        const html = chars.map((c, i) => { const mid = (x + cw[i] / 2) * f.size - tot / 2; x += cw[i]; const a = R ? Math.asin(mid / R) : 0, dy = R ? R * (1 - Math.cos(a)) - sag * .45 : 0;
          return c === ' ' ? '<span style="display:inline-block;width:.3em"></span>' : `<span class="c" data-c="${esc(c)}" style="--i:${n++};transform:translateY(${r1(dy)}px) rotate(${(a * 57.3).toFixed(2)}deg)">${esc(c)}</span>`; }).join('');
        return `<span class="sg-l" style="font-size:${r1(f.size)}px"><span class="bk">${html}</span><span class="ft">${html}</span></span>`;
      });
      return { box: bx, lines: lines.join(''),
        mat: `<svg class="m" ${NS} width="${w}" height="${h}"><defs><linearGradient id="cg" x2=".25" y2="1"><stop stop-color="#7a3d16"/><stop offset=".5" stop-color="#5c2b0f"/><stop offset="1" stop-color="#46200b"/></linearGradient><linearGradient id="cl" x2=".3" y2="1"><stop stop-color="#fbe39a"/><stop offset=".35" stop-color="#d09a35"/><stop offset=".55" stop-color="#ffe9a8"/><stop offset="1" stop-color="#b57c22"/></linearGradient></defs>
          <rect width="${w}" height="${h}" rx="3" fill="url(#cg)"/><path d="M${w * .60} 0h${w * .12}l${-h * .5} ${h}h${-w * .12}zM${w * .75} 0h${w * .025}l${-h * .5} ${h}h${-w * .025}z" fill="#fff" opacity=".055"/>
          <path d="${notch(m, q)}" fill="none" stroke="url(#cl)" stroke-width="${3.200 * u}"/><path d="${notch(m + 6 * u, q)}" fill="none" stroke="url(#cl)" stroke-width="${1.200 * u}"/>
          <path d="M.75.75H${w - .75}V${h - .75}H.75z" fill="none" stroke="#2c1306" stroke-width="1.500"/></svg><div class="glint"><i></i></div>`,
        line: `left:${34 * u}px;bottom:${24 * u}px;height:${30 * u}px;display:flex;align-items:center`, inline: 1 };
    },

    // wall dog lettering: a green field and black letters, painted straight on the brick with one brush
    tea({ W, H, u, rnd, name }) {
      const bh = 15 * u, bw = 46 * u, rows = Math.round(H / bh), rh = H / rows, fx = 26 * u, fy = rh, bx = { x: fx + 18 * u, y: fy + 4 * u, w: W - 2 * fx - 36 * u, h: H - 2 * fy - 50 * u - tail(name, 0, u) * 1.4 };
      let raw = '', green = '', mort = '';
      for (let y = 0; y < rows; y++) { const off = y % 2 ? -bw / 2 : 0, end = y % 2 ? bw * .42 : 0;
        for (let x = off; x < W; x += bw) {
          const a = Math.max(x, end), b = Math.min(x + bw - 2, W - (y % 2 ? 0 : bw * .42)); if (b - a < 4) continue;
          const v = rnd(); raw += `<rect x="${r1(a)}" y="${r1(y * rh)}" width="${r1(b - a)}" height="${r1(rh - 2)}" rx="1" fill="${v < .2 ? '#a24a33' : v < .5 ? '#b9593f' : v < .8 ? '#c4654a' : '#ad5139'}"/>`;
          if (y > 0 && y < rows - 1 && v > .55) green += `<rect x="${r1(a)}" y="${r1(y * rh)}" width="${r1(b - a)}" height="${r1(rh - 2)}" fill="${v > .8 ? '#b6d86c' : '#9fc454'}" opacity=".55"/>`;
        }
        if (y > 0 && y < rows - 1) { mort += `M${r1(fx)} ${r1(y * rh + rh - 1)}H${r1(W - fx)}`; for (let x = off; x < W; x += bw) if (x - 1 > fx + 4 && x < W - fx) mort += `M${r1(x - 1)} ${r1(y * rh)}v${r1(rh - 2)}`; } }
      const f = fit(name, bx, { font: 'St Roman', lh: 1.02, cap: 124 * u, gap: .22, small: 1, extra: .1 }), by = H - fy - 42 * u;
      return { box: bx, lines: f.lines.map((ws, i) => { const t = lineHtml(ws, 1); return `<span class="sg-l" style="--i:${i};font-size:${r1(f.size)}px"><span class="ghost">${t}</span><span class="wipe"><span>${t}</span></span></span>`; }).join(''),
        mat: `<svg class="m" ${NS} width="${W}" height="${H}"><defs><clipPath id="tc"><path d="M${fx} ${fy - 1}H${W - fx}V${H - fy - 1}H${fx}z"/></clipPath></defs><g style="filter:drop-shadow(0 1px 1px #0003)">${raw}</g><g clip-path="url(#tc)"><rect width="${W}" height="${H}" fill="#a9cd5f"/>${green}</g>
          <path d="M${fx + 5 * u} ${fy + 4 * u}H${W - fx - 5 * u}V${H - fy - 6 * u}H${fx + 5 * u}z" fill="none" stroke="#14181b" stroke-width="${1.800 * u}"/><path class="band" d="M${fx + 5 * u} ${by}H${W - fx - 5 * u}V${H - fy - 6 * u}H${fx + 5 * u}z" fill="#1c3b22"/></svg>
          <svg class="m over" ${NS} width="${W}" height="${H}"><path d="${mort}" stroke="#4e7322" stroke-width="1.300" opacity=".34" fill="none"/></svg>`,
        line: `left:${fx + 18 * u}px;bottom:${fy + 6 * u}px;height:${36 * u}px;display:flex;align-items:center`, inline: 1 };
    },

    // price cards: a word to a card, cut with scissors, lettered with a fat brush, taped up
    sweet({ W, H, u, rnd, name, score }) {
      const o_score = score != null;
      const bx = { x: 4 * u, y: 8 * u, w: W - 14 * u, h: H - 56 * u }, f = fit(name, { w: bx.w - (o_score ? 74 : 24) * u, h: bx.h }, { font: 'St Card', lh: 1.2, cap: 112 * u, pad: .48, gap: .1, small: 1 }); let n = 0;
      const cut = () => { const j = a => r1((rnd() - .5) * a), p = [[0, 0], [33, 0], [68, 0], [100, 0], [100, 50], [100, 100], [60, 100], [28, 100], [0, 100], [0, 48]].map(([x, y]) => `${r1(x + j(2.400))} ${r1(y + j(6))}`); return 'M' + p.join('L') + 'z'; };
      return { box: bx, lines: f.lines.map((ws, k) => `<span class="sg-l" style="font-size:${r1(f.size)}px">${ws.map(w => { const i = n++, small = CATCH.test(w), tone = small ? '#fff' : ['#ff6fae', '#ff6fae', '#ff8fc1'][Math.floor(rnd() * 3)];
          return `<span class="w${small ? ' cw' : ''}" style="--i:${i};--r:${r1((rnd() - .5) * 7 + (i % 2 ? 1 : -1))}deg;--dy:${r1((rnd() - .5) * .1 * 100) / 100}em"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${cut()}" fill="${tone}"/></svg>${small ? '' : `<i class="tape" style="--t:${r1((rnd() - .5) * 14)}deg"></i>`}<em>${esc(w)}</em></span>`; }).join('')}</span>`).join(''),
        mat: '', line: `left:${8 * u}px;bottom:${6 * u}px;`, score: `right:${-6 * u}px;top:${-12 * u}px`,
        burst: `<svg class="burst" viewBox="-50 -50 100 100"><path d="M${Array.from({ length: 32 }, (_, i) => { const a = i * Math.PI / 16, r = i % 2 ? 37 : 48 + (i % 4 ? 1.500 : 0); return `${r1(Math.cos(a) * r)} ${r1(Math.sin(a) * r)}`; }).join('L')}z" fill="#fff04a"/></svg>` };
    },

    // one glass tube, bent by hand, in the window of a place that never changed its sign
    old({ W, H, u, name }) {
      const f0 = 13 * u, rail = 50 * u, gh = H - f0 - rail, bx = { x: f0 + 20 * u, y: f0 + 8 * u, w: W - 2 * f0 - 40 * u, h: gh - 27 * u - (/[fgjpqy]\S*$/.test(name) ? 20 * u : 0) };
      const f = fit(name, bx, { font: 'St Script', lh: 1.0, cap: 112 * u, gap: .24, extra: .12 }), y0 = f0 + gh - 17 * u;
      return { box: bx, lines: f.lines.map((ws, i) => { const t = lineHtml(ws, 0); return `<span class="sg-l" style="--i:${i};font-size:${r1(f.size)}px"><span class="unlit">${t}</span><span class="lit">${t}</span></span>`; }).join(''),
        mat: `<svg class="m" ${NS} width="${W}" height="${H}"><defs><linearGradient id="of" y2="1" x2="0"><stop stop-color="#e2322a"/><stop offset="1" stop-color="#b91510"/></linearGradient><radialGradient id="oh" cx=".5" cy=".5" r=".62"><stop stop-color="#7d1711" stop-opacity=".95"/><stop offset=".55" stop-color="#4a100e" stop-opacity=".6"/><stop offset="1" stop-color="#2a0e10" stop-opacity="0"/></radialGradient></defs>
          <rect width="${W}" height="${H}" rx="4" fill="url(#of)"/><path d="M1 ${H - 1}V1H${W - 1}" fill="none" stroke="#ff8a7d" stroke-width="1.500" opacity=".8"/>
          <rect x="${f0}" y="${f0}" width="${W - 2 * f0}" height="${gh}" rx="2" fill="#1d1114"/><rect class="halo" x="${f0}" y="${f0}" width="${W - 2 * f0}" height="${gh}" fill="url(#oh)"/>
          <path d="M${W * .13} ${f0}h${W * .1}l${-gh * .45} ${gh}h${-W * .1 + gh * .0}zM${W * .26} ${f0}h${W * .02}l${-gh * .45} ${gh}h${-W * .02}z" fill="#fff" opacity=".045"/>
          <path d="M${W * .30} ${f0}v${gh * .2}M${W * .70} ${f0}v${gh * .2}" stroke="#0b0607" stroke-width="2"/>
          <g fill="none" stroke-linecap="round"><path d="M${W * .2} ${y0}H${W * .8}" stroke="#7b8f9c" stroke-width="${4 * u}" opacity=".6"/><g class="trim"><path d="M${W * .2} ${y0}H${W * .8}" stroke="#39b6ff" stroke-width="${11 * u}" opacity=".3"/><path d="M${W * .2} ${y0}H${W * .8}" stroke="#7fd4ff" stroke-width="${5 * u}"/><path d="M${W * .2} ${y0}H${W * .8}" stroke="#f2fbff" stroke-width="${2.200 * u}"/></g></g>
          <path d="M${W * .2 - 4 * u} ${y0}h${-7 * u}M${W * .8 + 4 * u} ${y0}h${7 * u}" stroke="#0a0506" stroke-width="${6 * u}"/>
          <path d="M${f0} ${f0 + gh}V${f0}H${W - f0}" fill="none" stroke="#6d0b08" stroke-width="2.500"/><path d="M${f0} ${f0 + gh}H${W - f0}V${f0}" fill="none" stroke="#ff7a6c" stroke-width="1.200" opacity=".7"/></svg>`,
        line: `left:${f0 + 4 * u}px;bottom:0;height:${rail}px;display:flex;align-items:center`, inline: 1 };
    },

    // the awning: canvas on a frame, fat letters, and everything they sell along the edge
    world({ W, H, u, name }) {
      const val = 58 * u, fh = H - val, ins = 17 * u, n = Math.max(6, Math.round(W / (50 * u))), sw = W / n, bx = { x: ins + 14 * u, y: 8 * u, w: W - 2 * ins - 28 * u, h: fh - 22 * u };
      const f = fit(name, bx, { font: 'St Awning', lh: 1.02, cap: 134 * u, gap: .24, small: 1 });
      const seam = Array.from({ length: n + 1 }, (_, i) => { const x = i * sw, t = ins + (W - 2 * ins) * i / n; return [t, x]; });
      const folds = seam.slice(0, -1).map(([t, x], i) => { const [t2, x2] = seam[i + 1]; return `<path d="M${r1(t)} 0L${r1(t + (t2 - t) * .32)} 0L${r1(x + sw * .32)} ${r1(fh)}L${r1(x)} ${r1(fh)}z" fill="#08246f" opacity="${i ? .13 : .3}"/><path d="M${r1(t + (t2 - t) * .62)} 0L${r1(t2)} 0L${r1(x2)} ${r1(fh)}L${r1(x + sw * .74)} ${r1(fh)}z" fill="#fff" opacity="${i === n - 1 ? .0 : .06}"/>`; }).join('');
      const vh = val - 14 * u, sc = Array.from({ length: n }, () => `a${r1(sw / 2)} ${r1(13 * u)} 0 0 1 ${r1(-sw)} 0`).join(''), edge = `M0 0H${W}V${r1(vh)}${sc}z`;
      return { box: bx, up: -fh * .86,
        wrap: (nm, ln) => `<div class="face" style="height:${fh}px"><svg class="m" ${NS} width="${W}" height="${fh + 1}"><defs><linearGradient id="wf" x2="0" y2="1"><stop stop-color="#1740b8"/><stop offset=".12" stop-color="#1f53e0"/><stop offset="1" stop-color="#1b49cb"/></linearGradient></defs><path d="M${ins} 0H${W - ins}L${W} ${fh + 1}H0z" fill="url(#wf)"/>${folds}<path d="M${ins} 1H${W - ins}" stroke="#0d2f91" stroke-width="3"/></svg>${nm}</div>
          <div class="val" style="top:${fh}px;height:${val}px;--up:${-fh * .86}px"><div style="position:absolute;inset:0"><svg class="m" ${NS} width="${W}" height="${val}" style="filter:drop-shadow(0 5px 5px #0b1a4433)"><path d="${edge}" fill="#ffd83d"/><path d="${seam.slice(1, -1).map(([, x]) => `M${r1(x)} 4v${r1(vh - 4)}`).join('')}" stroke="#c79a00" stroke-width="1" opacity=".5"/><path d="M${W} ${r1(vh)}${sc}" fill="none" stroke="#1d4fd7" stroke-width="${4.500 * u}"/><path d="M0 0H${W}V${3 * u}H0z" fill="#0d2f91"/><path d="M0 ${3 * u}H${W}V${8 * u}H0z" fill="#0d2f91" opacity=".18"/></svg>${ln}</div></div>`,
        lines: f.lines.map((ws, i) => `<span class="sg-l" style="font-size:${r1(f.size)}px">${lineHtml(ws, 1)}</span>`).join(''),
        line: `left:${16 * u}px;top:${3 * u}px;height:${vh}px;display:flex;align-items:center`, inline: 1 };
    },

    // the marquee: what is on tonight, set by someone on a ladder with a box of letters
    todo({ W, H, u, rnd, name }) {
      const wing = 20 * u, fr = 17 * u, sof = 9 * u, ch = H - sof, row = 36 * u, x0 = wing + fr, y0 = fr, pw = W - 2 * x0, ph = ch - 2 * fr, bx = { x: x0, y: y0, w: pw, h: ph - row };
      const f = fit(name, { w: pw - 34 * u, h: bx.h - 4 * u }, { font: 'St Gothic', up: 1, track: .045, lh: 1.12, cap: 118 * u, gap: .3 }), nl = f.lines.length, lh = Math.floor(Math.min(bx.h / nl, f.size * 1.22)), ry = y0 + (bx.h - lh * nl) / 2; let n = 0, k = 0;
      const step = 17.500 * u, nx = Math.round((W - 2 * wing - fr) / step), ny = Math.round((ch - fr) / step), B = [];
      for (let i = 0; i <= nx; i++) B.push([wing + fr / 2 + i * (W - 2 * wing - fr) / nx, fr / 2]); for (let i = 1; i < ny; i++) B.push([W - wing - fr / 2, fr / 2 + i * (ch - fr) / ny]);
      for (let i = nx; i >= 0; i--) B.push([wing + fr / 2 + i * (W - 2 * wing - fr) / nx, ch - fr / 2]); for (let i = ny - 1; i > 0; i--) B.push([wing + fr / 2, fr / 2 + i * (ch - fr) / ny]);
      const bulbs = B.map(([x, y]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(4.600 * u)}" fill="#a86c00"/><g class="bulb" style="--i:${k++}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(4.200 * u)}" fill="#fffbe0"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(6.800 * u)}" fill="#fff6a8" opacity=".38"/></g>`).join('');
      const d = 15 * u, rails = f.lines.map((_, i) => { const y = ry + lh * i; return `<path d="M${x0} ${y + 3 * u}h${pw}M${x0} ${y + lh - 1.500 * u}h${pw}" stroke="#b9b39d" stroke-width="${1.600 * u}"/><path d="M${x0} ${y + 4.600 * u}h${pw}" stroke="#fff" stroke-width="1"/>`; }).join('');
      return { box: bx, lines: f.lines.map(ws => `<span class="sg-l" style="font-size:${r1(f.size)}px;height:${lh}px;line-height:${r1(lh + 2 * u)}px">${ws.map(w => (CATCH.test(w) ? '<span class="red">' : '<span>') + [...esc(w).replace('&amp;', '&').toUpperCase()].map(c => { const v = rnd(); return `<span class="c" style="--i:${n++};--jx:${r1((rnd() - .5) * .035 * 100) / 100}em;--jy:${v > .9 ? .02 : 0}em;--r:${v > .93 ? 2.200 : v < .06 ? -1.600 : r1((rnd() - .5) * .8)}deg">${c === '&' ? '&amp;' : c}</span>`; }).join('') + '</span>').join('<span style="display:inline-block;width:.28em"></span>')}</span>`).join(''),
        mat: `<svg class="m" ${NS} width="${W}" height="${H}"><defs><linearGradient id="mp" x2="0" y2="1"><stop stop-color="#fffef4"/><stop offset=".5" stop-color="#fff9df"/><stop offset="1" stop-color="#fffdf0"/></linearGradient><linearGradient id="mw" x2="1"><stop stop-color="#a86c00"/><stop offset="1" stop-color="#dc9a00"/></linearGradient><linearGradient id="mv" x1="1" x2="0"><stop stop-color="#a86c00"/><stop offset="1" stop-color="#dc9a00"/></linearGradient></defs>
          <g style="filter:drop-shadow(0 5px 6px #3b270033)"><path d="M${wing + .5} 0L0 ${d}V${ch - d * .4}L${wing + .5} ${ch}z" fill="url(#mw)"/><path d="M${W - wing - .5} 0L${W} ${d}V${ch - d * .4}L${W - wing - .5} ${ch}z" fill="url(#mv)"/><path d="M0 ${ch - d * .4}L${wing} ${ch}H${W - wing}L${W} ${ch - d * .4}L${W - wing * 1.200} ${H}H${wing * 1.200}z" fill="#8a5800"/></g>
          <rect x="${wing}" width="${W - 2 * wing}" height="${ch}" fill="#ffc20a"/><path d="M${wing} 1H${W - wing}" stroke="#ffe58a" stroke-width="2"/><rect x="${x0 - 2}" y="${y0 - 2}" width="${pw + 4}" height="${ph + 4}" fill="#b87900"/><rect x="${x0}" y="${y0}" width="${pw}" height="${ph}" fill="url(#mp)"/>
          ${rails}<path d="M${x0} ${y0 + ph - 2 * u}h${pw}" stroke="#b9b39d" stroke-width="${1.600 * u}"/><path d="M${x0 + pw / 3} ${y0}v${ph}M${x0 + pw * 2 / 3} ${y0}v${ph}" stroke="#d8d1b6" stroke-width="1"/>${bulbs}</svg>`,
        line: `left:${x0 + 16 * u}px;bottom:${sof + fr}px;height:${row}px;display:flex;align-items:center`, inline: 1 };
    },

    // wheat paste: the same sheet slapped up three times on the green fence every building site has to put up
    cause({ W, H, u, rnd, name }) {
      const pw = Math.min(W * .68, W - 96 * u), ph = H - 38 * u, px = (W - pw) / 2 - 8 * u, py = 25 * u, words = name.split(/\s+/), pad = 14 * u, foot = Math.max(28 * u, 24), room = ph - foot - 16 * u;
      // letterpress habit: every line is set as wide as the sheet, so each gets its own size and its own wood type
      let best = null;
      for (const s of splits(words.length)) {
        if (s.some(([, b], i) => i < s.length - 1 && /^(&|of|the)$/i.test(words[b - 1]))) continue;
        const L = s.map(([a, b], i) => { const t = words.slice(a, b), r = i % 2 === 1, font = r ? 'St Roman' : 'St Gothic', w = widths(t, font, 1, r ? 0 : .01, 0).reduce((x, y) => x + y, 0) + .25 * (t.length - 1), up = /[À-ÖØ-Þ]/.test(t.join(' ').toUpperCase()) ? .17 : 0; return { t, r, size: Math.min((pw - 2 * pad) / w, 120 * u), lh: (r ? .88 : 1) + up, up }; });
        const tall = L.reduce((a, l) => a + l.size * l.lh, 0), k = Math.min(1, room / tall), sizes = L.map(l => l.size * k), score = Math.min(tall * k, room) * k ** .8 * (1 - .3 * (Math.max(...sizes) / Math.min(...sizes) > 2.600 ? 1 : 0));
        if (!best || score > best.score) best = { score, L: L.map((l, i) => ({ ...l, size: sizes[i] })) };
      }
      const lines = best.L.map(l => `<span class="sg-l ${l.r ? 'r' : 'g'}" style="font-size:${r1(l.size)}px;line-height:${l.lh};padding-top:0"><span style="position:relative;top:${l.up * .5}em">${esc(l.t.join(' '))}</span></span>`).join('');
      const j = a => (rnd() - .5) * a, rag = `M${r1(j(3))} ${r1(j(3))}L${r1(pw * .4)} ${r1(j(1.500))}L${r1(pw + j(3))} ${r1(j(3))}L${r1(pw + j(2))} ${r1(ph * .5)}L${r1(pw + j(3))} ${r1(ph - 16 * u)}L${r1(pw - 9 * u)} ${r1(ph - 11 * u)}L${r1(pw - 14 * u)} ${r1(ph + j(2))}L${r1(pw * .5)} ${r1(ph + j(2))}L${r1(j(3))} ${r1(ph + j(3))}z`;
      const sheet = (tone, crease) => `<svg ${NS} width="${pw}" height="${ph}"><path d="${rag}" fill="${tone}" style="filter:drop-shadow(0 1px 1px #0006)"/>${crease ? `<g class="crease" fill="none"><path d="M${pw * .1} 2C${pw * .13} ${ph * .3} ${pw * .07} ${ph * .6} ${pw * .12} ${ph - 2}M${pw * .72} 1C${pw * .69} ${ph * .4} ${pw * .76} ${ph * .7} ${pw * .73} ${ph - 1}M2 ${ph * .62}C${pw * .3} ${ph * .58} ${pw * .6} ${ph * .67} ${pw - 2} ${ph * .6}" stroke="#fff" stroke-width="${1.600 * u}" opacity=".38"/><path d="M${pw * .1 + 2} 2C${pw * .13 + 2} ${ph * .3} ${pw * .07 + 2} ${ph * .6} ${pw * .12 + 2} ${ph - 2}M${pw * .72 + 2} 1C${pw * .69 + 2} ${ph * .4} ${pw * .76 + 2} ${ph * .7} ${pw * .73 + 2} ${ph - 1}M2 ${ph * .62 + 2}C${pw * .3} ${ph * .58 + 2} ${pw * .6} ${ph * .67 + 2} ${pw - 2} ${ph * .6 + 2}" stroke="#0c6d6a" stroke-width="${1.600 * u}" opacity=".22"/></g>` : ''}</svg>`;
      const style = (dx, dy, r) => `left:${r1(px + dx)}px;top:${r1(py + dy)}px;width:${r1(pw)}px;height:${r1(ph)}px;--r:${r1(r)}deg`, sx = pw / 3;
      const ghost = `<div class="sg-name" style="--x:${pad}px;--y:${8 * u}px;--w:${pw - 2 * pad}px;--nh:${room}px;opacity:.8">${lines}</div>`;
      return { box: { x: pad, y: 8 * u, w: pw - 2 * pad, h: room }, lines,
        wrap: (nm, ln, sc) => `<div style="position:absolute;inset:0;overflow:hidden;border-radius:2px"><svg class="m" ${NS} width="${W}" height="${H}"><defs><filter id="pg" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".006 .22" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .02  0 0 0 0 .12  0 0 0 0 .07  0 0 0 1.700 -.62"/></filter></defs>
          <rect width="${W}" height="${H}" fill="#2f6b4f"/><rect width="${W}" height="${H}" filter="url(#pg)" opacity=".75"/><path d="M${W * .5} 0V${H}" stroke="#143324" stroke-width="2.500"/><path d="M0 1H${W}" stroke="#6fa287" stroke-width="1.500" opacity=".7"/>
          ${[.03, .47, .53, .97].map(a => [.08, .92].map(b => `<circle cx="${W * a}" cy="${H * b}" r="${2.400 * u}" fill="#a9b8b0"/><path d="M${W * a - 1.500 * u} ${H * b}h${3 * u}" stroke="#4a5d53"/>`).join('')).join('')}
          <path d="M${W * .2} ${H * .5}l${40 * u} ${-7 * u} ${14 * u} ${30 * u} ${-10 * u} ${70 * u} ${-60 * u} ${9 * u}z" fill="#ff6fae"/><path d="M${W * .78} ${3 * u}l${52 * u} ${-2 * u} ${6 * u} ${24 * u} ${-15 * u} ${16 * u} ${-46 * u} ${3 * u}z" fill="#ffe38a"/><path d="M${W * .02} ${H - 26 * u}l${90 * u} ${3 * u} ${-8 * u} ${20 * u} ${-84 * u} ${2 * u}z" fill="#f3efe2"/>
          <text x="${W * .30}" y="${19 * u}" font-family="St Gothic" font-size="${17 * u}" letter-spacing="${3 * u}" fill="#eef4ee" opacity=".82" aria-hidden="true">POST NO BILLS</text></svg>
          <div class="sheet copy" style="${style(-pw - 7 * u, 5 * u, -.9)};--i:0">${sheet('#8be2df', 0)}${ghost}</div><div class="sheet copy" style="${style(pw + 6 * u, -4 * u, 1.300)};--i:1">${sheet('#8be2df', 0)}${ghost}</div></div>
          <div class="sheet main" style="${style(0, 0, -.7)}">${sheet('#4ddad6', 1)}${nm}${ln}${sc}</div>`,
        line: `left:${pad}px;right:${pad + 6 * u}px;bottom:${9 * u}px;height:${foot}px;display:flex;align-items:center;justify-content:center`, score: `right:${-60 * u}px;top:${-4 * u}px`, side: 1, own: 1 };
    }
  };

  const LOAD = ['St Gothic', 'St Roman', 'St Script', 'St Awning', 'St Card'].map(f => document.fonts.load(`40px "${f}"`, 'aé'));
  const ready = Promise.all(LOAD);
  let uid = 0;

  function sign(el, o) {
    if (el._sg) el._sg.disconnect();
    const id = 's' + ++uid, H1 = o.tag || 'h2'; let width = 0, gone = false;
    const draw = go => {
      const W = Math.round(el.clientWidth); if (!W) return; width = W;
      const u = cl(.66, W / 620, 1.140), H = Math.round(cl(190, 124 + W * .2, 272)), q = MAKE[o.type]({ W, H, u, rnd: dice(o.name), ...o }), b = q.box, has = o.score != null && o.score !== '';
      const num = has ? `${STAR}${(+o.score).toFixed(1)}` : '', lab = has ? ` role="img" aria-label="Rated ${(+o.score).toFixed(1)} of 5"` : '';
      const name = `<${H1} class="sg-name" aria-label="${esc(o.name)}" style="--x:${r1(b.x)}px;--y:${r1(b.y)}px;--w:${r1(b.w)}px;--nh:${r1(b.h)}px">${q.lines}</${H1}>`;
      const inside = has && q.inline ? `<span class="sg-score" style="position:static;margin-right:.6em"${lab}>${num}</span>` : '';
      const line = `<p class="sg-line" style="${q.line}">${inside}<span>${esc(o.line || '')}</span></p>`, own = !q.inline && has ? `<p class="sg-score" style="${q.score}"${lab}>${q.burst || ''}<span style="display:flex;align-items:center;gap:.18em">${num}</span></p>` : '';
      const html = q.wrap ? q.wrap(name, line, own) : q.mat + name + line + own;
      // gradient names must be unique on a page with more than one sign
      const safe = html.replace(/id="(\w+)"/g, `id="$1${id}"`).replace(/url\(#(\w+)\)/g, `url(#$1${id})`);
      el.innerHTML = `<div class="sg sg-${o.type}" data-size="${W < 480 ? 's' : 'l'}" style="--u:${u.toFixed(3)};--h:${H}px;--px:${o.type === 'sweet' ? 4 : 18 * u}px;--drop:${W < 480 ? -41 : -16}px">${safe}${o.corner ? `<div class="sg-corner">${plates(o.corner)}</div>` : ''}</div>`;
      // a long line under a long score still has to fit beside the edge
      const ln = el.querySelector('.sg-line'), box = ln.getBoundingClientRect(), last = ln.lastElementChild.getBoundingClientRect(), lim = el.getBoundingClientRect().right - (W < 480 ? 26 : 40 * u);
      if (last.right > lim) ln.style.fontSize = Math.max(12.5, parseFloat(getComputedStyle(ln).fontSize) * (lim - box.left) / (last.right - box.left)) + 'px';
      if (go && !o.still) el.firstChild.classList.add('go');
    };
    const ro = new ResizeObserver(() => { if (Math.round(el.clientWidth) !== width && !gone) draw(false); });
    el._sg = { disconnect() { gone = true; ro.disconnect(); } };
    ready.then(() => { if (gone) return; draw(true); ro.observe(el); });
    return { replay() { const s = el.firstChild; if (!s) return; s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); } };
  }

  Object.assign(window, { sign, Street: { plates, ready, STAR, esc } });
})();

/* the small signs. tag('tea', ['Tea &','matcha']) for a button, tag('tea','Tea & matcha') for the title. chip('tea') is the same sign without words:
   seven outlines you can tell apart without their colour, for list rows and map pins */
(() => {
  'use strict';
  const { esc } = Street;
  const tag = (type, text) => `<span class="tg tg-${type}"><span>${[].concat(text).map(esc).join('<br>')}</span></span>`;
  const P = (d, f, more = '') => `<path d="${d}" fill="${f}" ${more}/>`, LN = (d, c, w = 2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const burst = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 14.200 : 19; return `${(20 + Math.cos(a) * r).toFixed(1)} ${(20 + Math.sin(a) * r).toFixed(1)}`; }).join('L');
  const CHIP = {
    coffee: P('M3 2h34v36H3z', '#5c2b0f') + LN('M11 6h18a4 4 0 0 0 4 4v20a4 4 0 0 0-4 4H11a4 4 0 0 0-4-4V10a4 4 0 0 0 4-4z', '#f3cf7e', 1.800) + P('M13.500 17h13v2.600h-13zM16 22h8v2h-8z', '#f3cf7e'),
    tea: P('M2 5h36v30H2z', '#fff') + P('M2 5h36v6H2zM5 12.500h33v6H5zM2 20h33v6H2zM5 27.500h33v6H5z', '#b9593f') + P('M8 9h24v22H8z', '#a9cd5f') + LN('M8 12h24M8 19.300h24M8 26.700h24M16 9v3M24 12v7.300M14 19.300v7.400M26 26.700V31', '#7fa53a', 1) + P('M12 17.500h16v3.400H12zM15 23.500h10v2.200H15z', '#14181b'),
    sweet: P(`M${burst}z`, '#ff6fae') + P('M12.500 16h15v3.400h-15zM15.500 22h9v2.400h-9z', '#14181b', 'transform="rotate(-6 20 20)"'),
    old: P('M2 6h36v28H2z', '#d01c17') + P('M6 10h28v20H6z', '#1d1114') + `<g opacity=".55">${LN('M11 22.500c3-9 6-9 4.500-2.500s2.500 4 4.500-1 5-4 3.500.500 3 3.500 5.500-2', '#ff3a22', 5)}</g>` + LN('M11 22.500c3-9 6-9 4.500-2.500s2.500 4 4.500-1 5-4 3.500.500 3 3.500 5.500-2', '#ffe3da', 2),
    world: P('M6 6h28l4 17H2z', '#1d4fd7') + P('M12.500 6h5L16.500 23h-7zM22.500 6h5l3 17h-7z', '#4a78f0') + P('M2 23h36v5a4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0 4.500 4.500 0 0 1-9 0z', '#ffd83d'),
    todo: P('M5 5h30l4 4v20l-4 4H5l-4-4V9z', '#dc9a00') + P('M5 5h30v28H5z', '#ffc20a') + P('M9.500 9.500h21v19h-21z', '#fffbe8') + [7.200, 12.300, 17.400, 22.600, 27.700, 32.800].map(x => `<circle cx="${x}" cy="7.200" r="1.300" fill="#fff"/><circle cx="${x}" cy="30.800" r="1.300" fill="#fff"/>`).join('') + [13, 19, 25].map(y => `<circle cx="7.200" cy="${y}" r="1.300" fill="#fff"/><circle cx="32.800" cy="${y}" r="1.300" fill="#fff"/>`).join('') + P('M12.500 13.500h15v4h-15z', '#14181b') + P('M12.500 21.500h10v3h-10z', '#c4141c'),
    cause: P('M2 4h36v32H2z', '#2f6b4f') + LN('M20 4v32', '#1c4634', 1) + `<g transform="rotate(-5 20 20)">${P('M8 8h24v24H8z', '#4ddad6')}${P('M12 12.500h16v5H12zM12 20h16v2.500H12zM12 25h10v2.500H12z', '#14181b')}</g>`
  };
  const chip = (type, size = 44) => `<svg class="chip" viewBox="0 0 40 40" width="${size}" height="${size}" aria-hidden="true">${CHIP[type]}</svg>`;
  Object.assign(Street, { tag, chip, CHIP });
})();
