/* What to order. Part 1 draws the crockery, part 2 is the site. */
/* ------------------------------------------------------------------ 1. DRAWINGS
   Every drawing is cut through the middle and stands on y = 0 (up is negative). One blue line is the crockery, a paler one is
   glass, and flat colour is what you eat or drink. `sw` is the line weight, set per picture so it looks equal at any scale. */
window.Draw = (() => {
  'use strict';
  const C = { china: '#1F55D0', glass: '#86B7EE', esp: '#4A2013', cof: '#7E3D1C', lat: '#DD9A5B', milk: '#FFF0D6', cream: '#FFE3B8', crema: '#F0A84A', tea: '#F0932B', oolong: '#F7B53B',
    matcha: '#86BD3A', matchaL: '#B4DB6E', leaf: '#3F9A52', rose: '#FF92A9', red: '#E3263F', gold: '#F2A33A', goldL: '#FBC668', crust: '#C96A1C', choc: '#5B2A1A', ice: '#D6ECFC', yolk: '#FFB81C', milktea: '#D88A52', nori: '#23402F' };
  let sw = 5, uid = 0;
  const f = (c, d) => `<path fill="${c}" d="${d}"/>`;
  const l = (d, c = C.china, w = 1) => `<path fill="none" stroke="${c}" stroke-width="${+(sw * w).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
  const o = (c, x, y, r, ry) => `<ellipse fill="${c}" cx="${x}" cy="${y}" rx="${r}" ry="${ry || r}"/>`;
  const at = (x, y, s, r) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}">${s}</g>`;
  const box = (c, x, y, w, h, r = 0, rot = 0) => `<rect fill="${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
  const dots = (c, r, ...p) => { let s = ''; for (let i = 0; i < p.length; i += 2) s += o(c, p[i], p[i + 1], r); return s; };
  // outlines
  const bowl = (a, h, k = .35) => `M${-a},${-h}C${-a},${-h * .25} ${-a * .72},0 ${-a * k},0H${a * k}C${a * .72},0 ${a},${-h * .25} ${a},${-h}`;
  const tub = (a, b, h, r) => `M${-a},${-h}L${-b},${-r}Q${-b},0 ${-b + r},0H${b - r}Q${b},0 ${b},${-r}L${a},${-h}`;
  // a vessel cut open: layers are [colour, top, bottom] measured up from the base
  const cut = (d, layers, line = C.china, extra = '') => { const id = 'c' + (++uid);
    return `<clipPath id="${id}"><path d="${d}Z"/></clipPath><g clip-path="url(#${id})">${layers.map(([c, t, b]) => `<rect fill="${c}" x="-90" y="${-t}" width="180" height="${t - b + .6}"/>`).join('')}${extra}</g>` + l(d, line); };
  const plate = w => l(`M${-w},-7Q${-w + 4},${-sw / 2} ${-w + 13},${-sw / 2}H${w - 13}Q${w - 4},${-sw / 2} ${w},-7`);
  const on = (w, s) => plate(w) + at(0, -sw, s);
  const ear = (a, h, k = .5) => l(`M${a - .5},${-h * .82}C${a + h * k},${-h * .95} ${a + h * k},${-h * .22} ${a * .8},${-h * .28}`);
  // [left, right, height, svg]
  const topped = (h, p) => [p[0], p[1], Math.max(p[2], h + sw), p[3]]; // for toppings that stand above the rim
  const cup = (a, h, layers, over = '') => [-a - 10, a + Math.max(10, h * .4), h + sw + 2, l(`M${-a - 6},${-sw / 2}H${a + 6}`) + at(0, -sw, ear(a, h) + cut(bowl(a, h), layers) + over)];
  const cubes = (y, c = '#fff') => `<g opacity=".72">${box(c, -15, -y, 14, 14, 3, 14)}${box(c, 1, -y - 3, 14, 14, 3, -18)}${box(c, -8, -y + 15, 14, 14, 3, 32)}</g>`;
  const straw = (x = 8, h = 96, c = C.red) => l(`M${x - 6},-12L${x + 6},${-h}`, c, .9);
  const tall = (layers, over = '', st = true, ice = 58) => [-27, 27, st ? 98 : 80, (st ? straw() : '') + cut(tub(25, 19, 74, 8), layers, C.glass, ice ? cubes(ice) : '') + over];
  const small = (layers, over = '') => [-22, 22, 50, cut(tub(21, 16, 46, 6), layers, C.glass) + over];
  const slice = (c, r) => at(24, -74, o(c, 0, 0, 13) + o('#fff', 0, 0, 10) + o(r, 0, 0, 8.5) + l('M-7,0H7M0,-7V7', '#fff', .35));
  const coupe = (fill, over) => [-32, 32, 92, over + cut('M-31,-60C-31,-34 -14,-28 0,-28C14,-28 31,-34 31,-60', [[fill, 50, 20]], C.glass) + l('M0,-27V-4M-17,-2.5H17', C.glass)];
  const cakeOf = (top, a, b, c, over = '') => [-38, 38, 64, on(38, `<g>${box(a, -25, -14, 50, 14)}${box(b, -25, -20, 50, 7)}${box(a, -25, -33, 50, 14)}${box(c || b, -25, -38, 50, 6)}${f(top, 'M-25,-37V-44Q-25,-48 -21,-48H21Q25,-48 25,-44V-37Z')}</g>` + over)];
  const cherry = (x, y) => l(`M${x},${y - 5}Q${x + 2},${y - 14} ${x + 9},${y - 17}`, C.leaf, .5) + o(C.red, x, y, 6.5) + o('#FF8795', x - 2, y - 2, 1.7);
  const berry = (x, y) => f(C.red, `M${x - 7},${y - 8}Q${x},${y - 14} ${x + 7},${y - 8}Q${x + 6},${y} ${x},${y + 3}Q${x - 6},${y} ${x - 7},${y - 8}`) + f(C.leaf, `M${x - 6},${y - 10}L${x},${y - 7}L${x + 6},${y - 10}L${x},${y - 14}Z`);
  const puff = (fill, top = C.gold) => [-36, 36, 46, on(36, f(C.crust, 'M-29,-10C-31,-44 31,-44 29,-10Q28,0 16,0H-16Q-28,0 -29,-10') + f(top, 'M-29,-14C-29,-45 29,-45 29,-14Q0,-20 -29,-14') + f(C.milk, 'M-24,-13Q0,-20 24,-13Q24,-4 14,-4H-14Q-24,-4 -24,-13') + o(fill, 0, -12, 14, 7))];
  const ring = (ice, over = '') => [-36, 36, 62, on(34, `<path fill="${C.gold}" fill-rule="evenodd" d="M-28,-28a28,28 0 1 0 56,0a28,28 0 1 0 -56,0M-9,-28a9,9 0 1 1 18,0a9,9 0 1 1 -18,0"/><path fill="${ice}" fill-rule="evenodd" d="M-24,-30C-26,-60 26,-60 24,-29C22,-22 18,-26 15,-20C12,-12 7,-18 3,-12C-2,-6 -7,-14 -11,-16C-16,-15 -17,-22 -20,-23C-23,-24 -24,-26 -24,-30M-9,-28a9,9 0 1 1 18,0a9,9 0 1 1 -18,0"/>` + over)];
  const leaves = (c, fill, h = 34) => { let s = ''; for (let i = 0; i < 6; i++) s += box(i % 2 ? C.goldL : c, -28 + (i % 2), -h + i * h / 6, 56 - (i % 2) * 2, h / 6 + .4, 1.5); return s + (fill ? box(fill, -27, -h * .66, 54, h * .34) : ''); };
  const bunTop = (c, over) => [-36, 36, 44, on(36, f(C.crust, 'M-29,-8Q-29,0 -20,0H20Q29,0 29,-8Z') + f(c, 'M-30,-8C-30,-46 30,-46 30,-8Z') + over)];
  const stack = (layers, w = 54) => { let y = 0, s = ''; for (const [c, h, r = 1, x = 0] of layers) { s += box(c, -w / 2 - x, -y - h, w + 2 * x, h + .5, r); y += h; } return [-w / 2 - 12, w / 2 + 12, y + sw + 3, on(w / 2 + 11, s)]; };
  const book = (c, x, w, h, r = 0) => at(x, 0, box(c, 0, -h, w, h, 1.5) + box('#fff', w * .25, -h + 8, w * .5, 4), r);

  const I = {
    // coffee
    espresso: () => cup(22, 30, [[C.esp, 25, 0], [C.crema, 25, 19]]),
    cappuccino: () => topped(60, cup(35, 40, [[C.cof, 18, 0], [C.lat, 28, 18], [C.milk, 44, 28]], f(C.milk, 'M-33,-38Q-28,-58 0,-58Q28,-58 33,-38Z') + dots(C.cof, 1.7, -14, -48, -5, -52, 6, -49, 15, -46, -3, -45))),
    latte: () => cup(32, 48, [[C.lat, 42, 0], [C.milk, 42, 33]]),
    flatwhite: () => cup(33, 36, [[C.cof, 14, 0], [C.lat, 31, 14], [C.milk, 31, 26]]),
    cortado: () => small([[C.cof, 18, 0], [C.lat, 34, 18], [C.milk, 39, 34]]),
    mocha: () => cup(32, 48, [[C.choc, 14, 0], [C.lat, 36, 14], [C.milk, 42, 34]], dots(C.leaf, 2, -14, -43, -3, -45, 8, -43, 17, -44)),
    dark: () => cup(32, 48, [['#1F1716', 42, 0], ['#5C5452', 42, 34]]),
    pourover: () => [-34, 36, 104, l('M0,-52V-20', C.cof, .6) + cut('M-13,-50L-28,-14Q-31,0 -20,0H20Q31,0 28,-14L13,-50', [[C.cof, 24, 0]], C.glass) + l('M-20,-54H20') + l('M20,-88C36,-90 34,-70 14,-72') + cut('M-29,-99L-7,-59H7L29,-99', [[C.milk, 99, 0], [C.esp, 86, 0]])],
    drip: () => [-26, 26, 72, cut(tub(25, 18, 68, 4), [[C.cof, 60, 0]], C.china, box('#fff', -40, -44, 80, 28) + l('M-26,-20H26M-17,-20V-39H-4V-28H-11M4,-20V-39H17V-28H10', C.china, .55))],
    mug: () => [-25, 45, 54, ear(24, 50) + cut(tub(24, 23, 50, 9), [[C.cof, 42, 0]])],
    olla: () => [-32, 48, 68, l('M4,-20L16,-64', C.crust, 1.2) + ear(27, 46) + cut('M-24,-46C-20,-38 -32,-28 -29,-12Q-27,0 -16,0H16Q27,0 29,-12C32,-28 20,-38 24,-46', [[C.cof, 38, 0], [C.lat, 38, 32]])],
    coldbrew: () => tall([[C.cof, 64, 0]]),
    nitro: () => tall([[C.esp, 64, 0], [C.cof, 50, 24], [C.milk, 66, 54]], '', false, 0),
    icedlatte: () => tall([[C.milk, 26, 0], [C.lat, 46, 26], [C.cof, 64, 46]]),
    freddo: () => tall([[C.esp, 40, 0], [C.milk, 68, 40]], '', true, 38),
    dalgona: () => tall([[C.milk, 50, 0], [C.crema, 68, 50]], f(C.crema, 'M-22,-66Q-16,-80 -2,-76Q6,-86 14,-76Q22,-74 23,-66Z'), false, 46),
    einspanner: () => [-24, 24, 78, f(C.milk, 'M-20,-52C-26,-66 -12,-66 -12,-68C-12,-76 0,-74 2,-82C6,-74 14,-76 12,-68C16,-66 26,-64 20,-52Z') + cut(tub(21, 17, 54, 6), [[C.esp, 38, 0], [C.milk, 54, 38]], C.glass)],
    phin: () => [-30, 30, 86, l('M0,-50V-30', C.cof, .6) + cut(tub(21, 17, 46, 6), [[C.milk, 13, 0], [C.cof, 34, 13]], C.glass) + l('M-27,-50H27') + cut('M-17,-74V-53H17V-74', [[C.esp, 68, 50]]) + l('M-21,-76H21M0,-76V-81')],
    siphon: () => [-44, 34, 114, l('M0,-60V-22', C.glass) + cut('M-6,-58C-30,-54 -30,-14 0,-14C30,-14 30,-54 6,-58', [[C.ice, 40, 0]], C.glass) + cut('M-20,-106V-72Q-20,-62 -8,-60H8Q20,-62 20,-72V-106', [[C.cof, 96, 40], [C.lat, 98, 92]], C.glass) + f(C.yolk, 'M0,-14Q8,-5 0,0Q-8,-5 0,-14') + l('M-38,-110V-3M-42,-2.5H26M-38,-60H-10')],
    moka: () => [-36, 40, 92, l('M20,-76H36V-46') + cut('M-20,-44L-26,0H26L20,-44', [[C.ice, 24, 0], [C.esp, 42, 30]]) + cut('M-24,-82L-18,-47H18L24,-82', [[C.cof, 68, 40]]) + l('M-24,-82L-32,-84M-24,-83L0,-88L24,-83M0,-88V-90')],
    turkish: () => [-62, 64, 62, at(-34, 0, cup(17, 25, [[C.esp, 21, 0], ['#2E120A', 8, 0], [C.crema, 21, 17]])[3]) + at(20, 0, l('M13,-34L42,-54') + cut('M-13,-38C-9,-28 -22,-16 -20,-6Q-19,0 -12,0H12Q19,0 20,-6C22,-16 9,-28 13,-38', [[C.esp, 28, 0], [C.crema, 28, 23]]))],
    dallah: () => [-62, 48, 96, at(-46, 0, cut(bowl(13, 19, .4), [[C.crema, 15, 0]])) + at(8, 0, l('M13,-60C44,-60 40,-18 26,-18') + cut('M-12,-62L-34,-70C-26,-54 -12,-48 -16,-38C-32,-30 -26,0 -16,0H16C28,0 32,-30 15,-38C10,-46 12,-54 12,-62', [[C.crema, 48, 0]]) + l('M-13,-64Q0,-84 13,-64M0,-76V-90'))],
    // tea
    teapot: (c = C.tea) => [-62, 60, 66, at(-46, 0, cut(bowl(15, 20, .4), [[c, 16, 0]])) + at(12, 0, l('M31,-38C54,-42 50,-10 27,-12') + l('M-31,-18C-44,-20 -36,-38 -46,-42') + cut('M-20,-46C-40,-38 -40,0 -16,0H16C40,0 40,-38 20,-46', [[c, 32, 0]]) + l('M-20,-47Q0,-58 20,-47M0,-55V-59'))],
    gaiwan: () => [-54, 38, 58, at(-42, 0, cut(bowl(11, 15, .4), [[C.oolong, 12, 0]])) + at(6, 0, l('M-22,-2.5H22') + at(0, -sw, cut(bowl(27, 34, .35), [[C.oolong, 28, 0]], C.china, f(C.leaf, 'M-14,-3Q-8,-12 2,-5Q10,-14 15,-4Q6,2 -14,-3')) + l('M-22,-39Q0,-54 22,-39M-5,-50H5')))],
    matcha: () => [-44, 78, 50, cut(bowl(41, 42, .3), [[C.matcha, 32, 0], [C.matchaL, 32, 26]]) + at(62, 0, f('#EDC25E', 'M-13,0L-8,-26H8L13,0Q0,4 -13,0') + l('M-6,-2L-4,-24M0,-1V-24M6,-2L4,-24', '#C98F2B', .35) + box('#C98F2B', -7, -46, 14, 21, 3))],
    matchalatte: (c = C.matcha) => tall([[C.milk, 34, 0], [c === C.matcha ? C.matchaL : C.cream, 42, 34], [c, 64, 42]]),
    hojicha: () => I.matchalatte('#B26A36'), pandan: () => I.matchalatte('#6FBF73'),
    milktea: () => cup(30, 44, [[C.milktea, 38, 0], ['#EDB07C', 38, 32]]),
    boba: () => [-29, 29, 100, l('M4,-14L13,-98', C.red, 1.5) + cut(tub(26, 19, 78, 7), [['#E3A36E', 66, 0]], C.glass, dots(C.esp, 4.6, -11, -6, 0, -6, 11, -6, -6, -15, 5, -15, 14, -16, -14, -17)) + l('M-28,-80H28', C.glass)],
    chai: (c = '#E2934A', t = C.cream, x = '') => [-23, 23, 56, cut('M-20,-52C-20,-36 -14,-32 -15,-22C-16,-12 -19,-10 -17,-5Q-16,0 -10,0H10Q16,0 17,-5C19,-10 16,-12 15,-22C14,-32 20,-36 20,-52', [[c, 44, 0], [t, 44, 38]], C.glass) + x],
    pinkchai: () => cup(28, 40, [[C.rose, 35, 0], ['#FFC3CE', 35, 29]], dots(C.leaf, 2, -11, -37, -2, -39, 7, -37, 13, -38)),
    // cold and strong
    ginger: () => tall([['#F9C62E', 64, 0]], slice(C.yolk, '#FFE27A')), sorrel: () => tall([['#D01C49', 64, 0]], slice('#F28C1B', '#FFB75A')), lemonade: () => tall([['#FFE068', 64, 0]], slice('#F7C81E', '#FFEE9C')),
    roselemon: () => tall([['#FFB3C1', 64, 0]], slice('#F7C81E', '#FFEE9C')), hibiscus: () => tall([['#EE4668', 64, 0]], ''), orangecoffee: () => tall([['#FF9A1F', 34, 0], [C.cof, 64, 34]], slice('#F28C1B', '#FFB75A')),
    tonic: () => tall([[C.ice, 40, 0], [C.matcha, 64, 40]]), eggcream: () => tall([[C.choc, 16, 0], ['#B9733F', 52, 16], [C.milk, 72, 52]], f(C.milk, 'M-23,-68Q0,-88 23,-68Z'), true, 0),
    wine: () => [-24, 24, 88, cut('M-20,-84C-26,-50 -12,-42 0,-42C12,-42 26,-50 20,-84', [['#C2183C', 66, 30]], C.glass) + l('M0,-41V-4M-17,-2.5H17', C.glass)],
    cider: () => tall([['#F7B53B', 60, 0], [C.milk, 68, 60]], '', false, 0),
    // frozen
    affogato: () => coupe(C.esp, o(C.milk, 0, -62, 21) + f(C.cream, 'M-21,-58Q-12,-50 -4,-58Q4,-50 12,-57Q18,-52 21,-60Q20,-40 0,-40Q-20,-40 -21,-58') + f(C.esp, 'M-14,-77Q0,-90 14,-77Q12,-66 8,-72Q4,-60 0,-71Q-6,-64 -8,-72Q-12,-70 -14,-77')),
    sundae: () => coupe(C.choc, o(C.rose, -12, -60, 17) + o(C.milk, 13, -60, 17) + o(C.cream, 0, -74, 15) + cherry(0, -92)).map((v, i) => i === 2 ? 112 : v),
    gelato: () => coupe('#5E9A22', o('#CBE796', -14, -60, 16) + o('#6FAE2A', 14, -60, 16) + o(C.matcha, 0, -74, 16)),
    bingsoo: (c = C.matcha) => [-42, 42, 88, f('#E6F3FD', 'M-36,-32C-34,-58 -16,-60 -12,-70Q0,-82 12,-70C16,-60 34,-58 36,-32Z') + f(c, 'M-15,-66Q0,-84 15,-66Q17,-54 11,-58Q8,-46 2,-56Q-4,-48 -8,-57Q-14,-52 -15,-66') + berry(1, -74) + cut(bowl(39, 34, .35), [['#E6F3FD', 34, 0], [C.red, 8, 0]])],
    snow: () => [-42, 42, 78, f('#E6F3FD', 'M-36,-32C-34,-58 -16,-60 -12,-70Q0,-82 12,-70C16,-60 34,-58 36,-32Z') + f('#7A2E22', 'M-16,-64Q0,-84 16,-64Q8,-56 0,-60Q-8,-56 -16,-64') + box(C.milk, -8, -78, 10, 8, 2, 12) + cut(bowl(39, 34, .35), [['#E6F3FD', 34, 0], ['#7A2E22', 8, 0]])],
    // bakes
    croissant: () => [-48, 48, 48, on(44, [[36, -11, 12, 10, 38], [21, -18, 13, 16, 20]].map(([x, y, a, b, r], i) => [-1, 1].map(s => at(s * x, y, o(i ? C.gold : C.crust, 0, 0, a, b) + l(`M${-s * 3},${-b + 4}Q${s * 3},0 ${-s * 3},${b - 5}`, i ? C.crust : C.gold, .5), s * r)).join('')).join('') + o(C.goldL, 0, -21, 15, 20) + l('M-5,-34Q1,-21 -5,-8M5,-34Q9,-21 5,-8', C.crust, .5))],
    pistachio: () => { const c = I.croissant(); return [c[0], c[1], 54, c[3] + dots(C.matcha, 2.6, -8, -45, 0, -48, 8, -44, -20, -33, 19, -33, 3, -41)]; },
    cardamom: () => [-36, 36, 52, on(35, f(C.crust, 'M-29,-14C-32,-46 32,-46 29,-14Q28,0 14,0H-14Q-28,0 -29,-14') + l('M-25,-18C-14,-40 8,-36 25,-12M-20,-6C-10,-26 10,-24 18,-4M-14,-34C2,-42 20,-32 26,-20', C.goldL, 1.5) + dots('#fff', 1.6, -12, -25, 0, -33, 12, -26, -4, -15, 10, -12, -20, -14, 19, -16))],
    kouign: () => [-36, 36, 44, on(35, f(C.crust, 'M-28,0L-31,-22Q-20,-38 0,-30Q20,-38 31,-22L28,0Z') + l('M-22,-4L-24,-22M-10,-4L-11,-26M2,-4V-27M13,-4L14,-26M23,-4L25,-21', C.goldL, .7))],
    cronut: () => stack([[C.crust, 6, 3], [C.goldL, 5, 2, -2], [C.gold, 6, 3], [C.milk, 7, 3, -3], [C.gold, 6, 3], [C.goldL, 5, 2, -2], [C.crust, 5, 3], [C.rose, 6, 3, -3]]),
    cannoli: () => [-46, 46, 40, on(42, at(0, -15, box(C.gold, -28, -13, 56, 26, 8) + l('M-14,-13Q-4,0 -14,13M8,-13Q18,0 8,13', C.crust, .55) + dots(C.crust, 1.8, -20, -4, 0, 5, 1, -7, 20, 4) + f(C.milk, 'M-27,-13C-42,-15 -36,-5 -41,0C-36,5 -42,15 -27,13Q-20,0 -27,-13M27,-13C42,-15 36,-5 41,0C36,5 42,15 27,13Q20,0 27,-13') + dots(C.leaf, 2, -34, -5, -33, 5, 34, -4, 33, 6)))],
    cake: () => cakeOf(C.cream, '#EBAE55', C.milk), chocake: () => cakeOf(C.choc, '#8A4A2B', C.cof, C.choc), sacher: () => cakeOf(C.choc, '#8A4A2B', C.tea, C.choc),
    blackforest: () => topped(66, cakeOf(C.milk, C.choc, C.milk, C.milk, cherry(0, -53))), opera: () => cakeOf(C.choc, '#C98544', C.esp, C.cream), cheesecake: () => stack([[C.crust, 7], [C.cream, 32], [C.crema, 6, 3]], 50),
    matchacake: () => stack([[C.crust, 7], [C.matchaL, 32], ['#5F8E2A', 6, 3]], 50), matchalava: () => [-36, 36, 44, on(35, f('#6E9C2E', 'M-24,0L-20,-32Q-19,-36 -14,-36H14Q19,-36 20,-32L24,0Z') + f(C.matchaL, 'M-10,-28Q0,-34 8,-27Q12,-12 26,-3Q30,0 24,0H-2Q-12,-14 -10,-28'))],
    princess: () => cakeOf('#A9D564', '#F4C877', C.milk, C.milk, at(0, -50, o(C.rose, 0, 0, 6) + o('#FFC3CE', 1, -1, 3))), shortcake: () => cakeOf(C.milk, '#F4C877', C.milk, C.milk, berry(0, -48) + dots(C.red, 3, -15, -16.5, 0, -16.5, 15, -16.5)),
    oliveoil: () => stack([['#F2B843', 34, 4], [C.crust, 6, 4]], 50), carrot: () => cakeOf(C.milk, '#D9803A', C.milk, C.milk), moussecake: () => [-36, 36, 48, on(35, f(C.milk, 'M-24,0V-20C-24,-46 24,-46 24,-20V0Z') + f(C.yolk, 'M-14,-8V-19C-14,-32 14,-32 14,-19V-8Z') + box(C.crust, -26, -7, 52, 7, 2))],
    napoleon: () => stack([[C.crust, 6], [C.milk, 8, 3, -2], [C.crust, 6], [C.milk, 8, 3, -2], [C.crust, 6], [C.milk, 4, 2]]), tiramisu: () => stack([['#C98544', 8], [C.milk, 9], ['#C98544', 8], [C.milk, 9], [C.cof, 5, 2]], 50),
    donut: () => ring('#F9C468'), pinkdonut: () => ring(C.rose, dots('#fff', 1.8, -14, -40, 0, -47, 13, -39, 18, -30, -18, -29)), mochi: () => [-36, 36, 62, on(34, [0, 1, 2, 3, 4, 5, 6, 7].map(i => o(i % 2 ? C.goldL : C.gold, Math.round(Math.cos(i * .785) * 19), Math.round(-28 + Math.sin(i * .785) * 19), 9)).join(''))],
    flan: () => puff(C.yolk), firni: () => puff(C.milk, '#F5B450'), paczki: () => puff('#D42E55'), bombolone: () => puff('#FFDC7C'),
    cookie: () => [-30, 30, 54, on(30, o(C.gold, 0, -23, 23) + dots(C.choc, 3.4, -10, -32, 5, -36, 13, -23, -2, -21, -13, -16, 6, -9))], pignoli: () => [-36, 36, 34, on(34, o(C.gold, -14, -9, 14, 9) + o(C.gold, 14, -9, 14, 9) + o(C.goldL, 0, -20, 14, 9) + dots(C.milk, 2.3, -5, -23, 3, -21, 7, -25, -18, -10, -10, -7, 12, -8, 20, -11))],
    linzer: () => [-36, 36, 56, on(35, o(C.crust, 5, -21, 22) + Array.from({ length: 16 }, (_, i) => o(C.gold, +(Math.cos(i * .3927) * 20 - 3).toFixed(1), +(-24 + Math.sin(i * .3927) * 20).toFixed(1), 4.4)).join('') + o(C.gold, -3, -24, 21) + o('#FFD23C', -3, -24, 8.5) + l('M-7,-25Q-6,-29 -2,-29', '#fff', .4) + dots('#fff', 1.7, -17, -28, -13, -13, -2, -39, 9, -34, 11, -18, -1, -10, -12, -36))],
    scone: () => [-36, 36, 52, on(35, f(C.crust, 'M-24,0Q-29,-12 -25,-20H25Q29,-12 24,0Z') + f(C.goldL, 'M-25,-14Q-28,-24 -18,-26H18Q28,-24 25,-14Q14,-10 6,-14Q-6,-18 -25,-14') + f(C.milk, 'M-20,-25C-22,-36 -10,-40 -4,-38C2,-48 16,-40 15,-35C22,-34 21,-27 20,-25Z') + f(C.red, 'M-11,-37C-8,-46 8,-48 11,-38C10,-32 6,-36 3,-31C0,-28 -4,-33 -11,-37'))],
    strudel: () => [-40, 40, 38, on(39, box(C.gold, -31, -30, 62, 30, 13) + box(C.goldL, -24, -24, 48, 18, 9) + dots('#FFF0B8', 4.4, -14, -17, -3, -13, 8, -18, 17, -13) + dots(C.choc, 2, -8, -11, 3, -20, 13, -11))],
    baklava: () => [-38, 38, 42, on(38, leaves(C.crust, C.matcha, 32) + dots(C.leaf, 2.4, -14, -33, -4, -34, 6, -33, 15, -34))], custardpie: () => [-38, 38, 42, on(38, leaves(C.crust, '#FFE08A', 32))], spanakopita: () => [-38, 38, 42, on(38, leaves(C.crust, C.leaf, 32))],
    babka: () => [-36, 36, 44, on(35, f(C.gold, 'M-27,0V-20C-27,-40 27,-40 27,-20V0Z') + l('M-18,-6C-14,-26 4,-24 0,-12S14,-2 18,-20', C.choc, .9))],
    sponge: () => [-26, 26, 62, f(C.goldL, 'M-20,-36C-26,-62 26,-62 20,-36Z') + f(C.crust, 'M-15,-52Q0,-64 15,-52Q0,-56 -15,-52') + f('#fff', 'M-22,-44L-13,0H13L22,-44L10,-38L0,-44L-10,-38Z') + l('M-22,-44L-13,-2H13L22,-44L10,-38L0,-44L-10,-38Z', C.china, .7)],
    pineapplebun: () => bunTop(C.goldL, l('M-22,-24L-6,-10M-14,-32L10,-10M0,-36L23,-16M22,-24L6,-10M14,-32L-10,-10M0,-36L-23,-16', C.crust, .4)),
    toast: (c = C.yolk) => [-36, 36, 52, on(35, box(C.crust, -26, -34, 52, 34, 5) + box(C.goldL, -21, -29, 42, 25, 3) + f(c, 'M-27,-34Q-26,-39 -18,-39H18Q27,-39 27,-33Q26,-20 21,-24Q17,-30 12,-26Q8,-14 3,-24Q-3,-32 -8,-27Q-14,-18 -18,-27Q-26,-24 -27,-34') + box(C.milk, -8, -46, 16, 8, 2, -6))],
    ovaltine: () => I.toast(C.cof), pancakes: () => stack([[C.crust, 5, 3], [C.goldL, 6, 3], [C.crust, 5, 3], [C.goldL, 6, 3], [C.crust, 5, 3], [C.goldL, 6, 3], [C.cream, 6, 2, -19]]), hodduk: () => stack([[C.crust, 6, 3], [C.goldL, 5, 2], [C.choc, 5, 2, -4], [C.goldL, 5, 2], [C.crust, 6, 3]], 56),
    brulee: () => [-34, 34, 34, cut(tub(31, 26, 28, 6), [[C.cream, 24, 0], [C.crust, 24, 18]])], sesame: () => [-34, 34, 34, cut(tub(31, 26, 28, 6), [['#8B8580', 24, 0], [C.crust, 24, 18]])],
    catcookie: () => [-32, 32, 54, on(32, f(C.gold, 'M-23,-18V-47L-11,-38Q0,-41 11,-38L23,-47V-18Q22,0 0,0Q-22,0 -23,-18') + dots(C.choc, 2.6, -9, -22, 9, -22) + l('M-4,-13Q0,-9 4,-13', C.choc, .5))],
    tteok: () => [-40, 40, 40, on(38, o('#FFB9C6', -17, -10, 14, 11) + o('#B8DB78', 17, -10, 14, 11) + o(C.cream, 0, -23, 14, 11))], chocolates: () => [-36, 36, 30, dots(C.choc, 8, -21, -18, 0, -18, 21, -18) + dots(C.cof, 4, -21, -21, 0, -21, 21, -21) + cut('M-33,-18V0H33V-18', [])],
    pastry: () => { const c = I.croissant(); return c; }, danish: () => [-36, 36, 34, on(36, f(C.gold, 'M-28,0Q-34,-20 -16,-20H16Q34,-20 28,0Z') + o('#E4405C', -7, -19, 11, 6) + o(C.milk, 9, -19, 11, 6) + l('M-22,-6H22', C.crust, .5))],
    // savoury
    sandwich: (m = '#F7C243', n = C.matcha) => [-40, 40, 52, on(39, box(C.crust, -29, -9, 58, 9, 3) + box(m, -28, -16, 56, 8, 1) + f(n, 'M-31,-16Q-26,-24 -20,-18Q-13,-25 -7,-18Q0,-25 7,-18Q13,-25 20,-18Q26,-24 31,-16Z') + box('#F2705B', -27, -26, 54, 6, 2) + f(C.gold, 'M-29,-25C-29,-46 29,-46 29,-25Z'))],
    grilled: () => stack([[C.crust, 5, 2], [C.goldL, 9, 1], [C.yolk, 8, 3, 2], [C.goldL, 9, 1], [C.crust, 5, 2]], 54), tamago: () => stack([[C.cream, 9, 2], ['#FFCF3D', 17, 3], [C.cream, 9, 2]], 50),
    onigiri: () => [-34, 34, 56, on(33, f('#FFEBC8', 'M-6,-45Q0,-51 6,-45L27,-10Q29,0 19,0H-19Q-29,0 -27,-10Z') + box(C.nori, -11, -20, 22, 20, 1))], kimbap: () => [-44, 44, 38, on(42, [-26, 0, 26].map((x, i) => o(C.nori, x, -14, 13.5) + o('#FFEBC8', x, -14, 10.5) + o([C.rose, C.yolk, C.rose][i], x - 2, -15, 4) + o(C.matcha, x + 3, -11, 3)).join(''))],
    empanada: () => [-38, 38, 38, on(37, f(C.crust, 'M-31,-4C-32,-42 32,-42 31,-4Q30,0 26,0H-26Q-30,0 -31,-4') + f(C.goldL, 'M-25,-6C-24,-34 24,-34 25,-6Z') + l('M-28,-4L-24,-7M-18,-3L-16,-7M-8,-3L-7,-7M3,-3V-7M13,-3L12,-7M23,-3L21,-7', C.crust, .5))], samosa: () => [-36, 36, 46, on(35, f(C.gold, 'M-28,-3L-3,-37Q0,-41 3,-37L28,-3Q28,0 25,0H-25Q-28,0 -28,-3') + f(C.goldL, 'M-17,-5L0,-29L17,-5Z') + dots(C.leaf, 2.4, -6, -9, 4, -13, 8, -8))],
    burek: () => [-38, 38, 50, on(37, o(C.gold, 0, -21, 29, 21) + l('M0,-21C5,-27 -10,-28 -9,-20C-8,-10 14,-10 14,-22C14,-36 -20,-36 -20,-20C-19,-4 6,-4 17,-9', C.crust, .7))], paodequeijo: () => [-38, 38, 42, on(37, dots(C.gold, 13, -16, -12, 16, -12) + o(C.goldL, 0, -23, 13) + dots(C.crust, 1.8, -20, -15, -12, -9, 18, -15, -4, -26, 5, -22))],
    simit: () => ring(C.crust, dots(C.milk, 1.7, -17, -34, -8, -44, 4, -46, 16, -38, 20, -28, -20, -26)), rice: () => [-44, 44, 48, on(43, f('#FFEBC8', 'M-14,0C-16,-36 26,-36 26,0Z') + o('#fff', -20, -10, 12, 10) + o(C.yolk, -20, -10, 5.5) + dots(C.leaf, 4, 30, -4, 27, -12) + o(C.red, 7, -26, 10, 5))],
    ricebox: () => [-38, 38, 48, f('#FFEBC8', 'M-28,-24C-24,-46 20,-46 28,-24Z') + f(C.gold, 'M-20,-32Q-4,-50 18,-32Q4,-24 -20,-32') + cut(tub(32, 25, 28, 4), [['#FFEBC8', 26, 0]])], wrap: () => [-40, 40, 40, on(39, at(0, -15, box(C.cream, -30, -13, 60, 26, 9) + o(C.crust, 24, 0, 9, 13) + o(C.yolk, 24, -3, 6, 6) + o(C.matcha, 24, 6, 5, 4) + dots(C.gold, 2.4, -18, -4, -6, 4, 5, -6)))],
    meatballs: () => [-42, 42, 44, dots(C.crust, 12, -17, -26, 17, -26) + o(C.cof, 0, -33, 12) + cut(bowl(38, 26, .4), [['#E9B777', 20, 0]])], avotoast: () => [-42, 42, 34, on(41, box(C.crust, -32, -10, 64, 10, 3) + f(C.matcha, 'M-31,-9Q-28,-20 -14,-18Q0,-24 14,-18Q28,-20 31,-9Z') + dots('#fff', 2.8, -16, -19, 2, -21, 18, -18) + dots(C.red, 1.9, -8, -17, 10, -20, -22, -15))],
    baguette: () => [-52, 52, 34, on(48, at(0, -13, box(C.gold, -46, -11, 92, 22, 11) + l('M-30,6L-20,-6M-12,6L-2,-6M6,6L16,-6M24,6L34,-6', C.crust, .7)))], sabaya: () => [-38, 38, 42, on(38, leaves(C.crust, '', 28) + f(C.yolk, 'M-29,-26Q-29,-33 -20,-33H20Q29,-33 29,-26Q26,-14 21,-24Q14,-28 9,-20Q4,-10 -1,-22Q-10,-30 -15,-22Q-22,-16 -29,-26'))],
    // company: what else is in the room
    books: () => [-24, 26, 62, book(C.red, -22, 13, 56) + book(C.yolk, -8, 11, 46) + book(C.leaf, 4, 13, 60, 7)], game: () => [-34, 30, 56, at(-14, 0, box(C.red, -16, -33, 32, 32, 6) + dots('#fff', 3, -8, -25, 8, -25, 0, -17, -8, -9, 8, -9)) + at(16, 0, o(C.leaf, 0, -39, 8.5) + f(C.leaf, 'M-5,-33C-12,-30 -16,-26 -15,-22C-13,-19 -8,-21 -7,-20C-8,-12 -12,-6 -12,-2Q-12,0 -9,0H-3Q-2,-7 0,-8Q2,-7 3,0H9Q12,0 12,-2C12,-6 8,-12 7,-20C8,-21 13,-19 15,-22C16,-26 12,-30 5,-33Z'))],
    cat: () => [-26, 30, 60, l('M16,-4C32,-4 30,-22 24,-28', '#F08A24', 1.6) + f('#F08A24', 'M-17,0C-20,-18 -14,-28 -14,-30V-56L-5,-49H7L16,-56V-34Q16,-30 13,-27C22,-16 20,0 18,0Z') + f(C.milk, 'M-6,0C-7,-16 9,-16 8,0Z') + dots(C.esp, 2.4, -5, -39, 7, -39) + l('M-2,-33Q1,-30 4,-33', C.esp, .5)], dog: () => [-26, 30, 58, l('M17,-6Q30,-10 28,-24', C.crust, 1.6) + f(C.gold, 'M-15,0V-28C-20,-54 18,-60 17,-30C22,-20 20,0 18,0Z') + f(C.crust, 'M-15,-46Q-26,-42 -22,-24Q-12,-24 -11,-44M15,-46Q26,-42 22,-24Q13,-24 11,-45') + dots(C.esp, 2.4, -5, -38, 6, -38) + o(C.esp, .5, -30, 4, 3)],
    plant: () => [-28, 28, 78, l('M0,-24V-58M0,-34Q-10,-38 -14,-46M0,-38Q12,-42 15,-52', C.leaf, .8) + f(C.leaf, 'M0,-78Q14,-64 0,-50Q-14,-64 0,-78M-11,-41Q-30,-40 -28,-60Q-12,-58 -11,-41M12,-47Q12,-66 28,-68Q32,-50 12,-47') + cut(tub(19, 14, 28, 4), [['#8A4A2B', 23, 0]])], flowers: () => [-28, 28, 84, l('M0,-20L-14,-54M0,-20V-62M0,-20L15,-52', C.leaf, .8) + [[-15, -60, C.rose], [15, -58, C.yolk], [0, -72, C.red]].map(([x, y, c]) => [0, 1, 2, 3, 4].map(i => o(c, +(x + Math.cos(i * 1.257) * 6).toFixed(1), +(y + Math.sin(i * 1.257) * 6).toFixed(1), 5)).join('') + o('#fff', x, y, 3.4)).join('') + cut('M-9,-40C-6,-28 -17,-20 -15,-8Q-14,0 -7,0H7Q14,0 15,-8C17,-20 6,-28 9,-40', [[C.ice, 26, 0]], C.glass)],
    record: () => [-30, 30, 58, o('#2B1A16', 0, -29, 29) + `<circle cx="0" cy="-29" r="22" fill="none" stroke="#6B4A40" stroke-width="1.4"/><circle cx="0" cy="-29" r="17" fill="none" stroke="#6B4A40" stroke-width="1.4"/>` + o(C.red, 0, -29, 10) + o('#fff', 0, -29, 2.4)], brushes: () => [-22, 24, 78, l('M-6,-20L-13,-58M3,-20V-66M9,-20L18,-56', C.crust, .8) + f(C.rose, 'M-18,-56L-9,-58Q-10,-72 -18,-74Q-21,-66 -18,-56') + f(C.yolk, 'M-2,-62H8Q9,-74 3,-80Q-3,-74 -2,-62') + f(C.leaf, 'M13,-54L22,-52Q28,-62 24,-70Q15,-66 13,-54') + cut(tub(17, 17, 34, 5), [[C.ice, 24, 0]], C.glass)],
    // only for the vibe row and the empty states
    laptop: () => [-40, 40, 46, box(C.ice, -27, -42, 54, 36, 3) + l('M-28,-7V-39Q-28,-43 -24,-43H24Q28,-43 28,-39V-7M-37,-2.5H37') + l('M-14,-28H8M-14,-19H-1', C.china, .7)], parasol: () => [-44, 44, 104, l('M0,-96V-2') + f(C.red, 'M-42,-68C-38,-108 38,-108 42,-68Z') + f('#fff', 'M-20,-68C-18,-92 -8,-98 0,-98C-4,-88 -6,-78 -6,-68ZM20,-68C18,-92 8,-98 0,-98C4,-88 6,-78 6,-68Z') + at(24, 0, cut(tub(12, 9, 34, 4), [[C.yolk, 27, 0]], C.glass)) + l('M-20,-2.5H40')],
    heartmug: () => [-29, 50, 58, ear(27, 54) + cut(tub(27, 26, 54, 9), [['#fff', 54, 0], [C.cof, 46, 34]], C.china, f(C.red, 'M0,-7C-22,-20 -10,-32 0,-23C10,-32 22,-20 0,-7'))],
    empty: () => cup(32, 44, []), emptyglass: () => [-27, 27, 80, cut(tub(25, 19, 74, 8), [], C.glass)]
  };
  // [drawing, words in the order that allow it, food?]
  const WORDS = [['phin', 'egg cream vietnamese coffee|vietnamese coffee|phin-brewed coffee|ca phe sua da'], ['pandan', 'pandan (coconut )?latte'], ['orangecoffee', 'bumblebee'], ['matchacake', 'matcha basque cheesecake', 1], ['matchalava', 'matcha lava cake', 1], ['gelato', 'matcha gelato flight'],
    ['bingsoo', '(sesame or )?matcha (strawberry )?bingsoo'], ['snow', 'bowl of shaved snow|patbingsu'], ['tonic', 'matcha tonic'], ['matchalatte', 'iced matcha latte|matcha latte'], ['matcha', 'matcha( flight| tea)?'], ['hojicha', 'hojicha latte'], ['gaiwan', 'taiwanese (high-mountain )?oolong'],
    ['milktea', 'hong kong milk tea|shaken ovaltine'], ['boba', 'bubble tea'], ['pinkchai', 'afghan pink chai'], ['chai', '(orange blossom|kashmiri( butter)?|desi)? ?chai'], ['teapot', 'pots? of tea|pot of [a-z\' ]*blend|afternoon tea|earl grey|loose-leaf tea|jujube tea|teas'], ['hibiscus', 'hibiscus vanilla tea'],
    ['turkish', 'turkish coffee'], ['dallah', '(pour-over )?yemeni coffee|yafai \\(cardamom espresso\\)|spiced moroccan coffee'], ['moka', 'sicilia moka'], ['siphon', 'siphon coffee'], ['pourover', 'pour-over|filter coffee|single-origin (nicaraguan )?coffee'], ['nitro', 'nitro cold brew'], ['coldbrew', '(kyoto-style |chicory-and-maple )?cold brew'],
    ['drip', '(pay-what-you-can |house-roasted )?drip coffee|mud coffee'], ['freddo', 'freddo cappuccino|greek frappe'], ['einspanner', 'einspänner|viennese cappuccino'], ['cappuccino', 'cappuccino'], ['cortado', 'cortado'], ['flatwhite', 'flat white'], ['mocha', 'pistachio (white mocha )?latte'], ['dark', 'matte black latte'], ['icedlatte', 'iced latte'],
    ['olla', 'café de olla latte'], ['dalgona', 'whipped coffee'], ['latte', 'latte|café con leche|café crème|espresso with milk'], ['espresso', 'espresso'], ['ginger', 'ginger juice'], ['sorrel', 'sorrel drink'], ['lemonade', 'limonata'], ['roselemon', 'rose lemonade'], ['affogato', 'affogato'], ['eggcream', 'egg cream'], ['sundae', 'sundae'],
    ['blackforest', 'black forest cake', 1], ['princess', 'princess cake', 1], ['shortcake', 'strawberry shortcake', 1], ['napoleon', 'berry napoleon', 1], ['chocake', 'chocolate mousse cake', 1], ['moussecake', 'the corn|lysee mousse cake|raffaello cake', 1], ['sacher', 'sachertorte', 1], ['opera', 'opera cake', 1], ['oliveoil', 'olive oil cake', 1], ['carrot', 'carrot cake', 1],
    ['cheesecake', 'baklava cheesecake|sernik( \\(cheesecake\\))?', 1], ['sponge', 'sponge cake', 1], ['tiramisu', 'tiramisu', 1], ['pistachio', 'pistachio croissant', 1], ['croissant', '(ham-and-cheese |almond |hand-rolled |seasonal )?croissant|a (fresh |local )?pastry|vegan pastry|pastry and coffee', 1], ['cannoli', 'cannoli|italian pastries', 1], ['cardamom', 'cardamom bun|kanelbulle', 1], ['kouign', '(dka )?kouign amann', 1], ['cronut', 'cronut', 1],
    ['flan', 'leche flan donut', 1], ['firni', 'cardamom doughnut', 1], ['mochi', 'mochi donut', 1], ['donut', 'honey dip doughnut', 1], ['pinkdonut', 'doughnut flavors', 1], ['paczki', 'paczki', 1], ['bombolone', 'bombolone', 1], ['linzer', 'pineapple linzer', 1], ['cookie', 'cookie', 1], ['pignoli', 'pignoli cookies|rainbow cookies', 1], ['scone', 'scones?', 1],
    ['strudel', '(apple )?strudel', 1], ['baklava', '(pistachio )?baklava', 1], ['custardpie', 'bougatsa', 1], ['sesame', 'black sesame creme brulee', 1], ['brulee', '(?<!plantain )creme brulee', 1], ['ovaltine', 'ovaltine french toast', 1], ['toast', 'golden lava french toast', 1], ['pineapplebun', 'pineapple bun', 1], ['pancakes', 'pancakes|hot cakes', 1], ['hodduk', 'hodduk', 1], ['catcookie', 'cat-shaped baked goods', 1], ['tteok', 'tteok', 1], ['chocolates', 'chocolates', 1],
    ['tamago', 'tamago sando', 1], ['onigiri', 'onigiri', 1], ['kimbap', 'kimbap', 1], ['sandwich', 'egg (and cheese )?sandwich|breakfast sandwich|open-faced sandwich|vegan sandwich|a sandwich|pancake bec', 1], ['grilled', 'grilled cheese', 1], ['empanada', '(beef |baked )?empanada|corn arepa', 1], ['samosa', 'samosa', 1], ['burek', 'potato borek|burek', 1], ['paodequeijo', 'pão de queijo', 1], ['rice', 'nasi lemak', 1], ['ricebox', 'chicken rice box', 1], ['wrap', 'cheese wrap|injera wrap', 1],
    ['meatballs', 'swedish meatballs', 1], ['avotoast', 'avocado toast', 1], ['baguette', 'baguette', 1], ['sabaya', 'sabaya', 1], ['cider', 'cider'], ['coffee', 'coffee|a cup of'], ['teapot', 'tea']].map(([k, w, food]) => [k, new RegExp('(?<![a-zà-ÿ])(?:' + w + ')(?![a-zà-ÿ])', 'i'), food]);
  const COMPANY = { books: 'books', games: 'game', animals: 'cat', plants: 'flowers', music: 'record', art: 'brushes' };
  const FALLBACK = { mideast: 'dallah', mediterranean: 'turkish', japanese: 'matcha', tea: 'teapot', animals: 'cat', games: 'game', art: 'brushes', books: 'books', plants: 'plant', music: 'record' };
  const picked = new Map();
  // the drawings a cafe has earned: at most two, taken from its order text, then its categories
  function pick(c) {
    if (picked.has(c.id)) return picked.get(c.id);
    if (c.city) return ['empty'];
    const text = c.order || '', hits = [];
    for (const [k, re, food] of WORDS) { const m = re.exec(text); if (m && m[0].trim()) { const a = m.index, b = a + m[0].length; if (!hits.some(x => a < x.b && b > x.a)) hits.push({ k, a, b, food }); } }
    hits.sort((x, y) => x.a - y.a);
    let main = hits[0], out = main ? [main.k] : [];
    let mate = c.cats.map(k => COMPANY[k]).find(Boolean); if (mate === 'cat' && /dog|woof/i.test(c.order + c.name)) mate = 'dog'; if (mate === 'flowers' && !/flor|flower|bouquet|arrangement|bloom/i.test(c.order + c.known)) mate = 'plant';
    const second = hits.find(x => x !== main && !!x.food !== !!(main && main.food));
    if (mate && COMPANY[c.cats[0]]) out.push(mate); else if (second) out.push(second.k); else if (mate && out.length) out.push(mate);
    if (!out.length) out = [FALLBACK[c.cats[0]] || 'drip'];
    // plain coffee: a mug where you sit down for a while, New York's blue paper cup anywhere else
    out = [...new Set(out)].map(k => k === 'coffee' ? (['books', 'music', 'games', 'art', 'animals', 'oldschool', 'easteuro'].some(x => c.cats.includes(x)) ? 'mug' : 'drip') : k); picked.set(c.id, out); return out;
  }
  const TONE = {}, DOT = {};
  const tone = (t, dot, s) => s.split(' ').forEach(k => { TONE[k] = t; DOT[k] = dot; });
  tone('crema', '#8A4420', 'espresso cappuccino latte flatwhite cortado mocha dark pourover drip mug olla moka turkish einspanner heartmug laptop siphon books record game');
  tone('none', '#9FC0EE', 'empty'); tone('ice', '#4A2013', 'coldbrew nitro icedlatte freddo dalgona phin eggcream'); tone('ice', '#5EA4E8', 'bingsoo snow affogato sundae meatballs onigiri tamago kimbap ricebox rice');
  tone('leaf', '#6FA82B', 'matcha matchalatte pandan tonic gelato matchacake matchalava plant avotoast princess'); tone('peach', '#F0932B', 'teapot gaiwan milktea boba chai dallah hojicha ginger orangecoffee lemonade cat dog cider');
  tone('rose', '#F2668A', 'pinkchai sorrel roselemon hibiscus wine flowers parasol brushes');
  const toneOf = c => TONE[pick(c)[0]] || 'rose', dotOf = c => DOT[pick(c)[0]] || '#F2A33A';
  // a picture of one or two drawings standing on the bottom edge of a w x h frame
  function pic(keys, { w = 200, h = 120, line = 5, max = 1.55, pad = 4, tight = false } = {}) {
    sw = line; let parts = keys.map(k => I[k]()), gap = 8;
    const wide = p => p.reduce((s, x) => s + x[1] - x[0], gap * (p.length - 1)); const s = Math.min(max, (w - 2 * pad) / wide(parts), (h - pad) / Math.max(...parts.map(p => p[2])));
    if (tight) h = Math.ceil(Math.max(...parts.map(p => p[2])) * s) + pad;
    sw = line / s; parts = keys.map(k => I[k]()); let x = (w / s - wide(parts)) / 2, out = '';
    for (const p of parts) { out += at(+(x - p[0]).toFixed(2), 0, p[3]); x += p[1] - p[0] + gap; }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g transform="translate(0 ${h}) scale(${+s.toFixed(4)})">${out}</g></svg>`;
  }
  return { C, I, pic, pick, toneOf, dotOf };
})();

