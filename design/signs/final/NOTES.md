# The seven signs

Open `http://localhost:8771/signs/final/` for the signs (Again, Next name, Phone width) and `.../signs/final/page.html` for the page
(`?type=tea` picks a type, `#caffe-reggio` opens a cafe). Pictures and film strips are in `shots/`.

| Take these | For |
|---|---|
| `signs.js`, `signs.css`, `fonts/` | the site needs only these three, plus `design/icons/final/set.json` |
| `index.html`, `page.html`, `page.css`, `page.js`, `demo.js` | the demonstration. Do not copy them: `demo.js` is a snapshot of the cafe data and will go stale |

## What each sign means
Each sign is one real New York way of making a sign, and each has one flaw, never more.

| Type | Sign | Why | Its flaw | How it arrives | Done after |
|---|---|---|---|---|---|
| Serious coffee | iron plate with round cellar glass, SoHo and Tribeca | precise, heavy, made to be used | one dead light | cellar lights come on from left to right | 950 ms |
| Tea & matcha | tile name tablet | small pieces set by hand | one tile of the wrong colour | tiles are set across the name | 880 ms |
| Sweet tooth | show cards taped inside a bakery case | how a bakery counter talks | cards hang crooked | cards slapped on, then the score star | 690 ms, 790 with three cards |
| Old New York | red neon in a dark window | the tube nobody replaced | one letter comes on late | stutters, then catches | 1090 ms |
| Around the world | vinyl awning on a pipe frame | the first sign a family puts up | the edge has come loose at one end | cranked down from half way, the edge swings | 840 ms |
| Something to do | movable letters of a small movie house | what is on tonight | one crooked letter | letters pushed together, bulbs run once | 740 ms |
| Good cause | poster pasted on a green fence, over POST NO BILLS | no money, so paper and paste | a torn corner | slapped on, then the sticker | 660 ms |

## What makes them one system
- Same outer box, same places on all seven: name in the middle; along the bottom the place symbol, kind and area at the left, score at the right; the street corner
  on a pole above the top right. The pole ends behind the sign, so it never covers a word or hangs in the air.
- Light from the upper left, one hard shadow (3 right, 4 down), no gradients on letters.
- Street green is used for street plates only. The fence is a greyer green and the tea sign a light matcha for that reason.
- Everything except the sign stays Overpass on white. One sign per screen.

## Sizes
Width 330 to 760 px. Height follows from the width: `clamp(188, 126 + width / 5, 280)`, plus 60 px for the plates when there is a corner.
358 wide is 198 + 60 high, 605 is 247 + 60, 760 is 278 + 60. The space is held from the first moment, so nothing below jumps when the fonts arrive.
Type buttons are 84 px high (88 on a phone, 92 wide, scrolling sideways). The sign in the title line is 46 px high (42 on a phone).
On phones the title sign leaves out the symbol for the two longest names, so the line stays whole.

## Calls
```js
Signs.symbols('icons/set.json')                       // once, before the first sign
Signs.sign(el, {type, name, line, corner, score, symbol, tag: 'h1', still})   // sets it, plays the entrance, refits when el changes width
Signs.enter(el); Signs.leave(el)                      // both return a promise; leave takes 200 ms
const rack = Signs.buttons(el, {value, onPick(type, box)})   // type is null when switched off. rack.set(type)
Signs.title(el, type, box)                            // carries the sign up from box the first time; after that the next one rolls in
Signs.plates(corner)                                  // street plates for the first three rows, as html
Signs.face(type, 1, name, symbol)                     // the small flat sign, used on the map at the door
```
`score` and `corner` may be missing; nothing is shown in their place. `symbol` is a name from `set.json`; without it the type's own symbol is used.

## Putting it into design/site
1. Copy the three items and `set.json`. Load `signs.css` before `style.css`, `signs.js` after `types.js`. `signs.css` also brings Overpass, so the Google Fonts link can go.
2. `signOf(c)` in `app.js`: return an empty `<div class="sign">` and call
   `Signs.sign(el, {type: Site.typeOf(c).id, name: c.name, line: kind and area, corner: W.corner(c), score: c.score, symbol, tag: 'h1'})`.
   Put it in the page straight away: a sign that has no width yet is drawn later, without its entrance.
   Check `Site.typeOf(c)` first. A city cafe with no known type has no sign and keeps the plain grey heading.
3. `stage()` in `app.js` floods the panel with the type's colour and lands the disc on `.s-pic`. The new signs hang on white and have no `.s-pic`, so drop the flood and
   the travelling disc: show the white page and let the sign's own entrance be the event. `.page` needs a white background and `.back` ink letters.
4. `typeButton` and the `#types` row: replace with one call to `Signs.buttons`. In the title, use `Signs.title` where the filled type word stands now.
5. Rows: `Signs.plates` replaces `cornerOf`. On a phone the two plates lie flat side by side (the rules are in `page.css` under `.row .pl`).
6. Map: keep the paler water. If the site's own water colours in `types.js` stay, nothing else is needed. Keep parks darker than any water.
   At the opened cafe, hang the name below the door when the station is uptown of it, so it never covers the walk (`.pin.low`).
7. The tiles are worked out in a background worker made from a `blob:` address, so the page does not stall. If the site ever gets a content policy, allow `worker-src blob:`;
   without it the same work runs on the page in small steps. The tiles start about a third to three quarters of a second after opening, later on a slow phone; the name is ordinary text and readable at once.

## Letters
Five faces, 136 KB, all SIL Open Font License 1.1, licence beside each file: Overpass (page, plates, small lines), Archivo (iron, tile, movable letters, poster),
Caprasimo (awning), Borel (neon), Kosu Showcard (cards). The last is a cut-down Merienda under another name, because its licence reserves the name.
Caprasimo and Borel know western accents only. A name with other letters (Sữa, Sōrate) is set whole in Archivo, never in two faces.
A sign shows capitals with CSS only: the page keeps the cafe's own spelling, and a screen reader hears the name once.

## Checked
- All 164 names in the demonstration data at 330, 358, 469, 605 and 760 px, in Chromium and in Safari's engine: nothing leaves its sign or runs into the score.
- Contrast of the colours used, worked out in pairs: lowest is 6.4 (neon tube on its brightest glow). While the neon stutters, for about a third of a second, it is lower.
- Reduced motion shows the finished sign at once.
- In the film tool every entrance ran at 60 pictures a second in Chromium with no gap over 34 ms. In Safari's engine six of the seven did; the tile sign had one
  41 ms gap, measured before its work moved to the background and not filmed there again since.
- Opening a whole cafe page in Safari's engine still drops frames when the computer is busy. It is the same with the tile sign and the neon sign,
  so it most likely comes from the demonstration's drawn map, which the site does not use. A measurement on a quiet computer is missing.
- Not tried on a real phone.
