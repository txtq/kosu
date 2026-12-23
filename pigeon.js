/* The pigeon: the bird of the kosu. logo (design/logo/chosen/bird.svg), let out of it. Two pieces: the blue cup is its body, the pink arch its neck and
   head. The wings it opens in the air are cut from the same cup. No eye, no feet, no other colour. It stands facing right in a 64 x 60 field, its belly on y = 57.

     Pigeon.draw({ size, cls, label }) -> svg string               Pigeon.pose(svg, {...}) sets one still pose (map.js flies it with this)
     Pigeon.look(svg)  left, then right        Pigeon.nod(svg)     Pigeon.peck(svg)    Pigeon.hop(svg)    Pigeon.land(svg)    -> promises
     Pigeon.fly(svg, { from: {x, y}, to: {x, y}, ms, lift })       moves the svg by transform, in pixels from where it stands
   Under reduced motion every one of them resolves at once and the bird simply stands there. Needs types.js. */
window.Pigeon = (() => {
  'use strict';
  const { T, still } = Site;
  const BLUE = '#1f4fd8', PINK = '#f364a2';
  const CUP = 'M4.09 24L58.6 46.24A28 28 0 0 1 46.69 85.89A48 48 0 0 1 4.09 24Z', ARCH = 'M58 46V25A19.5 19.5 0 0 1 97 25H90V46A40 40 0 0 1 50 86A48 48 0 0 1 46 85.83A28 28 0 0 0 58 46Z';
  const WING = 'M60 50L14 -30A70 70 0 0 0 26 62A20 20 0 0 0 60 50Z'; // one straight edge and one round one, like the cup
  const S = (d, fill, more = '') => `<path d="${d}" fill="${fill}"${more}/>`;

  const draw = ({ size = 56, cls = '', label = '' } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 60" width="${size}" height="${size * 60 / 64}" class="pigeon${cls ? ' ' + cls : ''}" style="overflow:visible;display:block" ${label ? `role="img" aria-label="${label.replace(/[&"<]/g, '')}"` : 'aria-hidden="true"'}>` +
    '<g data-p="all"><g transform="translate(-.2 1.1) scale(.65)">' + // the logo's own field, laid into ours
      `<g data-p="farwing" opacity="0">${S(WING, BLUE)}</g>` +
      S(CUP, BLUE) + `<g data-p="neck">${S(ARCH, PINK)}</g>` +
      `<g data-p="wing" opacity="0">${S(WING, BLUE, ' stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke"')}</g>` +
    '</g></g></svg>';

  const n = v => +v.toFixed(2);
  const parts = svg => svg._p || (svg._p = Object.fromEntries([...svg.querySelectorAll('[data-p]')].map(e => [e.dataset.p, e])));
  /* One still pose. open 0..1: wings folded or out. beat: angle of the near wing, 0 up, 100 down. nod: the head, in degrees, forward and down when
     positive; it slides along the rim of the cup, so the two pieces never part. turn: 1 faces ahead, -1 back, between is on the way.
     lean: the whole bird. squash: 0 round, up to .3 flat */
  function pose(svg, { open = 0, beat = 0, nod = 0, turn = 1, lean = 0, squash = 0 } = {}) {
    const p = parts(svg), wide = open > .5;
    p.all.setAttribute('transform', `translate(32 57) scale(${n(turn * (1 + squash * .55))} ${n(1 - squash)}) rotate(${n(lean)}) translate(-32 -57)`);
    p.neck.setAttribute('transform', `rotate(${n(nod)} 34.06 60.5)`);
    p.wing.setAttribute('opacity', wide ? 1 : 0); p.farwing.setAttribute('opacity', wide ? 1 : 0);
    if (wide) { // a wing is longest at the top and bottom of its beat, and shorter as it passes
      const swing = (el, a, x, y) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${n(-a)} 44 58) translate(44 58) scale(1 ${n(.8 + .2 * Math.abs(Math.cos(a / 100 * Math.PI)))}) translate(-44 -58)`);
      swing(p.wing, beat, 0, 0); swing(p.farwing, beat * .85 - 4, 10, -3);
    }
  }

  // one movement at a time per bird: a new one takes over from the old
  function play(svg, ms, f) {
    if (!svg || still()) { if (svg) pose(svg); return Promise.resolve(); }
    const id = svg._run = (svg._run || 0) + 1;
    return new Promise(ok => { let t0; const step = now => { t0 ??= now; if (svg._run !== id) return ok(); const t = Math.min(1, (now - t0) / ms); f(t); t < 1 ? requestAnimationFrame(step) : (pose(svg), ok()); }; requestAnimationFrame(step); });
  }
  const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
  // walks through [time, value] stops, easing between them
  const along = (t, stops) => { for (let i = 1; i < stops.length; i++) if (t <= stops[i][0]) { const [a, x] = stops[i - 1], [b, y] = stops[i]; return x + (y - x) * ease((t - a) / (b - a)); } return stops[stops.length - 1][1]; };

  // the poses of one nod, one peck, one look and one landing at time 0..1, so the map can play them inside its own clock
  const at = {
    nod: t => ({ nod: along(t, [[0, 0], [.16, -9], [.42, 15], [.72, -4], [1, 0]]) }),
    peck: t => { const d = along(t, [[0, 0], [.2, -.2], [.42, 1], [.52, .66], [.64, 1], [1, 0]]); return { nod: 30 * d, lean: 20 * Math.max(0, d) }; },
    look: t => ({ turn: along(t, [[0, 1], [.12, 1], [.24, -1], [.5, -1], [.62, 1], [1, 1]]), nod: along(t, [[0, 0], [.24, 0], [.34, 10], [.46, 0], [.62, 0], [.76, 10], [.92, 0], [1, 0]]) }),
    land: t => ({ squash: along(t, [[0, .04], [.2, .2], [.5, -.06], [.76, .03], [1, 0]]), nod: along(t, [[0, -10], [.26, 18], [.6, -6], [1, 0]]) })
  };
  const beat = t => 50 - 50 * Math.cos(t * 2 * Math.PI); // wing angle at t beats
  const FLAP = T.quick * 1.1;                            // one beat of the wings

  const look = svg => play(svg, T.grand, t => pose(svg, at.look(t)));
  const nod = svg => play(svg, T.arrive * 1.2, t => pose(svg, at.nod(t)));
  const peck = svg => play(svg, T.arrive * 1.3, t => pose(svg, at.peck(t)));
  const land = svg => play(svg, T.arrive, t => pose(svg, at.land(t)));
  const hop = svg => play(svg, T.arrive, t => {
    const up = Math.min(1, t / .55), y = -4 * up * (1 - up) * 13; svg.style.transform = up < 1 ? `translateY(${n(y)}px)` : '';
    pose(svg, up < 1 ? { open: up > .1 && up < .8 ? 1 : 0, beat: beat(up * 1.5 + .1) } : at.land((t - .55) / .45));
  });
  const fly = (svg, { from = { x: 0, y: 0 }, to, ms = T.scene, lift = 60 }) => play(svg, ms, t => {
    const k = ease(t), x = from.x + (to.x - from.x) * k, y = from.y + (to.y - from.y) * k - 4 * t * (1 - t) * lift, side = to.x < from.x ? -1 : 1;
    svg.style.transform = `translate(${n(x)}px,${n(y)}px) scaleX(${side})`; pose(svg, { open: 1, beat: beat(t * ms / FLAP), lean: -14 + 20 * t });
  }).then(() => land(svg));

  return { draw, pose, at, beat, FLAP, look, nod, peck, land, hop, fly };
})();
