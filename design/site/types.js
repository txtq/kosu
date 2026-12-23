/* The shared base: the seven types, the drawings and the motion names. Loaded after more.js and before everything else of ours.
   This file is the only place a type colour, a duration or an easing is written down. It puts all of them in :root as well
   (--tea, --tea-on, --tea-water, --tea-park, --quick, --settle ...) and adds one class per type (.t-tea), which sets --k (the colour)
   and --on (lettering on it), so style sheets use the names and never the values. */
window.Site = (() => {
  'use strict';

  /* ---------------------------------------------------------------- types
     icon: the drawing on its button. color: the solid. on: lettering and drawing on it, 4.5:1 or better. water: what the map's
     rivers turn to, about as light as at rest and still water, so only a hint of the colour. park: one neutral for all, paler than any water, so only the water carries the type. */
  const INK = '#14181b', WHITE = '#ffffff', QUIET = '#6f7478', PARK = '#f0f3ed';
  const type = (id, label, color, on, water, cats) => ({ id, label, icon: 'type-' + id, color, on, water, park: PARK, cats: cats.split(' ') });
  const TYPES = [
    type('coffee', 'Serious coffee', '#6b3412', WHITE, '#e5e7e5', 'specialty'),
    type('tea', 'Tea & matcha', '#a9cf6b', INK, '#d7ebe6', 'tea japanese'),
    type('sweet', 'Sweet tooth', '#f065a6', INK, '#f2e0f0', 'dessert french'),
    type('old', 'Old New York', '#dc1f1a', WHITE, '#efe3e3', 'oldschool italian'),
    type('world', 'Around the world', '#1d4fd7', WHITE, '#d6e8ff', 'mideast mediterranean latin african seasia southasia korean chinese nordic easteuro aussie'),
    type('todo', 'Something to do', '#ffc20a', INK, '#e8e9e0', 'games books animals plants music art hobby'),
    type('cause', 'Good cause', '#4ddad6', INK, '#caeef2', 'community vegan')
  ];
  const REST = { water: '#dbe7ef', park: '#e3efdc' }; // the quiet map, before anything is chosen
  const byCat = {}; for (const t of TYPES) for (const k of t.cats) byCat[k] = t;
  // the one type a cafe has, or null when it is not known
  const typeOf = cafe => cafe && byCat[(cafe.cats?.length ? cafe.cats : window.MORE?.[cafe.id]?.cats)?.[0]] || null;

  /* ---------------------------------------------------------------- kinds: what sort of place it is (data/kind.json). The symbol says the kind, the colour says the type */
  const KINDS = Object.fromEntries(Object.entries({
    espresso: 'Espresso bar',
    roastery: 'Roastery',
    cafe: 'Neighborhood cafe',
    kitchen: 'Breakfast & lunch',
    tearoom: 'Tea room',
    bakery: 'Bakery',
    pastry: 'Cake & pastry shop',
    doughnut: 'Doughnut shop',
    luncheonette: 'Luncheonette',
    coffeehouse: 'Old coffeehouse',
    backyard: 'Backyard cafe',
    takeout: 'Takeout spot',
    bookshop: 'Bookshop cafe',
    gamecafe: 'Game cafe',
    musicspot: 'Music spot',
    commons: 'Community space'
  }).map(([id, label]) => [id, { label, icon: id }]));
  const kindOf = cafe => { const k = cafe && (window.MORE?.[cafe.id]?.kind || cafe.kind); return KINDS[k] ? k : null; };

  /* ---------------------------------------------------------------- motion. milliseconds, and CSS easings */
  const T = { quick: 120, change: 200, move: 320, arrive: 480, scene: 800, grand: 1500, stagger: 30 };
  const E = { settle: 'cubic-bezier(.16,1,.3,1)', glide: 'cubic-bezier(.4,0,.2,1)', spring: 'cubic-bezier(.34,1.4,.64,1)', leave: 'cubic-bezier(.55,0,1,.45)' };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => calm.matches; // true: skip to the end state

  const names = [['ink', INK], ['quiet', QUIET], ['water', REST.water], ['park', REST.park], ...Object.entries(T).map(([k, v]) => [k, v + 'ms']), ...Object.entries(E),
    ...TYPES.flatMap(t => [[t.id, t.color], [t.id + '-on', t.on], [t.id + '-water', t.water], [t.id + '-park', t.park]])];
  document.head.insertAdjacentHTML('afterbegin', `<style>:root{${names.map(([k, v]) => `--${k}:${v}`).join(';')}}${TYPES.map(t => `.t-${t.id}{--k:var(--${t.id});--on:var(--${t.id}-on)}`).join('')}</style>`);

  /* ---------------------------------------------------------------- drawings
     One hand for all of them: a 24 x 24 field, solid shapes whose corners are rounded by a 1 unit outline, free lines 2.2 thick, and
     lines cut out of a solid 1.5 thick. The places are drawn without the outline, a little larger, and mostly solid.
     F is the drawing's colour, K the colour it is cut from. Parts that move carry the name of their gesture (see gestures.css) and the
     point they turn about, so every drawing can do its one small thing. */
  const S = d => `<path d="${d}"/>`;                                                              // solid
  const O = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/>`;                                // solid disc
  const L = (d, w = 2.2) => `<path fill="none" stroke-width="${w}" d="${d}"/>`;                   // free line
  const C = (d, w = 1.5) => `<path fill="none" stroke="K" stroke-width="${w}" d="${d}"/>`;        // cut line
  const H = inner => `<g fill="K" stroke="none">${inner}</g>`;                                    // cut shape
  const part = (move, x, y, inner, vars = '') => `<g class="g-${move}" style="transform-origin:${x}px ${y}px;${vars}"${/--rest:0/.test(vars) ? ' opacity="0"' : ''}>${inner}</g>`;

  const solid = inner => `<g stroke="none">${inner}</g>`;
  const DRAW = {
    // places, the pigeon and the quiz: sheet/make.py holds these drawings and writes them here. Change them there
    /* set */
    espresso: solid('<g class="g-pour" style="transform-origin:14.5px 10.6px;--rest:0" opacity="0"><path d="M14.5 10.6c0.72 0.94 1.1 1.54 1.1 2.09a1.1 1.1 0 0 1-2.2 0c0-0.55 0.39-1.16 1.1-2.09z"/></g><g class="g-pour" style="transform-origin:14.5px 10.6px;--rest:0;--i:6" opacity="0"><path d="M14.5 10.6c0.72 0.94 1.1 1.54 1.1 2.09a1.1 1.1 0 0 1-2.2 0c0-0.55 0.39-1.16 1.1-2.09z"/></g><g class="g-sway" style="transform-origin:14.6px 3px;--by:0.5"><path d="M8.6 2.2A0.6 0.6 0 0 1 9.2 1.6L20 1.6A0.6 0.6 0 0 1 20.6 2.2L20.6 3.9A0.5 0.5 0 0 1 20.1 4.4L19.6 4.4L18.86 7.52A1.4 1.4 0 0 1 17.49 8.6L16.4 8.6A0.2 0.2 0 0 0 16.2 8.8L16.2 10.8A0.6 0.6 0 0 1 15.6 11.4L13.4 11.4A0.6 0.6 0 0 1 12.8 10.8L12.8 8.8A0.2 0.2 0 0 0 12.6 8.6L11.7 8.6A1.39 1.39 0 0 1 10.35 7.53L9.6 4.4L9.1 4.4A0.5 0.5 0 0 1 8.6 3.9z"/><path d="M0.6 3.98A1.7 1.7 0 0 1 2.38 2.28L9 2.6L9 5.4L2.38 5.72A1.7 1.7 0 0 1 0.6 4.02z"/></g><path d="M5.6 13.7A0.3 0.3 0 0 1 5.9 13.4L17.9 13.4A0.3 0.3 0 0 1 18.2 13.7L18.2 18A4.6 4.6 0 0 1 13.6 22.6L10.2 22.6A4.6 4.6 0 0 1 5.6 18z"/><path fill="none" stroke="F" stroke-width="2" stroke-linecap="butt" stroke-linejoin="round" d="M17.8 15.5h2.38a2.39 2.39 0 0 1 0 4.78h-6.16"/>'),
    roastery: solid('<g class="g-steam" style="transform-origin:19px -0.6px;--i:0;--rest:0" opacity="0"><circle cx="19" cy="-0.6" r="1.3"/></g><g class="g-steam" style="transform-origin:19.4px -0.4px;--i:5;--rest:0" opacity="0"><circle cx="19.4" cy="-0.4" r="1.3"/></g><path d="M1.8 22.8A0.6 0.6 0 0 1 1.2 22.2L1.2 7.08A0.6 0.6 0 0 1 2.12 6.57L7.08 9.63A0.6 0.6 0 0 0 8 9.12L8 7.08A0.6 0.6 0 0 1 8.92 6.57L14.66 10.11A0.6 0.6 0 0 0 14.97 10.2L16.03 10.2A0.6 0.6 0 0 0 16.63 9.63L16.97 2.17A0.6 0.6 0 0 1 17.57 1.6L20.44 1.6A0.6 0.6 0 0 1 21.04 2.16L22.36 22.16A0.6 0.6 0 0 1 21.76 22.8z"/><g class="g-roll" style="transform-origin:11.6px 16.2px;--u:0px"><g transform="translate(11.6 16.2) rotate(-35)"><ellipse fill="K" rx="5.6" ry="4.3"/><path fill="none" stroke="F" stroke-width="1.7" stroke-linecap="butt" stroke-linejoin="round" d="M-5.9 0.52C-1.96 -3.22 1.96 3.22 5.9 -0.52"/></g></g>'),
    cafe: solid('<path d="M3.2 6.8L20.8 6.8L20.8 22.1A0.7 0.7 0 0 1 20.1 22.8L3.9 22.8A0.7 0.7 0 0 1 3.2 22.1z"/><path fill="none" stroke="K" stroke-width="3.6" stroke-linecap="butt" stroke-linejoin="round" d="M1 5.800a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0a2.75 2.75 0 0 0 5.5 0"/><g class="g-open" style="transform-origin:12px 1.2px;--sx:1;--sy:0.4"><path d="M1 5.8L3.34 2.21Q4 1.2 4.9 1.2H19.1Q20 1.2 20.66 2.21L23 5.8a2.75 2.75 0 0 1 -5.5 0a2.75 2.75 0 0 1 -5.5 0a2.75 2.75 0 0 1 -5.5 0a2.75 2.75 0 0 1 -5.5 0z"/></g><path fill="K" d="M6.4 13.1A0.3 0.3 0 0 1 6.7 12.8L14.1 12.8A0.3 0.3 0 0 1 14.4 13.1L14.4 16.3A3.5 3.5 0 0 1 10.9 19.8L9.9 19.8A3.5 3.5 0 0 1 6.4 16.3z"/><path fill="none" stroke="K" stroke-width="1.8" stroke-linecap="butt" stroke-linejoin="round" d="M14 14.54h1.51a1.82 1.82 0 0 1 0 3.64h-3.91"/>'),
    kitchen: solid('<g class="g-tip" style="transform-origin:6.3px 22.6px;--lean:8deg"><path d="M2 1.9A0.5 0.5 0 0 1 2.5 1.4L3.3 1.4A0.5 0.5 0 0 1 3.8 1.9L3.8 7.3A0.1 0.1 0 0 0 3.9 7.4L5.3 7.4A0.1 0.1 0 0 0 5.4 7.3L5.4 1.9A0.5 0.5 0 0 1 5.9 1.4L6.7 1.4A0.5 0.5 0 0 1 7.2 1.9L7.2 7.3A0.1 0.1 0 0 0 7.3 7.4L8.7 7.4A0.1 0.1 0 0 0 8.8 7.3L8.8 1.9A0.5 0.5 0 0 1 9.3 1.4L10.1 1.4A0.5 0.5 0 0 1 10.6 1.9L10.6 8.88A1.8 1.8 0 0 1 10.1 10.12L8.24 12.05A0.5 0.5 0 0 0 8.1 12.4L8.1 21.5A1.1 1.1 0 0 1 7 22.6L5.6 22.6A1.1 1.1 0 0 1 4.5 21.5L4.5 12.4A0.5 0.5 0 0 0 4.36 12.05L2.5 10.12A1.8 1.8 0 0 1 2 8.88z"/></g><g class="g-tip" style="transform-origin:17.6px 22.6px;--lean:-8deg"><path d="M15.800 21.200V2a.6.6 0 0 1 .7-.6c3.600.6 5.400 4 5.400 8.600v4a.7.7 0 0 1-.7.7h-1.700v6.500a1.400 1.400 0 0 1-1.400 1.400h-.9a1.400 1.400 0 0 1-1.400-1.400z"/></g>'),
    tearoom: solid('<g class="g-tip" style="transform-origin:13px 14px;--lean:-20deg"><circle cx="12.2" cy="3" r="1.9"/><path d="M6.900 8.200a5.300 3.700 0 0 1 10.600 0z"/><path d="M5.900 10h12.800c.7 1.300 1 2.500 1 3.800 0 3-1.300 5.500-3.200 7.200-.3 1.300-.9 1.800-1.900 1.800H9.800c-1 0-1.600-.5-1.900-1.800-1.200-1.100-2.100-2.500-2.700-4.100C2.700 15.500 2.200 12.200.7 9.600 1.400 8.200 3.600 7.900 4.600 9.400c.4.500.7.900 1.300.6z"/><path fill="none" stroke="F" stroke-width="2" stroke-linecap="butt" stroke-linejoin="round" d="M18.600 11.900c5.600-1.400 5.200 6.900-.8 6"/></g><g class="g-pour" style="transform-origin:0.9px 13.6px;--rest:0" opacity="0"><path d="M0.9 13.6c0.72 0.94 1.1 1.54 1.1 2.09a1.1 1.1 0 0 1-2.2 0c0-0.55 0.39-1.16 1.1-2.09z"/></g>'),
    bakery: solid('<g class="g-squash" style="transform-origin:12px 20.3px;--deep:0.78"><path d="M.6 14.600C.6 8 5.400 3.800 12 3.800s11.400 4.200 11.400 10.800v1.800c0 2.600-1.300 3.900-3.900 3.900h-15C1.900 20.300.6 19 .6 16.400z"/><path fill="none" stroke="K" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M8.5 8L5.5 14.400"/><path fill="none" stroke="K" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M13.5 8L10.5 14.400"/><path fill="none" stroke="K" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M18.5 8L15.5 14.400"/></g>'),
    pastry: solid('<g class="g-squash" style="transform-origin:12px 15px;--deep:0.8"><path d="M4.6 4.4A1.8 1.8 0 0 1 6.4 2.6L17.6 2.6A1.8 1.8 0 0 1 19.4 4.4L19.4 15L4.6 15z"/><path fill="none" stroke="K" stroke-width="1.9" stroke-linecap="square" stroke-linejoin="round" d="M4.600 6.800c1.850 0 1.850 2.800 3.700 2.800s1.850-2.800 3.700-2.800c1.850 0 1.850 2.800 3.700 2.800s1.850-2.800 3.700-2.800"/></g><rect x="1" y="14.8" width="22" height="2.6" rx="0.7"/><rect x="10.4" y="17" width="3.2" height="4" rx="0.7"/><rect x="6" y="20.4" width="12" height="2.6" rx="0.7"/>'),
    doughnut: solid('<g class="g-roll" style="transform-origin:12px 12px"><circle cx="12" cy="12" r="11"/><circle fill="K" cx="12" cy="12" r="4.1"/><circle fill="K" cx="19.2" cy="2.6" r="3.9"/><circle fill="K" cx="23.2" cy="8.2" r="3.3"/></g>'),
    luncheonette: solid('<g class="g-slide" style="transform-origin:12px 3px;--far:-7"><path d="M8.2 0.7A0.3 0.3 0 0 1 8.5 0.4L14.3 0.4A0.3 0.3 0 0 1 14.6 0.7L14.6 2.9A2.5 2.5 0 0 1 12.1 5.4L10.7 5.4A2.5 2.5 0 0 1 8.2 2.9z"/><path fill="none" stroke="F" stroke-width="1.6" stroke-linecap="butt" stroke-linejoin="round" d="M14.2 1.8h1.21a1.3 1.3 0 0 1 0 2.6h-3.13"/></g><rect x="0.6" y="7" width="22.8" height="2.8" rx="0.7"/><g class="g-open" style="transform-origin:6px 12.6px;--sx:0.55;--sy:1"><rect x="1.1" y="12.6" width="9.8" height="3.6" rx="1.6"/><rect x="4.6" y="14.6" width="2.8" height="7.4" rx="0.7"/><path d="M4.39 19.95A0.8 0.8 0 0 1 4.86 19.8L7.14 19.8A0.8 0.8 0 0 1 7.61 19.95L9.38 21.22A0.6 0.6 0 0 1 9.63 21.71L9.63 22.5A0.5 0.5 0 0 1 9.13 23L2.87 23A0.5 0.5 0 0 1 2.37 22.5L2.37 21.71A0.6 0.6 0 0 1 2.62 21.22z"/></g><g class="g-open" style="transform-origin:18px 12.6px;--sx:0.55;--sy:1;--i:3"><rect x="13.1" y="12.6" width="9.8" height="3.6" rx="1.6"/><rect x="16.6" y="14.6" width="2.8" height="7.4" rx="0.7"/><path d="M16.39 19.95A0.8 0.8 0 0 1 16.86 19.8L19.14 19.8A0.8 0.8 0 0 1 19.61 19.95L21.38 21.22A0.6 0.6 0 0 1 21.63 21.71L21.63 22.5A0.5 0.5 0 0 1 21.13 23L14.87 23A0.5 0.5 0 0 1 14.37 22.5L14.37 21.71A0.6 0.6 0 0 1 14.62 21.22z"/></g>'),
    backyard: solid('<rect x="10.8" y="7" width="2.4" height="8" rx="0.7"/><rect x="4.8" y="13" width="14.4" height="2.6" rx="0.7"/><rect x="0.6" y="17.6" width="22.8" height="2.4" rx="0.7"/><path fill="none" stroke="F" stroke-width="2.4" stroke-linecap="butt" stroke-linejoin="round" d="M8.400 15L5.400 23M15.600 15L18.600 23"/><g class="g-open" style="transform-origin:12px 0.6px;--sx:0.3;--sy:1.12"><rect x="10.8" y="0.6" width="2.4" height="3" rx="0.6"/><path d="M.6 9.600C1 4.900 5.600 2 12 2s11 2.900 11.400 7.600c0 .7-.6.900-1.100.5-1.800-1.300-4.200-1.300-5.800.1a.9.9 0 0 1-1.200 0c-1.900-1.500-4.700-1.500-6.600 0a.9.9 0 0 1-1.200 0c-1.600-1.400-4-1.400-5.800-.1-.5.4-1.100.2-1.100-.5z"/></g>'),
    takeout: solid('<g class="g-sway" style="transform-origin:6.8px 3.2px;--by:0.55"><path d="M1.16 9.36A0.8 0.8 0 0 1 1.96 8.6L11.64 8.6A0.8 0.8 0 0 1 12.44 9.36L13.15 21.96A0.8 0.8 0 0 1 12.35 22.8L1.25 22.8A0.8 0.8 0 0 1 0.45 21.96z"/><path fill="none" stroke="F" stroke-width="1.9" stroke-linecap="butt" stroke-linejoin="round" d="M3.600 9.200V6.200a3 3 0 0 1 3-3h.4a3 3 0 0 1 3 3V9.200"/></g><g class="g-squash" style="transform-origin:19.3px 22.8px;--deep:0.84;--i:3"><path d="M16.5 5.88A0.6 0.6 0 0 1 17.09 5.4L21.31 5.4A0.6 0.6 0 0 1 21.9 5.88L22.2 7.4L23.2 7.4A0.6 0.6 0 0 1 23.8 8L23.8 9.4A0.6 0.6 0 0 1 23.2 10L15.4 10A0.6 0.6 0 0 1 14.8 9.4L14.8 8A0.6 0.6 0 0 1 15.4 7.4L16.2 7.4z"/><path d="M15.48 12.67A0.8 0.8 0 0 1 16.28 11.8L22.32 11.8A0.8 0.8 0 0 1 23.12 12.67L22.27 22.07A0.8 0.8 0 0 1 21.47 22.8L17.13 22.8A0.8 0.8 0 0 1 16.33 22.07z"/></g>'),
    bookshop: solid('<rect x="0.8" y="4" width="5" height="14.4" rx="0.7"/><rect x="7.6" y="1.4" width="5.4" height="17" rx="0.7"/><rect fill="K" x="7.2" y="4.8" width="6.2" height="2" rx="0"/><g class="g-tip" style="transform-origin:22.2px 18.1px;--lean:14deg"><g transform="translate(22.200 18.100) rotate(-15)"><rect x="-5" y="-15.4" width="5" height="15.4" rx="0.7"/></g></g><rect x="0.6" y="20.2" width="22.8" height="2.6" rx="0.7"/>'),
    gamecafe: solid('<g class="g-roll" style="transform-origin:7.4px 15.8px"><rect x="0.6" y="9" width="13.6" height="13.6" rx="1.8"/><circle fill="K" cx="3.9" cy="12.3" r="1.55"/><circle fill="K" cx="10.9" cy="12.3" r="1.55"/><circle fill="K" cx="7.4" cy="15.8" r="1.55"/><circle fill="K" cx="3.9" cy="19.3" r="1.55"/><circle fill="K" cx="10.9" cy="19.3" r="1.55"/></g><g class="g-tip" style="transform-origin:19.7px 22.6px;--lean:9deg;--i:5"><circle cx="19.4" cy="5" r="3.5"/><path d="M16.2 8.5A0.5 0.5 0 0 1 16.7 8L22.1 8A0.5 0.5 0 0 1 22.6 8.5L22.6 9.9A0.5 0.5 0 0 1 22.1 10.4L21.12 10.4A0.2 0.2 0 0 0 20.92 10.62L21.68 17.45A0.5 0.5 0 0 0 21.8 17.72L23.48 19.66A0.5 0.5 0 0 1 23.6 19.99L23.6 22.1A0.5 0.5 0 0 1 23.1 22.6L16.3 22.6A0.5 0.5 0 0 1 15.8 22.1L15.8 19.94A0.5 0.5 0 0 1 15.87 19.68L17.05 17.69A0.5 0.5 0 0 0 17.11 17.49L17.88 10.62A0.2 0.2 0 0 0 17.68 10.4L16.7 10.4A0.5 0.5 0 0 1 16.2 9.9z"/></g>'),
    musicspot: solid('<rect x="0.8" y="2" width="22.4" height="20" rx="1.4"/><circle fill="K" cx="9.8" cy="12" r="7.8"/><circle cx="9.8" cy="12" r="5.8"/><circle fill="K" cx="9.8" cy="12" r="2.1"/><g class="g-tip" style="transform-origin:20px 6px;--lean:-24deg"><path fill="none" stroke="K" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="round" d="M20 6.400V13.200L15.200 16.300"/><circle fill="K" cx="20" cy="6" r="2"/></g>'),
    commons: solid('<g class="g-tip" style="transform-origin:4.1px 11.6px;--lean:9deg;--i:0"><circle cx="4.1" cy="3.4" r="2.6"/><path d="M0.8 9.5A2.1 2.1 0 0 1 2.9 7.4L5.3 7.4A2.1 2.1 0 0 1 7.4 9.5L7.4 11.3A0.3 0.3 0 0 1 7.1 11.6L1.1 11.6A0.3 0.3 0 0 1 0.8 11.3z"/></g><g class="g-tip" style="transform-origin:12px 11.6px;--lean:-7deg;--i:4"><circle cx="12" cy="3.4" r="2.6"/><path d="M8.7 9.5A2.1 2.1 0 0 1 10.8 7.4L13.2 7.4A2.1 2.1 0 0 1 15.3 9.5L15.3 11.3A0.3 0.3 0 0 1 15 11.6L9 11.6A0.3 0.3 0 0 1 8.7 11.3z"/></g><g class="g-tip" style="transform-origin:19.9px 11.6px;--lean:-9deg;--i:2"><circle cx="19.9" cy="3.4" r="2.6"/><path d="M16.6 9.5A2.1 2.1 0 0 1 18.7 7.4L21.1 7.4A2.1 2.1 0 0 1 23.2 9.5L23.2 11.3A0.3 0.3 0 0 1 22.9 11.6L16.9 11.6A0.3 0.3 0 0 1 16.6 11.3z"/></g><rect x="0.2" y="13.2" width="23.6" height="3" rx="0.7"/><path d="M2.8 15L5.8 15L4.86 22.36A0.5 0.5 0 0 1 4.36 22.8L2.37 22.8A0.5 0.5 0 0 1 1.87 22.24z"/><path d="M18.2 15L21.2 15L22.13 22.24A0.5 0.5 0 0 1 21.63 22.8L19.64 22.8A0.5 0.5 0 0 1 19.14 22.36z"/>'),
    coffeehouse: solid('<g class="g-tip" style="transform-origin:12px 22.8px;--lean:-9deg"><path fill="none" stroke="F" stroke-width="2" stroke-linecap="butt" stroke-linejoin="round" d="M2.100 13V6.500a4.700 4.700 0 0 1 9.400 0V13"/><path fill="none" stroke="F" stroke-width="1.5" stroke-linecap="butt" stroke-linejoin="round" d="M5.200 13V7.700a1.600 1.600 0 0 1 3.200 0V13"/><rect x="0.3" y="12.4" width="13" height="2.9" rx="1.45"/><path d="M1.800 14.800h2.600c0 3.200-.6 5.700-1.600 8H.4C1.500 20 1.800 17.500 1.800 14.800zM11.800 14.800H9.200c0 3.200.6 5.700 1.600 8h2.400C12.100 20 11.800 17.500 11.800 14.800z"/></g><path d="M16.4 2.9A0.3 0.3 0 0 1 16.7 2.6L20.9 2.6A0.3 0.3 0 0 1 21.2 2.9L21.2 4.9A2.3 2.3 0 0 1 18.9 7.2L18.7 7.2A2.3 2.3 0 0 1 16.4 4.9z"/><path fill="none" stroke="F" stroke-width="1.5" stroke-linecap="butt" stroke-linejoin="round" d="M20.8 3.9h1.08a1.2 1.2 0 0 1 0 2.39h-2.52"/><rect x="14.8" y="9" width="9.2" height="2.4" rx="1.2"/><rect x="18.2" y="10" width="2.4" height="9" rx="0.7"/><path d="M19.400 17.400c.8 2.600 2 3.500 3.900 3.700a.5.5 0 0 1 .5.5v.7a.5.5 0 0 1-.5.5h-7.800a.5.5 0 0 1-.5-.5v-.7a.5.5 0 0 1 .5-.5c1.900-.2 3.100-1.100 3.900-3.700z"/>'),
    'type-world': solid('<path d="M0 1.5A0.5 0.5 0 0 1 0.5 1L23.5 1A0.5 0.5 0 0 1 24 1.5L24 2.5A0.5 0.5 0 0 1 23.5 3L23 3L23 5.9A0.3 0.3 0 0 1 22.7 6.2L1.3 6.2A0.3 0.3 0 0 1 1 5.9L1 3L0.5 3A0.5 0.5 0 0 1 0 2.5z"/><g class="g-open" style="transform-origin:3.7px 7.8px;--sx:1;--sy:0.3;--i:0"><path d="M1.02 8.2A0.5 0.5 0 0 1 1.51 7.8L5.89 7.8A0.5 0.5 0 0 1 6.38 8.2L7.3 12.52A0.4 0.4 0 0 1 6.91 13L0.49 13A0.4 0.4 0 0 1 0.1 12.52z"/></g><rect x="0.8" y="14.5" width="5.8" height="8.3" rx="0.4"/><path fill="K" d="M3.500 23.0V16.7h2V23.0z"/><g class="g-open" style="transform-origin:12px 7.8px;--sx:1;--sy:0.3;--i:3"><path d="M8.3 11.2L9.3 8.2Q9.3 7.8 9.8 7.8H14.2Q14.7 7.8 14.7 8.2L15.7 11.2a1.85 1.85 0 0 1 -3.7 0a1.85 1.85 0 0 1 -3.7 0z"/></g><rect x="9.1" y="14.5" width="5.8" height="8.3" rx="0.4"/><rect fill="K" x="10.6" y="16.3" width="2.8" height="2.8" rx="0.2"/><g class="g-open" style="transform-origin:20.3px 7.8px;--sx:1;--sy:0.3;--i:6"><path d="M16.600 13C16.600 8.800 18.300 7.600 20.300 7.600S24 8.800 24 13z"/></g><rect x="17.4" y="14.5" width="5.8" height="8.3" rx="0.4"/><path fill="K" d="M18.500 23.0V16.7h2V23.0z"/>'),
    surprise: solid('<g transform="translate(.4 1.2) scale(.2375)"><path d="M4.09 24L53.5 44.16A28 28 0 0 1 40.83 85.11A48 48 0 0 1 4.09 24Z"/><g class="g-tip" style="transform-origin:34.06px 60.5px;--lean:14deg"><path d="M58 46V25A19.5 19.5 0 0 1 97 25H90V46A40 40 0 0 1 50 86A48 48 0 0 1 46 85.83A28 28 0 0 0 58 46Z"/></g></g>'),
    quiz: solid('<g class="g-squash" style="transform-origin:7px 22px;--deep:0.84"><path d="M4.200 2.200h15.600a2.200 2.200 0 0 1 2.200 2.200v11.200a2.200 2.200 0 0 1-2.200 2.200h-7.600l-4.600 4.300c-.5.5-1.100.2-1.100-.5v-3.800H4.200A2.200 2.200 0 0 1 2 15.600V4.400a2.200 2.200 0 0 1 2.200-2.200z"/><path fill="none" stroke="K" stroke-width="2.1" stroke-linecap="butt" stroke-linejoin="round" d="M9.100 8.100c0-1.900 1.300-3 3-3s3 1.100 3 2.800c0 2.200-3 2.400-3 4.500"/><circle fill="K" cx="12.1" cy="14.8" r="1.35"/></g>'),
    /* end of set */

    // traits, always ink
    late: S('M21 15A9.500 9.500 0 1 1 9.300 3 7.700 7.700 0 0 0 21 15z'),
    laptop: S('M4.500 4.500h15v10.700h-15zM1.500 18h21v1.800h-21z') + H(S('M6.500 6.500h11v6.700h-11z')),
    outdoor: S('M12 2.500c5 0 9.300 3.600 10 8.500H2c.7-4.900 5-8.500 10-8.500z') + L('M12 11v10.500'),
    alcohol: S('M6 2.500h12l-.5 5.300c-.3 3.400-2.500 5.600-5.500 5.600S6.800 11.200 6.500 7.800z') + L('M12 13v8M8 21.300h8'),
    roasts: `<g transform="rotate(35 12 12)"><ellipse cx="12" cy="12" rx="7" ry="10"/>${C('M12.500 1c-3 4.500 2.500 6.500 0 11s-2 6.500-.5 11', 1.900)}</g>`,
    cashonly: S('M1.500 6h21v12h-21z') + H(O(12, 12, 3.300) + S('M4 11h2v2H4zM18 11h2v2h-2z')),
    nolaptop: S('M4.500 4.500h15v10.700h-15zM1.500 18h21v1.800h-21z') + H(S('M6.500 6.500h11v6.700h-11z')) + C('M3.500 21.500l17-19', 5) + L('M3.500 21.500l17-19'),

    // interface
    search: '<circle cx="10.500" cy="10.500" r="6.800" fill="none" stroke-width="2.400"/>' + L('m15.700 15.700 5.300 5.300', 2.600),
    filter: L('M3 6h18M6.500 12h11M10 18h4', 2.400),
    near: S('M21 3 3 10.500l7.800 2.700L13.500 21z'),
    save: '<path fill="none" stroke-width="2.200" d="M6 3.500h12v17l-6-4.700-6 4.700z"/>',
    saved: part('squash', 12, 3, '<path stroke-width="2.200" d="M6 3.500h12v17l-6-4.700-6 4.700z"/>', '--deep:1.150;--wide:.86'),
    map: L('M9 4.500 3.500 6.800V19.500L9 17.200l6 2.300 5.500-2.300V4.500L15 6.800zM9 4.500v12.700M15 6.800v12.700', 2),
    list: L('M9.500 5.500H21M9.500 12H21M9.500 18.500H21', 2.400) + O(4.300, 5.500, 1.500) + O(4.300, 12, 1.500) + O(4.300, 18.500, 1.500),
    back: L('M20.500 12h-16M11 5l-7 7 7 7', 2.400),
    next: L('M3.500 12h16M13 5l7 7-7 7', 2.400),
    down: L('m5 9 7 7 7-7', 2.400),
    close: L('m5.500 5.500 13 13M18.500 5.500l-13 13', 2.400),
    check: L('m4 12.500 5.500 5.500L20 6.500', 2.600),
    plus: L('M12 4.500v15M4.500 12h15', 2.400),
    minus: L('M4.500 12h15', 2.400),
    pin: '<path fill-rule="evenodd" d="M12 2c4.200 0 7.300 3 7.300 7 0 5-5 8.900-7.300 12.700C9.700 17.900 4.700 14 4.700 9c0-4 3.100-7 7.300-7zm0 4a3.200 3.200 0 1 0 0 6.400A3.200 3.200 0 0 0 12 6z"/>',
    directions: L('M4.500 20.500v-7c0-2.500 1.500-4 4-4H19M14 4.500l5.500 5-5.500 5', 2.400),
    web: '<circle cx="12" cy="12" r="9" fill="none" stroke-width="2.200"/>' + L('M3.500 12h17M12 3c-4.700 5-4.700 13 0 18M12 3c4.700 5 4.700 13 0 18', 1.800),
    out: L('M8 5h11v11M18.500 5.500 5 19', 2.400),
    again: L('M19.500 12a7.500 7.500 0 1 1-2.400-5.500M17.500 2.500v4.500H13', 2.400),
    train: S('M7 2.500h10c1.800 0 2.700 1 2.700 2.700v10.500c0 1.700-.9 2.700-2.700 2.700H7c-1.800 0-2.700-1-2.700-2.700V5.200c0-1.700.9-2.700 2.700-2.700z') + H(S('M6.500 5.500h11v5.500h-11z') + O(8.200, 14.700, 1.500) + O(15.800, 14.700, 1.500)) + L('m7 19-2 3M17 19l2 3', 2),
    dot: O(12, 12, 6)
  };

  // a button wears the symbol of its most typical place, so one drawing always means one thing
  for (const [t, k] of Object.entries({ coffee: 'espresso', tea: 'tearoom', sweet: 'pastry', old: 'luncheonette', todo: 'gamecafe', cause: 'commons' })) DRAW['type-' + t] = DRAW[k];
  // asked for a category from the data ("books"), draw the kind of place that is surely meant, else its family
  const LIKE = { games: 'gamecafe', books: 'bookshop', music: 'musicspot' };
  const drawing = name => DRAW[name] || DRAW[LIKE[name]] || DRAW['type-' + byCat[name]?.id] || '';

  const paint = (name, fill, cut) => `<g fill="${fill}" stroke="${fill}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round">${drawing(name).replace(/"K"/g, `"${cut}"`).replace(/"F"/g, `"${fill}"`)}</g>`;
  // icon('tea') draws in the text colour and is cut from --k (white when unset). For a picture outside the page (a map pin) pass real
  // colours: icon('tea', {fill: '#fff', cut: '#0b7a3b', size: 48}). cls adds classes, label gives it a name for screen readers
  const icon = (name, { fill = 'currentColor', cut = 'var(--k,#fff)', size = 0, cls = '', label = '' } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="ic${cls ? ' ' + cls : ''}"${size ? ` width="${size}" height="${size}"` : ''} ${label ? `role="img" aria-label="${label.replace(/[&"<]/g, '')}"` : 'aria-hidden="true"'}>${paint(name, fill, cut)}</svg>`;

  // the bare drawing, with "F" and "K" for its two colours, for whoever sets it on another ground (signs.js)
  const raw = name => drawing(name);

  // a whole disc as one picture: the drawing at the size it has everywhere, a white edge, the saved flag. Pass the type for its colour; a kind without
  // a type is quiet grey, never a guess. disc(Site.kindOf(c) || 'cafe', Site.typeOf(c)) is any cafe
  const DISC = .64; // how much of a disc its drawing fills, on the page and on the map
  function disc(name, opts) {
    const { size = 48, edge = 2, flag = false, color, on } = opts || {};
    const t = color ? { color, on: on || WHITE } : TYPES.find(x => x.icon === name) || byCat[name] || (KINDS[name] ? { color: QUIET, on: WHITE } : { color: INK, on: WHITE });
    const k = t.color, o = on || t.on, r = size / 2, s = size * DISC / 24, m = edge + (flag ? 2 : 0), w = size + 2 * m;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="${-m} ${-m} ${w} ${w}" aria-hidden="true"><circle cx="${r}" cy="${r}" r="${r + edge / 2}" fill="${k}" stroke="#fff" stroke-width="${edge}"/>` +
      `<g transform="translate(${r - 12 * s} ${r - 12 * s}) scale(${s})">${paint(name, o, k)}</g>` +
      (flag ? `<path transform="translate(${size * .7} ${-m + 1.5}) scale(${size / 48})" d="M0 0h13v19l-6.500-5L0 19z" fill="${INK}" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/>` : '') + '</svg>';
  }

  // let a drawing do its one thing. A drawing already moving is left to finish, so pointing twice never makes it jump
  function go(svg) {
    if (!svg || still() || svg.classList.contains('go')) return;
    svg.classList.add('go'); setTimeout(() => svg.classList.remove('go'), T.scene);
  }

  return { TYPES, REST, KINDS, typeOf, kindOf, icon, raw, disc, DISC, go, names: Object.keys(DRAW), T, E, still };
})();
