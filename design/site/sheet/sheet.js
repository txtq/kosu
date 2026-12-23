/* Shows every shared drawing and wash. #only=types,kinds,blank,ui,washes,blind picks parts of the sheet. */
(() => {
  const only = new URLSearchParams(location.hash.slice(1) || location.search).get('only'), { TYPES, KINDS, icon, disc, names, typeOf, kindOf } = Site;
  const add = (id, title, html) => { if (!only || only.split(',').includes(id)) document.body.insertAdjacentHTML('beforeend', `<h2>${title}</h2><section id="${id}">${html}</section>`); };
  const kinds = Object.keys(KINDS), byKind = {};
  for (const c of CAFES) (byKind[kindOf(c)] ||= []).push(c);
  // the colours a kind really comes in, the commonest first
  const tones = k => { const n = {}; for (const c of byKind[k] || []) { const t = typeOf(c); if (t) n[t.id] = (n[t.id] || 0) + 1; } return Object.keys(n).sort((a, b) => n[b] - n[a]).map(id => TYPES.find(t => t.id === id)); };
  const round = (k, t, d) => `<i class="disc${t ? ' t-' + t.id : ''}" style="--d:${d}px">${icon(k)}</i>`;
  const wash = (t, i) => { const pins = !t.id ? '' : [[60, 50], [130, 95], [200, 40]].map(([x, y], n) => `<image href="data:image/svg+xml,${encodeURIComponent(disc(kinds[(i * 3 + n) % kinds.length], { size: 34, flag: n === 1, color: t.color, on: t.on }))}" x="${x - 19}" y="${y - 19}"/>`).join('');
    return `<figure><svg width="260" height="150"><path fill="#fff" d="M0 0h260v150H0z"/><path fill="${t.water}" d="M0 0h40l-14 70 24 40-20 40H0zM210 0h50v150h-90l14-60z"/><path fill="${t.park}" d="M80 20h36l-10 60H70z"/><path stroke="#dfe4e7" stroke-width="2" d="M40 0 190 150M100 0 60 150M30 90l160-50"/>${pins}</svg><figcaption>${t.label || 'At rest'} ${t.water} ${t.park}</figcaption></figure>`; };

  add('types', 'Seven families', TYPES.map(t => `<figure style="width:120px">${round(t.icon, t, 72)}<figcaption style="font-size:16px;font-weight:700">${t.label}</figcaption></figure>`).join(''));
  add('kinds', 'Kinds at 26, 44 and 96', kinds.map(k => { const t = tones(k)[0]; return `<figure>${round(k, t, 26)}${round(k, t, 44)}${round(k, t, 96)}<figcaption>${KINDS[k].label}, ${(byKind[k] || []).length}</figcaption></figure>`; }).join(''));
  add('blank', 'Without names, grey, as small as the map draws them', kinds.concat('type-world').map(k => disc(k, { size: 26, color: 'var(--quiet)', on: '#fff' })).join(''));
  add('ui', 'Traits and interface at 20, 24 and 64', names.filter(n => !KINDS[n] && !n.startsWith('type-')).map(n => `<figure class="ui"><span class="small">${icon(n)}</span>${icon(n)}<span class="big">${icon(n)}</span><figcaption>${n}</figcaption></figure>`).join(''));
  add('washes', 'Washes, with pins as the map draws them', [{ ...Site.REST }, ...TYPES].map(wash).join(''));
  const M = { Normal: '1 0 0 0 1 0 0 0 1', Protan: '.152 1.053 -.205 .115 .786 .099 -.004 -.048 1.052', Deutan: '.367 .861 -.228 .280 .673 .047 -.012 .043 .969', Tritan: '1.256 -.077 -.179 -.078 .931 .148 .005 .691 .304' };
  add('blind', 'Under simulated colour blindness', Object.entries(M).map(([n, m]) => { const v = m.split(' '); return `<svg width="0" height="0" style="position:absolute"><filter id="f${n}" color-interpolation-filters="linearRGB"><feColorMatrix values="${[0, 3, 6].map(i => v.slice(i, i + 3).join(' ') + ' 0 0').join(' ')} 0 0 0 1 0"/></filter></svg><div style="filter:url(#f${n})">${n}<br>${TYPES.map(t => round(t.icon, t, 60)).join('')}<br>${TYPES.map(t => `<i style="display:inline-block;width:64px;height:30px;background:${t.water}"></i>`).join('')}</div>`; }).join(''));
  // point at anything to see its gesture; Sheet.all() plays them together
  document.addEventListener('pointerover', e => Site.go(e.target.closest('svg')));
  window.Sheet = { all: () => document.querySelectorAll('svg.ic').forEach(Site.go) };
})();
