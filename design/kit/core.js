// Shared logic for the design prototypes: labels, matching, search, distance, saved list. No styling and no DOM here.
window.Core = (() => {
  'use strict';
  // [id, label, pictogram]
  const GROUPS = [
    { id: 'craft', label: 'Coffee craft', cats: [['specialty', 'Specialty coffee & roasters']] },
    { id: 'asia', label: 'Asia', cats: [['japanese', 'Japanese & kissaten'], ['tea', 'Tea houses & matcha'], ['korean', 'Korean'],
      ['chinese', 'Chinese, Taiwanese & Hong Kong'], ['seasia', 'Vietnamese & Southeast Asian'], ['southasia', 'Chai & South Asian']] },
    { id: 'mideast', label: 'Middle East & Mediterranean', cats: [['mideast', 'Yemeni & Middle Eastern'], ['mediterranean', 'Turkish, Greek & Balkan']] },
    { id: 'europe', label: 'Europe', cats: [['italian', 'Italian espresso bars'], ['french', 'French cafes & patisseries'], ['nordic', 'Nordic'],
      ['easteuro', 'Eastern & Central European']] },
    { id: 'world', label: 'Latin America, Africa & Oceania', cats: [['latin', 'Latin American & Caribbean'], ['african', 'Ethiopian & African'],
      ['aussie', 'Australian & Kiwi']] },
    { id: 'concept', label: 'Cafe plus something', cats: [['books', 'Bookstore cafes'], ['games', 'Board games & play'], ['animals', 'Cat & dog cafes'],
      ['plants', 'Plants & flowers'], ['music', 'Vinyl & listening'], ['art', 'Art, craft & makers'], ['hobby', 'Bike, moto & shop hybrids']] },
    { id: 'character', label: 'Character', cats: [['oldschool', 'Historic & old-school'], ['dessert', 'Dessert & pastry'], ['vegan', 'Vegan & plant-based'],
      ['community', 'Mission-driven & community']] }
  ];
  // [id, short note, pictogram]
  const FEATS = [['late', 'Open late (9pm+)'], ['laptop', 'Laptop friendly'], ['outdoor', 'Garden or patio'], ['alcohol', 'Wine, beer or cocktails too'],
    ['roasts', 'Roasts its own beans'], ['cashonly', 'Cash only'], ['nolaptop', 'No laptops']];
  // quick vibes: each switches on a bundle of tastes and traits
  const MOODS = [['Serious coffee', ['specialty', 'roasts']], ['Tea & matcha', ['tea', 'japanese']], ['Sweet tooth', ['dessert', 'french']],
    ['Old New York', ['oldschool', 'italian']],
    ['Travel by cup', ['mideast', 'mediterranean', 'latin', 'african', 'seasia', 'southasia', 'korean', 'chinese', 'nordic', 'easteuro', 'aussie']],
    ['Something to do', ['games', 'books', 'animals', 'plants', 'music', 'art', 'hobby']], ['Night owl', ['late', 'alcohol']],
    ['Laptop day', ['laptop']], ['Sit outside', ['outdoor']], ['Good cause', ['community', 'vegan']]];
  const LIKE = { specialty: 'you care where the beans come from and how they are brewed', japanese: 'you like Japanese cafe culture and careful sweets',
    tea: 'you would rather have tea or matcha than coffee', korean: 'you like Korean cafe style and desserts', chinese: 'you want Hong Kong milk tea, Taiwanese bakes or Chinese tea',
    seasia: 'you like Southeast Asian flavors in your cup', southasia: 'you want proper chai', mideast: 'you want Yemeni or Middle Eastern coffee, spiced and made to share',
    mediterranean: 'you like Turkish, Greek or Balkan coffee and a slow table', italian: 'you like your espresso short and Italian', french: 'you are here for the pastry case',
    nordic: 'you like light roasts, cardamom buns and calm rooms', easteuro: 'you like old-world cakes and Central or Eastern European comfort',
    latin: 'you want Latin American or Caribbean coffee and baking', african: 'you want Ethiopian or other African coffee traditions', aussie: 'you like a flat white and a good brunch plate',
    books: 'you like to browse shelves with a drink in hand', games: 'you want something to play while you sip', animals: 'you want animal company with your visit',
    plants: 'you like being surrounded by plants and flowers', music: 'you care what is playing and how it sounds', art: 'you like art, craft or making things around you',
    hobby: 'you like a shop to poke around alongside the coffee', oldschool: 'you like places with decades of history', dessert: 'you have a sweet tooth',
    vegan: 'you eat plant-based', community: 'you like your money going to a cause or a neighborhood', late: 'you want somewhere open in the evening',
    laptop: 'you need to get some work done', outdoor: 'you want to sit outside', alcohol: 'you might switch to wine or a cocktail', roasts: 'you want beans roasted in-house' };
  const SKIP = { nolaptop: 'you need to work on a laptop', cashonly: 'you only carry a card', animals: 'you are allergic to pets or just want a quick coffee to go' };
  const BOROUGHS = ['Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'];
  const CAT = {}, CAT_GROUP = {}, FEAT = Object.fromEntries(FEATS);
  for (const g of GROUPS) for (const [id, label] of g.cats) { CAT[id] = label; CAT_GROUP[id] = g.id; }
  const LABEL = id => CAT[id] || FEAT[id];
  const fold = s => String(s || '').toLowerCase().replace(/ø/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const miles = (a, b) => Math.hypot((a.lon - b.lon) * 52.4, (a.lat - b.lat) * 69); // two {lat, lon}
  const fmtMiles = m => m < 0.1 ? Math.round(m * 5280 / 50) * 50 + ' ft' : m.toFixed(m < 10 ? 1 : 0) + ' mi';
  for (const c of CAFES) c.hay = fold([c.name, c.hood, c.boro, c.addr, c.zip, c.known, c.order, ...c.cats.map(LABEL), ...c.feat.map(LABEL)].join(' '));
  for (const c of CITY) { c.city = true; c.cats = []; c.feat = []; c.hay = fold([c.name, c.addr, c.boro, c.zip].join(' ')); }
  const byId = Object.fromEntries([...CAFES, ...CITY].map(c => [c.id, c]));
  try { // a link shared before the cafe became a pick still opens it
    const old = decodeURIComponent(location.hash.slice(1)), now = (window.MOVED || {})[old]; if (!byId[old] && byId[now]) history.replaceState(history.state, '', '#' + now);
  } catch (e) { /* a broken address asks for nothing */ }
  // sort strength: scores with few votes are pulled toward a typical 4.2, so a 5.0 from a dozen people does not lead
  const rank = c => c.score ? (c.score * c.votes + 4.2 * 40) / (c.votes + 40) : 4;
  // picks = category and feature ids. level 2 = great match, 1 = match, 0 = outside
  function match(c, picks) { const hits = picks.filter(k => c.cats.includes(k) || c.feat.includes(k));
    return { hits, level: !hits.length ? 0 : hits.length > 1 || hits.includes(c.cats[0]) ? 2 : 1, points: hits.reduce((s, k) => s + (c.cats[0] === k ? 3 : 2), 0) }; }
  // {q, boro, picks, only: set of ids, from: {lat, lon}, city: true to search the licensed list instead} -> sorted cafes
  function find({ q = '', boro = '', picks = [], only = null, from = null, city = false } = {}) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return (city ? CITY : CAFES).filter(c => (!boro || c.boro === boro) && (!only || only.has(c.id)) && words.every(w => c.hay.includes(w)) && (city || !picks.length || match(c, picks).level))
      .map(c => ({ c, m: match(c, picks), d: from ? miles(c, from) : 0 }))
      .sort((a, b) => b.m.points - a.m.points || a.d - b.d || (city ? a.c.chain - b.c.chain : rank(b.c) - rank(a.c)) || a.c.name.localeCompare(b.c.name)).map(x => x.c);
  }
  const likes = c => [...c.cats, ...c.feat].map(k => LIKE[k]).filter(Boolean), skips = c => [...c.feat, ...c.cats].map(k => SKIP[k]).filter(Boolean);
  function station(c) { let best = null, bd = 9; for (const [lon, lat, name] of STATIONS) { const d = miles(c, { lon, lat }); if (d < bd) { bd = d; best = name; } } return bd < 1.5 ? { name: best, miles: bd, walk: Math.max(1, Math.round(bd * 20)) } : null; }
  const nearby = (c, n = 4) => CAFES.filter(o => o !== c).map(o => [miles(c, o), o]).sort((a, b) => a[0] - b[0]).slice(0, n).map(([d, o]) => ({ cafe: o, miles: d }));
  const place = c => c.name + ', ' + c.addr + ', ' + (c.boro === 'Manhattan' ? 'New York' : c.boro) + ', NY ' + (c.zip || '');
  const links = c => ({ google: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(place(c)), directions: 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(place(c)) });
  /* What is saved stays on this device, under the names the first version of the site used, so nobody loses anything.
     A cafe that has become a pick since got a new id (window.MOVED). Ids nobody knows now are kept in storage but not shown */
  const set = key => { const lost = []; let s = new Set(), kept = true;
    try { for (const id of JSON.parse(localStorage.getItem(key) || '[]')) { const now = byId[id] ? id : (window.MOVED || {})[id]; if (byId[now]) s.add(now); else lost.push(id); } } catch (e) { s = new Set(); }
    return { has: id => s.has(id), all: s, kept: () => kept, toggle(id) { s.has(id) ? s.delete(id) : s.add(id); try { localStorage.setItem(key, JSON.stringify([...s, ...lost])); kept = true; } catch (e) { kept = false; /* in memory only */ } return s.has(id); } }; };
  return { GROUPS, FEATS, MOODS, BOROUGHS, CAT, CAT_GROUP, FEAT, LABEL, byId, rank, match, find, likes, skips, station, nearby, miles, fmtMiles, place, links, saved: set('nycCafes.saved.v1'), been: set('nycCafes.been.v1') };
})();