/* ------------------------------------------------------------------ 2. THE SITE */
(() => {
  'use strict';
  const $ = s => document.querySelector(s), { pic, pick, toneOf, dotOf } = Draw;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), wide = matchMedia('(min-width: 900px)');
  const S = { view: 'shelf', list: false, q: '', boro: '', mood: '', cats: new Set(), feats: new Set(), from: null, id: '', rest: false, lucky: false, cityMax: 12 };
  // h('p', {class: 'x', onclick: f}, 'text', node). Text is always text, never markup
  function h(tag, props, ...kids) { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) if (k.startsWith('aria-')) e.setAttribute(k, v); else if (v != null && v !== false) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v === true ? '' : v);
    e.append(...kids.flat(Infinity).filter(k => k != null && k !== false)); return e; }
  const raw = s => { const t = document.createElement('template'); t.innerHTML = s; return t.content.firstChild; }; // only for drawings made here
  const icon = id => raw(`<svg class="ic" aria-hidden="true"><use href="#i-${id}"/></svg>`);
  const link = u => /^https?:\/\//.test(u || '') ? u : null;
  const art = (c, o) => h('span', { class: 'art' }, raw(pic(pick(c), o)));
  // the short form of an order: its first clause, untouched otherwise
  const hook = c => { if (!c.order) return Core.LABEL(c.cats[0]); let s = c.order.split(/;| \(|: (?=pot|cold)/)[0];
    if (!s.includes(' ') && c.order[s.length + 1] === '(') s = c.order.slice(0, c.order.indexOf(')') + 1); // one unfamiliar word keeps its explanation
    return s.length > 44 ? s.split(/, (?=or |plus |with |then |the |something |sized )/)[0] : s; };
  const score = c => c.score ? h('span', { class: 'score', title: 'Average score' }, icon('star'), c.score.toFixed(1)) : null;
  const away = c => S.from ? Core.fmtMiles(Core.miles(S.from, c)) : '';
  const area = c => [away(c), c.hood || c.boro].filter(Boolean).join(' · ');
  const moodPicks = () => (Core.MOODS.find(m => m[0] === S.mood) || [0, []])[1];
  const MOOD_ART = { 'Serious coffee': ['pourover', 'crema'], 'Tea & matcha': ['matcha', 'leaf'], 'Sweet tooth': ['shortcake', 'rose'], 'Old New York': ['cappuccino', 'crema'], 'Travel by cup': ['dallah', 'peach'], 'Something to do': ['game', 'crema'], 'Night owl': ['wine', 'rose'], 'Laptop day': ['laptop', 'ice'], 'Sit outside': ['parasol', 'rose'], 'Good cause': ['heartmug', 'peach'] };

  /* what is showing */
  const TEA = new Set('matcha matchalatte matchacake matchalava gelato tonic hojicha teapot gaiwan milktea boba chai pinkchai'.split(' '));
  function results() {
    let r = Core.find({ q: S.q, boro: S.boro, picks: moodPicks(), only: S.view === 'saved' ? Core.saved.all : null, from: S.from });
    if (S.cats.size) r = r.filter(c => c.cats.some(k => S.cats.has(k)));
    if (S.feats.size) r = r.filter(c => [...S.feats].every(k => c.feat.includes(k)));
    if (S.mood === 'Tea & matcha') { const w = new Map(r.map(c => [c, Core.match(c, moodPicks()).points + (pick(c).some(k => TEA.has(k)) ? 3 : 0)])); r.sort((a, b) => w.get(b) - w.get(a)); }
    if (S.from) r.sort((a, b) => Core.miles(S.from, a) - Core.miles(S.from, b));
    return r;
  }
  const cityHits = () => S.view === 'saved' ? CITY.filter(c => Core.saved.has(c.id)) : S.q.trim().length > 1 && S.view !== 'saved' && !S.cats.size && !S.feats.size && !S.mood ? Core.find({ q: S.q, boro: S.boro, from: S.from, city: true }) : [];

  function heart(c) { const on = Core.saved.has(c.id);
    return h('button', { class: 'heart', 'data-save': c.id, 'aria-pressed': on, 'aria-label': (on ? 'Remove ' : 'Save ') + c.name, onclick: e => { e.stopPropagation(); save(c); } }, icon('heart')); }
  function cafe(c, o = {}) {
    const hits = !o.plain && moodPicks().length > 1 ? Core.match(c, moodPicks()).hits.map(Core.LABEL).slice(0, 1) : [];
    const why = hits.length ? h('span', { class: 'why', 'data-tone': MOOD_ART[S.mood][1] }, hits.join(', ')) : null;
    const txt = o.row ? h('span', { class: 'txt' }, h('span', { class: 'who' }, c.name), h('span', { class: 'where' }, area(c), c.city ? null : h('span', { class: 'also' }, ' · ' + hook(c))), why)
      : h('span', { class: 'txt' }, h('span', { class: 'hook' }, hook(c)), h('span', { class: 'who' }, c.name, ' ', score(c)), h('span', { class: 'where' }, o.miles || area(c)), why);
    return h('div', { class: 'cafe' + (o.first ? ' first' : ''), 'data-id': c.id, onmouseenter: () => Map_.hover(c.id), onmouseleave: () => Map_.hover('') },
      h('button', { class: 'open', onclick: e => open(c.id, e.currentTarget) }, art(c, o.row ? { w: 84, h: 72, line: 5, pad: 2 } : o.peek ? { w: 124, h: 104, line: 5, pad: 3 } : { tight: o.first }), txt, o.row ? score(c) : null), heart(c));
  }
  let shown = [], others = []; const count = (n, w = 'cafe') => n.toLocaleString('en') + ' ' + w + (n === 1 ? '' : 's');
  function render(fresh = true) {
    shown = results(); const more = others = cityHits(), box = $('#results'), saved = S.view === 'saved';
    document.body.dataset.view = S.view; document.body.classList.toggle('searching', !!S.q.trim()); $('#clear').hidden = !S.q; $('#aslist').setAttribute('aria-pressed', S.list); 
    for (const b of document.querySelectorAll('#bar [data-go]')) b.toggleAttribute('aria-current', b.dataset.go === S.view), b.dataset.go === S.view && b.setAttribute('aria-current', 'page');
    for (const b of $('#vibes').children) b.setAttribute('aria-pressed', b.dataset.mood === S.mood);
    $('#aslist').hidden = !shown.length; $('#near').hidden = !!S.from || !(shown.length || more.length);
    const found = shown.length ? count(shown.length) : more.length ? count(more.length, 'coffee shop') : 'No match';
    $('#count').replaceChildren(h('b', {}, saved ? 'Saved' : found), saved ? (shown.length + more.length ? ', ' + count(shown.length + more.length) : '') : !shown.length ? '' : S.from ? ', nearest first' : S.mood ? ', best match first' : ', best first');
    $('#mcount').textContent = found;
    tokens();
    const kids = [];
    if (shown.length) kids.push(h('div', { class: S.list ? 'list' : 'shelf' + (fresh ? ' fresh' : '') }, shown.map((c, i) => cafe(c, { row: S.list, first: !S.list && !i }))));
    else if (saved && !Core.saved.all.size) kids.push(none('Nothing saved yet', 'Tap the heart beside any cafe and it waits for you here.', [['Browse the shelf', () => go('shelf')]]));
    else if (!more.length) kids.push(none(S.q ? 'No cafe matches “' + S.q.trim() + '”' : 'No cafe has all of that', S.q ? 'Try a drink, a neighborhood or a street.' : 'Switch something off to see more.', undo()));
    if (more.length) kids.push(h('h3', { class: 'sub' }, shown.length || saved ? 'Other coffee shops' : 'Not on our shelf, but in the city'), h('p', {}, 'From the city’s licence list: name and address only.'),
      h('div', { class: 'list' }, more.slice(0, S.cityMax).map(c => cafe({ ...c, hood: c.addr + ', ' + c.boro }, { row: true, plain: true }))), more.length > S.cityMax ? h('button', { class: 'btn more', onclick: () => { S.cityMax += 40; render(false); } }, 'Show more of ' + more.length) : null);
    box.replaceChildren(...kids.filter(Boolean)); placeHearts(); Map_.show();
  }
  // the heart sits level with the first line of text, just under the shelf
  function placeHearts() { for (const s of document.querySelectorAll('.shelf')) { for (const k of ['.cafe.first', '.cafe:not(.first)']) { const a = s.querySelector(k + ' .art'); if (a) s.querySelectorAll(k).forEach(e => e.style.setProperty('--arth', a.offsetHeight + 'px')); } } }
  const none = (t, p, acts, d = 'empty') => h('div', { class: 'none' }, raw(pic([d])), h('h3', {}, t), h('p', {}, p), acts.map(([l, f]) => h('button', { class: 'btn', onclick: f }, l)));
  let vibesGone = false; new IntersectionObserver(e => { vibesGone = !e[0].isIntersecting; tokens(); }).observe($('#vibes'));
  const on = all => [S.mood && (all || vibesGone) && [S.mood, () => { S.mood = ''; }, MOOD_ART[S.mood][1]], S.boro && [S.boro, () => { S.boro = ''; }], ...[...S.cats].map(k => [Core.LABEL(k), () => S.cats.delete(k)]), ...[...S.feats].map(k => [Core.LABEL(k), () => S.feats.delete(k)]), S.from && ['Near ' + S.from.label, () => { S.from = null; Map_.here(); }]].filter(Boolean);
  function undo() { const l = on(true).filter(x => !x[0].startsWith('Near')).map(([t, f]) => ['Remove ' + t, () => { f(); render(); }]); if (S.q) l.unshift(['Clear search', clearQ]); if (S.view === 'saved') l.push(['Browse the shelf', () => go('shelf')]); return l; }
  function tokens() { $('#tokens').replaceChildren(...on(S.view === 'saved').map(([t, f, tone]) => h('button', { 'data-tone': tone || 'crema', 'aria-label': 'Remove ' + t, onclick: () => { f(); render(); Map_.fit(); } }, t, icon('x')))); }
  function clearQ() { S.q = $('#q').value = ''; render(); Map_.fit(); }

  function save(c) {
    const now = Core.saved.toggle(c.id);
    for (const b of document.querySelectorAll(`[data-save="${CSS.escape(c.id)}"]`)) { b.setAttribute('aria-pressed', now); b.setAttribute('aria-label', (now ? 'Remove ' : 'Save ') + c.name); b.classList.toggle('pop', now); if (b.classList.contains('btn')) { b.classList.toggle('saved', now); b.lastChild.textContent = now ? 'Saved' : 'Save'; } }
    Map_.show(); if (S.view === 'saved' && !now) { const y = $('#pane').scrollTop; render(false); $('#pane').scrollTop = y; toast(c.name + ' removed', 'Undo', () => { Core.saved.toggle(c.id); render(false); }); }
  }
  let toastT; function toast(text, label, f, stay) { const t = $('#toast'); t.replaceChildren(h('span', {}, text), ...(label ? [h('button', { class: 'btn', onclick: () => { t.hidden = true; f(); } }, label)] : [])); t.hidden = false; clearTimeout(toastT); if (!stay) toastT = setTimeout(() => { t.hidden = true; }, 6000); }

  /* one cafe */
  const via = r => { const w = /wanderlog|mapquest/i.exec(r.url || ''); return w ? ' via ' + { wanderlog: 'Wanderlog', mapquest: 'MapQuest' }[w[0].toLowerCase()] : ''; };
  function photo(p, c, near) { const im = h('img', { src: link(p.src), alt: near ? 'A street near ' + c.name : c.name, loading: 'lazy' }); const f = h('figure', {}, im, h('figcaption', {}, near ? '' : 'Photo: ', h('a', { href: link(p.page), target: '_blank', rel: 'noopener' }, p.credit))); im.onerror = () => { const g = f.closest('section'); f.remove(); if (g && !g.querySelector('figure')) g.remove(); }; return f; }
  function detail(c) {
    const L = Core.links(c), saved = Core.saved.has(c.id), st = Core.station(c), own = (c.photos && c.photos.own) || [], near = (c.photos && c.photos.near) || [], likes = Core.likes(c).slice(0, 3), skips = Core.skips(c);
    const fact = (k, ...v) => [h('dt', {}, k), h('dd', {}, ...v)];
    const out = (href, t) => link(href) ? h('a', { class: 'btn', href, target: '_blank', rel: 'noopener' }, t, icon('out')) : null;
    return [h('header', { class: 'hero', 'data-tone': toneOf(c) },
      h('nav', {}, h('button', { class: 'btn', id: 'back', onclick: back }, icon('back'), S.view === 'map' && !wide.matches ? 'Map' : S.view === 'saved' ? 'Saved' : 'Shelf'), S.lucky ? h('button', { class: 'btn', onclick: () => lucky(true) }, icon('cloche'), 'Another') : null),
      art(c, { tight: true }), h('p', { class: 'hook' }, c.city ? null : h('small', {}, 'Order'), c.city ? 'We do not know what to order here yet' : c.order || Core.LABEL(c.cats[0]))),
    h('div', { class: 'body' },
      h('div', {}, h('h2', {}, c.name), h('p', { class: 'meta' }, score(c), c.score ? ' · ' : '', [c.hood || c.boro, c.hood && c.hood !== c.boro && c.boro].filter(Boolean).join(', '), c.score || c.city ? '' : ' · no score yet', S.from ? ' · ' + away(c) : '')),
      h('div', { class: 'acts' }, h('a', { class: 'btn main', href: L.directions, target: '_blank', rel: 'noopener' }, icon('near'), 'Directions'), h('button', { class: 'btn' + (saved ? ' saved' : ''), 'data-save': c.id, 'aria-pressed': saved, onclick: () => save(c) }, icon('heart'), saved ? 'Saved' : 'Save')),
      h('p', { class: 'known' }, c.known || 'This one comes from the city’s licence list. We have only its address' + (c.grade ? ' and health grade, ' + c.grade : '') + '.'),
      own.length ? h('section', { class: 'pics' }, own.slice(0, 4).map(p => photo(p, c))) : null,
      h('div', { class: 'two' },
        likes.length ? h('section', {}, h('h3', {}, 'Go if'), h('ul', { class: 'fit' }, likes.map(t => h('li', {}, icon('check'), t)), skips.map(t => h('li', { class: 'no' }, icon('x'), 'Skip it if ' + t)))) : null,
        h('section', {}, h('h3', {}, 'Getting there'), h('dl', { class: 'facts' }, fact('Address', c.addr + ', ' + c.boro + ' ' + (c.zip || '')), st ? fact('Subway', st.name + ', ' + st.walk + ' min walk') : null, c.since ? fact('Open since', String(c.since)) : null, c.feat.length ? fact('Good to know', c.feat.map(Core.LABEL).join(', ')) : null))),
      h('section', { class: 'links' }, out(c.web, 'Website'), out(L.google, 'Hours and photos on Google Maps')),
      c.city || !c.reviews.length ? null : h('section', {}, h('h3', {}, 'Scores'), h('ul', { class: 'src' }, c.reviews.map(r => h('li', {}, h('a', { href: link(r.url), target: '_blank', rel: 'noopener' }, h('b', {}, r.of === 5 ? r.score.toFixed(1) : String(r.score)), h('span', {}, (r.of === 5 ? '' : 'out of ' + r.of + ' on ') + r.site + via(r) + (r.count ? ', ' + r.count.toLocaleString('en') + ' reviews' : '')), icon('out')))))),
      near.length && !own.length ? h('section', {}, h('h3', {}, 'The street outside'), h('p', { class: 'fine', style: 'margin-bottom:10px' }, 'Taken nearby. These do not show the cafe.'), h('div', { class: 'pics near' }, near.slice(0, 3).map(p => photo(p, c, true)))) : null,
      h('section', { class: 'kin' }, h('h3', {}, 'Close by'), h('div', { class: 'shelf' }, Core.nearby(c).map(n => cafe(n.cafe, { plain: true, miles: Core.fmtMiles(n.miles) + ' away' })))))];
  }
  // the drink travels between its place on the shelf and the top of the page
  function travel(from, el) { if (!from || !el || calm.matches || !from.width) return; const b = el.getBoundingClientRect(); if (!b.width) return;
    el.animate([{ transform: `translate(${from.left + from.width / 2 - b.left - b.width / 2}px, ${from.bottom - b.bottom}px) scale(${from.width / b.width})` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.25,1)' }); }
  function draw(id, fromRect) {
    const d = $('#detail'), c = Core.byId[id], was = S.id; S.id = c ? id : '';
    document.body.classList.toggle('reading', !!c); $('#pane').inert = !!c; $('#top').inert = !!c; $('#bar').inert = !!c; $('#mapbox').inert = !!c && !wide.matches;
    if (c) { d.replaceChildren(...detail(c)); d.hidden = false; d.scrollTop = 0; d.classList.remove('pour'); void d.offsetWidth; d.classList.add('pour'); d.setAttribute('aria-label', c.name); placeHearts(); travel(fromRect, d.querySelector('.hero svg:not(.ic)')); d.focus({ preventScroll: true }); }
    else if (!d.hidden) { const r = d.querySelector('.hero .art svg')?.getBoundingClientRect(); d.hidden = true; d.replaceChildren(); const card = document.querySelector(`#results .cafe[data-id="${CSS.escape(was)}"]`);
      if (card) { const e = card.querySelector('.art svg'); if (!S.list && r && r.bottom > 0) travel(r, e); card.querySelector('.open').focus({ preventScroll: true }); } }
    Map_.select();
  }
  function open(id, el) { const r = el && el.querySelector && el.querySelector('.art svg')?.getBoundingClientRect(); S.lucky = false; push(id); draw(id, r); }
  function lucky(again) { const pool = (shown.length ? shown : CAFES).filter(c => c.id !== S.id), c = pool[Math.floor(Math.random() * pool.length)]; if (!c) return; S.lucky = true; again === true ? history.replaceState({ id: c.id, view: S.view, deep: history.state?.deep }, '', '#' + c.id) : push(c.id); draw(c.id); }
  /* going back always returns to where you were */
  const push = (id, view = S.view) => history.pushState({ id, view, deep: true }, '', id ? '#' + id : location.pathname);
  function back() { if (history.state && history.state.deep) history.back(); else { history.replaceState({ id: '', view: S.view }, '', location.pathname); draw(''); } }
  addEventListener('popstate', e => { const st = e.state || { id: decodeURIComponent(location.hash.slice(1)), view: 'shelf' }; if (st.view !== S.view) { S.view = st.view; render(false); Map_.shown(); } if ((st.id || '') !== S.id) draw(st.id); });
  function go(view) { if (view === S.view) { $('#pane').scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; } S.view = view; push('', view); if (S.id) draw(''); render(view !== 'map'); $('#pane').scrollTop = 0; seeVibe(); Map_.shown(); if (view === 'saved') Map_.fit(); }
  function mood(m) { S.mood = S.mood === m ? '' : m; render(); Map_.fit(true); seeVibe(calm.matches ? 'auto' : 'smooth'); }
  function seeVibe(behavior = 'auto') { const v = $('#vibes'), b = v.querySelector('[aria-pressed=true]'); if (b) v.scrollTo({ left: b.offsetLeft - v.offsetLeft - (v.clientWidth - b.offsetWidth) / 2, behavior }); }

  /* near me, or near any spot */
  function near(place) { S.from = place; render(); Map_.here(); Map_.fit(); }
  function locate() {
    const no = () => toast('We cannot see where you are.', 'Pick a spot', aim); if (!navigator.geolocation) return no();
    toast('Finding you'); navigator.geolocation.getCurrentPosition(p => { $('#toast').hidden = true; near({ lat: p.coords.latitude, lon: p.coords.longitude, label: 'me' }); }, no, { timeout: 8000, maximumAge: 60000 });
  }
  function aim() { if (!wide.matches && S.view !== 'map') go('map'); Map_.aim(true); toast('Tap the map where you will be', 'Cancel', () => Map_.aim(false), true); }

  /* filters, folded until wanted */
  function sheet() {
    const d = $('#sheet'), tog = (set, k, t) => h('button', { class: 'btn', 'aria-pressed': set.has(k), onclick: e => { set.has(k) ? set.delete(k) : set.add(k); e.currentTarget.setAttribute('aria-pressed', set.has(k)); upd(); } }, t);
    const go_ = h('button', { class: 'btn main', onclick: () => d.close() }), upd = () => { render(false); go_.textContent = shown.length ? 'Show ' + shown.length + (shown.length === 1 ? ' cafe' : ' cafes') : 'No cafe has all of that'; };
    const boros = Core.BOROUGHS.map(b => h('button', { class: 'btn', 'aria-pressed': S.boro === b, onclick: () => { S.boro = S.boro === b ? '' : b; boros.forEach(x => x.setAttribute('aria-pressed', x.textContent === S.boro)); upd(); } }, b));
    d.replaceChildren(h('div', { class: 'sheethead' }, 'Filter', h('button', { class: 'btn sq quiet', 'aria-label': 'Close', onclick: () => d.close() }, icon('x'))),
      h('div', { class: 'sheet' }, h('h3', { style: 'margin-top:8px' }, 'Borough'), h('div', { class: 'opts' }, boros), h('h3', {}, 'Good to know'), h('div', { class: 'opts' }, Core.FEATS.map(([k, t]) => tog(S.feats, k, t))),
        h('h3', {}, 'Kind of cafe'), Core.GROUPS.map(g => [h('h4', {}, g.label), h('div', { class: 'opts' }, g.cats.map(([k, t]) => tog(S.cats, k, t)))])),
      h('div', { class: 'sheetfoot' }, h('button', { class: 'btn', onclick: () => { S.boro = ''; S.cats.clear(); S.feats.clear(); render(false); sheet(); } }, 'Clear'), go_));
    upd(); if (!d.open) { d.showModal(); d.focus(); d.onclose = () => { $('#pane').scrollTop = 0; Map_.fit(); }; d.onclick = e => { if (e.target === d) d.close(); }; }
  }

  /* the map */
  const Map_ = (() => {
    let map, ready = false, sel, hov, me, aiming = false, hoverId = '';
    const src = 'v', K = { land: '#FFFFFF', water: '#CFE6FB', park: '#DDF0BE', road: '#E2ECF9', road2: '#D0E0F6', build: '#F3F7FD', text: '#6D84AB' };
    const cls = (...c) => ['match', ['get', 'class'], c, true, false], w = (...s) => ['interpolate', ['exponential', 1.5], ['zoom'], ...s];
    const line = (id, f, color, width, extra = {}) => ({ id, type: 'line', source: src, 'source-layer': 'transportation', filter: f, layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width }, ...extra });
    // with no glyph server MapLibre draws labels from the page's own fonts; the first name only carries the weight
    const TYPE = ['Medium', 'Gabarito'], BOLD = ['Bold', 'Gabarito'];
    const BORO = [['Manhattan', -73.99, 40.793], ['Brooklyn', -73.967, 40.662], ['Queens', -73.892, 40.7235], ['Bronx', -73.85, 40.866], ['Staten Island', -74.15, 40.595]];
    const style = { version: 8, sources: { v: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } }, layers: [
      { id: 'land', type: 'background', paint: { 'background-color': K.land } },
      { id: 'green', type: 'fill', source: src, 'source-layer': 'landcover', filter: cls('grass', 'wood'), paint: { 'fill-color': K.park, 'fill-opacity': .55 } },
      { id: 'park', type: 'fill', source: src, 'source-layer': 'park', paint: { 'fill-color': K.park } },
      { id: 'cemetery', type: 'fill', source: src, 'source-layer': 'landuse', filter: cls('cemetery'), paint: { 'fill-color': K.park, 'fill-opacity': .5 } },
      { id: 'water', type: 'fill', source: src, 'source-layer': 'water', paint: { 'fill-color': K.water } },
      { id: 'building', type: 'fill', source: src, 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': K.build, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 1] } },
      line('small', cls('minor', 'service'), K.road, w(13, .8, 16, 5, 18, 16), { minzoom: 13 }),
      line('mid', cls('secondary', 'tertiary'), K.road, w(11, .8, 14, 3, 18, 22), { minzoom: 11 }),
      line('big', cls('primary', 'trunk'), K.road2, w(10, .8, 14, 3.5, 18, 24)),
      line('fast', cls('motorway'), K.road2, w(8, .8, 12, 2.4, 18, 26)),
      { id: 'names', type: 'symbol', source: src, 'source-layer': 'transportation_name', minzoom: 14.5, layout: { 'symbol-placement': 'line', 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': TYPE, 'text-size': 13, 'symbol-spacing': 380 }, paint: { 'text-color': K.text, 'text-halo-color': '#fff', 'text-halo-width': 1.5 } },
      { id: 'hoods', type: 'symbol', source: src, 'source-layer': 'place', minzoom: 11.8, maxzoom: 15.5, filter: cls('suburb', 'neighbourhood', 'quarter'), layout: { 'text-field': ['coalesce', ['get', 'name:latin'], ['get', 'name']], 'text-font': BOLD, 'text-size': 13, 'text-max-width': 7, 'text-padding': 14 }, paint: { 'text-color': K.text, 'text-halo-color': '#fff', 'text-halo-width': 1.5 } }] };
    const point = (c, p = {}) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [c.lon, c.lat] }, properties: { id: c.id, ...p } });
    const fc = features => ({ type: 'FeatureCollection', features });
    const pinId = (k, saved) => k + (saved ? '*' : '');
    // a pin is a small white cup shape with the drink inside, drawn with a heavier line so it survives the size
    function pin(k, saved) { const inner = pic([k], { w: 66, h: 58, line: 5.5, max: 1.5, pad: 2 }).replace('<svg ', '<svg x="9" y="9" ');
      return `<svg xmlns="http://www.w3.org/2000/svg" width="92" height="88" viewBox="0 0 92 88"><path d="M10,6H74Q78,6 78,10V46Q78,76 48,76H36Q6,76 6,46V10Q6,6 10,6Z" fill="#fff" stroke="${saved ? '#DA1E3C' : '#1F55D0'}" stroke-width="${saved ? 5 : 3.5}"/>${inner}${saved ? '<circle cx="76" cy="13" r="13" fill="#fff"/><path transform="translate(63 1)" fill="#DA1E3C" d="M13 22C6 17 3 14 3 9.500 3 6.500 5.200 4 8 4c2 0 4 1.200 5 3 1-1.800 3-3 5-3 2.800 0 5 2.500 5 5.500C23 14 20 17 13 22z"/>' : ''}</svg>`; }
    const load = (id, svg) => new Promise(done => { const im = new Image(92, 88); im.onload = () => { if (!map.hasImage(id)) map.addImage(id, im, { pixelRatio: 2 }); done(); }; im.onerror = done; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    function init() {
      if (map || !window.maplibregl || !$('#map').offsetWidth) { if (!window.maplibregl) wait('The map did not load. The shelf still works.'); return; }
      try { map = new maplibregl.Map({ container: 'map', style, center: [-73.957, 40.733], zoom: wide.matches ? 11.3 : 11, minZoom: 9, maxZoom: 18, maxBounds: [[-74.6, 40.35], [-73.4, 41.1]], attributionControl: false, dragRotate: false, pitchWithRotate: false, fadeDuration: calm.matches ? 0 : 200 }); } catch (e) { wait('The map needs WebGL, which this browser has switched off. The shelf still works.'); return; }
      window.__map = map; map.touchZoomRotate.disableRotation();
      map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
      map.on('load', async () => {
        await Promise.all([document.fonts.load('700 16px Gabarito'), document.fonts.load('500 16px Gabarito')]).catch(() => 0); const keys = [...new Set(CAFES.map(c => pick(c)[0]))]; await Promise.all(keys.flatMap(k => [load(k, pin(k)), load(k + '*', pin(k, true))]));
        map.addSource('rest', { type: 'geojson', data: fc([]) }); map.addSource('ours', { type: 'geojson', data: fc([]) });
        map.addLayer({ id: 'rest', type: 'circle', source: 'rest', paint: { 'circle-radius': w(10, ['case', ['has', 'hit'], 5, 1.8], 14, ['case', ['has', 'hit'], 7, 4.5], 17, 7), 'circle-color': '#fff', 'circle-stroke-width': ['case', ['has', 'hit'], 2.5, 1.5], 'circle-stroke-color': ['case', ['has', 'hit'], '#1F55D0', '#9FC0EE'] } });
        map.addSource('boro', { type: 'geojson', data: fc(BORO.map(([name, lon, lat]) => point({ id: name, lon, lat }, { name }))) });
        // borough names give way to pins: they try the space around their spot and drop out if there is none
        map.addLayer({ id: 'boro', type: 'symbol', source: 'boro', maxzoom: 11.8, layout: { 'text-field': ['get', 'name'], 'text-font': BOLD, 'text-size': 19, 'text-padding': 0, 'text-variable-anchor-offset': ['center', [0, 0], 'top', [0, 1], 'bottom', [0, -1], 'left', [1.5, 0], 'right', [-1.5, 0]] }, paint: { 'text-color': '#4C68A3', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
        map.addLayer({ id: 'dots', type: 'circle', source: 'ours', paint: { 'circle-radius': w(9.5, 4, 13, 6.5), 'circle-color': ['get', 'dot'], 'circle-stroke-width': 2, 'circle-stroke-color': '#fff' } });
        map.addLayer({ id: 'pins', type: 'symbol', source: 'ours', layout: { 'icon-image': ['get', 'img'], 'icon-size': ['interpolate', ['linear'], ['zoom'], 10, .82, 13, 1], 'icon-padding': 3, 'symbol-sort-key': ['get', 'n'], 'text-field': ['step', ['zoom'], '', 14.3, ['get', 'name']], 'text-font': BOLD, 'text-size': 13, 'text-offset': [0, 1.7], 'text-anchor': 'top', 'text-max-width': 8, 'text-optional': true }, paint: { 'text-color': '#2A1610', 'text-halo-color': '#fff', 'text-halo-width': 1.8 } });
        ready = true; show(); select(); here(); $('#mapwait').classList.add('done'); if (!S.id && (S.boro || S.q || S.from || S.cats.size || S.feats.size || S.view === 'saved')) fit();
      });
      const hit = e => { const p = e.point, near = map.queryRenderedFeatures([[p.x - 14, p.y - 14], [p.x + 14, p.y + 14]], { layers: ['pins', 'dots', ...(S.rest || others.length ? ['rest'] : [])] }); if (!near.length) return ''; const best = near.map(f => { const q = map.project(f.geometry.coordinates); return [Math.hypot(q.x - p.x, q.y - p.y) + (f.layer.id === 'rest' ? 20 : 0), f.properties.id]; }).sort((a, b) => a[0] - b[0]); return best[0][1]; };
      map.on('click', e => { if (aiming) { aim(false); $('#toast').hidden = true; return near({ lat: e.lngLat.lat, lon: e.lngLat.lng, label: 'your spot' }); } if (!ready) return; const id = hit(e); if (!id) { peek(''); return; } wide.matches ? open(id) : peek(id); });
      map.on('mousemove', e => { if (!ready || aiming) return; const id = hit(e); map.getCanvas().style.cursor = id ? 'pointer' : ''; if (id !== hoverId) { hover(id); for (const x of document.querySelectorAll('#results .cafe')) x.classList.toggle('hot', x.dataset.id === id); } });
      map.on('mouseout', () => hover(''));
      new ResizeObserver(() => map.resize()).observe($('#map'));
    }
    function wait(t) { const w_ = $('#mapwait'); w_.classList.remove('done'); w_.replaceChildren(raw(pic(['empty'], { w: 120, h: 90 })), h('p', {}, t)); }
    function mark(c, lite) { const e = h('div', { class: 'mark' + (lite ? ' lite' : ''), 'data-tone': toneOf(c) }, h('div', { class: 'cupshape' }, raw(pic([pick(c)[0]], { w: 60, h: 54, line: 5.5, max: 1.3, pad: 3 }))), h('div', { class: 'tag' }, c.name)); return new maplibregl.Marker({ element: e, anchor: 'top', offset: [0, lite ? -26 : -31] }).setLngLat([c.lon, c.lat]).addTo(map); }
    function show() { if (!ready) return; map.getSource('ours').setData(fc(shown.map((c, n) => point(c, { n: Core.saved.has(c.id) ? n - 999 : n, dot: dotOf(c), img: pinId(pick(c)[0], Core.saved.has(c.id)), name: c.name })))); map.getSource('rest').setData(fc([...(S.rest ? CITY.filter(c => !S.boro || c.boro === S.boro).map(c => point(c)) : []), ...others.map(c => point(c, { hit: 1 }))])); }
    function hover(id) { hoverId = id; hov && hov.remove(); hov = null; const c = Core.byId[id]; if (c && map && ready && id !== S.id && wide.matches) hov = mark(c, true); }
    let peeked = '', camera = null, owed = false; // camera: where the map was before a cafe was opened
    function peek(id) { peeked = id; const p = $('#peek'), c = Core.byId[id]; p.hidden = !c; if (c) p.replaceChildren(cafe(c, { plain: true, peek: true })); $('#rest').hidden = !!c; select(); }
    function select() { sel && sel.remove(); sel = null; if (!map) return; hover(''); const c = Core.byId[S.id || peeked];
      if (S.id && !camera) camera = { center: map.getCenter(), zoom: map.getZoom() };
      if (c) sel = mark(c);
      const back = !S.id && camera; if (back) camera = null; if (!c && !back) return;
      const to = back || { center: [c.lon, c.lat], zoom: Math.max(map.getZoom(), S.id ? 14 : 0), offset: [0, peeked && !S.id ? -30 : 0] }; calm.matches ? map.jumpTo(to) : map.easeTo({ ...to, duration: 700 }); }
    function fit(soft) { if (!map) return; if (!$('#map').offsetWidth) { owed = true; return; } camera = null; const all = shown.length ? shown : others; if (!all.length) return; if (soft && !S.boro) { const b = map.getBounds(); if (shown.slice(0, 5).some(c => b.contains([c.lon, c.lat]))) return; }
      let l = all; if (S.from) l = [S.from, ...all.slice(0, 6)]; else if (!S.q && !S.boro && !S.cats.size && !S.feats.size && S.view !== 'saved') { map.easeTo({ center: [-73.957, 40.733], zoom: 11.2 }); return; }
      const b = new maplibregl.LngLatBounds(); l.forEach(c => b.extend([c.lon, c.lat])); map.fitBounds(b, { padding: { top: 60, bottom: 110, left: 40, right: 80 }, maxZoom: 14.5, duration: calm.matches ? 0 : 700 }); }
    function here() { me && me.remove(); me = null; if (map && S.from) me = new maplibregl.Marker({ element: h('div', { class: 'here' }) }).setLngLat([S.from.lon, S.from.lat]).addTo(map); }
    function aim(v) { aiming = v; document.body.classList.toggle('aiming', v); $('#map').classList.toggle('aim', v); $('#drop').setAttribute('aria-pressed', v); }
    function shownNow() { if (wide.matches || S.view === 'map') { init(); if (map) map.resize(); if (owed) { owed = false; if (!S.id) fit(); } } }
    return { init, show: () => { show(); if (peeked && !shown.some(c => c.id === peeked)) peek(''); }, hover, select, fit: s => fit(s), here, aim, shown: shownNow, wait, zoom: d => map && map.easeTo({ zoom: map.getZoom() + d, duration: calm.matches ? 0 : 250 }), get aiming() { return aiming; } };
  })();

  /* wiring */
  $('#vibes').append(...Core.MOODS.map(([m]) => h('button', { 'data-mood': m, 'data-tone': (MOOD_ART[m] || [])[1], 'aria-pressed': 'false', onclick: () => mood(m) }, raw(pic([(MOOD_ART[m] || ['mug'])[0]], { w: 90, h: 72, line: 5, max: 1.2, pad: 2 })), m, icon('x'))));
  let typing; $('#q').addEventListener('input', e => { S.q = e.target.value; S.cityMax = 12; clearTimeout(typing); typing = setTimeout(() => { $('#pane').scrollTop = 0; render(false); if (!S.q || S.q.trim().length > 2) Map_.fit(); }, 120); });
  $('#search').addEventListener('submit', e => { e.preventDefault(); $('#q').blur(); }); $('#clear').onclick = () => { clearQ(); $('#q').focus(); };
  $('#filter').onclick = sheet; $('#near').onclick = locate; $('#mnear').onclick = locate; $('#drop').onclick = () => { if (Map_.aiming) { Map_.aim(false); $('#toast').hidden = true; } else aim(); }; $('#zin').onclick = () => Map_.zoom(1); $('#zout').onclick = () => Map_.zoom(-1);
  $('#aslist').onclick = () => { S.list = !S.list; render(); }; $('#lucky').onclick = () => lucky();
  $('#rest').lastElementChild.append(CITY.length.toLocaleString('en') + ' more', h('span', { class: 'long' }, ' coffee shops')); $('#rest').onclick = e => { S.rest = !S.rest; e.currentTarget.setAttribute('aria-pressed', S.rest); Map_.show(); };
  for (const b of document.querySelectorAll('#bar [data-go]')) b.onclick = () => go(b.dataset.go === 'saved' && S.view === 'saved' && wide.matches ? 'shelf' : b.dataset.go);
  addEventListener('keydown', e => { if (e.key === 'Escape' && Map_.aiming) { Map_.aim(false); $('#toast').hidden = true; } else if (e.key === 'Escape' && S.id && !$('#sheet').open) back(); if (e.key === '/' && !/INPUT/.test(document.activeElement.tagName) && !S.id) { e.preventDefault(); $('#q').focus(); } });
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { placeHearts(); Map_.shown(); }, 100); });
  Map_.wait('Pouring the map'); render(); Map_.shown();
  const first = decodeURIComponent(location.hash.slice(1)); history.replaceState({ id: Core.byId[first] ? first : '', view: 'shelf' }, ''); if (Core.byId[first]) draw(first);
  window.PROTO = { open: id => open(id), home() { Object.assign(S, { view: 'shelf', list: false, q: '', boro: '', mood: '', from: null }); S.cats.clear(); S.feats.clear(); $('#q').value = ''; history.replaceState({ id: '', view: 'shelf' }, '', location.pathname); if (S.id) draw(''); render(); Map_.here(); $('#pane').scrollTop = 0; Map_.shown(); }, mood: m => { S.mood = ''; mood(m); }, search: t => { S.q = $('#q').value = t; S.cityMax = 12; render(false); Map_.fit(); }, near, go };
})();
