# Design brief: NYC cafe finder, rebuilt from zero

Edan (the owner) rejected the current version: "too dark, too cluttered and not showing a clear hierarchy of information or
design language. Rebuild." The new one "should all be in one succinct style", the map must match the theme, "the way it cues you
and shows you things should be fully thought through", and we should "play with different ways of displaying cafe information.
Focus mostly on the looks and the usability." It need not resemble his other site. Do not look at the old `src/` for style.

Someone opens this on a phone on a Saturday, or on a laptop the night before. They want to find a cafe they would love and would
not have found alone, know within a second or two whether one is for them, and go. That is the whole job.

## What a good answer is
- **One idea, applied everywhere.** Colour, type, shapes, icons, pins, map, buttons, motion and wording belong to the same system.
  You should be able to state the system in five lines, and nothing on screen should break it
- **Light, calm, alive.** Light ground, generous space, real colour used on purpose. Not dark, not beige-and-serif cafe cliche
- **Ruthless hierarchy.** At any moment one thing is clearly first, one second, the rest quiet. Each cafe in a list shows at most:
  name, where, ONE hook (usually what to order), a score if it has one, and save. Everything else waits for the detail view
- **Cues.** Everything tells you what it is, what is selected, what happens next, and how to get back. Colour or shape always
  means the same thing. List and map answer each other. Empty, loading, no-results, no-photo and no-score states are designed
- **Few controls.** One obvious way in. Filters stay folded until wanted, and what is active is always visible and removable
- **Works without photos.** Only 12 of 172 cafes have their own photo, so drawn graphics (inline SVG, made by you) carry the look,
  yet a photo must slot in beautifully when there is one. Never pass off a `near` street photo as the cafe
- **The map is part of the design.** Write your own MapLibre style from the vector tiles: your palette, your type feel, few labels,
  parks and water shaped by the theme. Pins are drawn in your system, with clear default, hover, selected, saved states.
  The 2,073 other licensed cafes (`CITY`) are a faint background layer, optional and never competing with the 172
- **Phone first, equally good on desktop.** Thumb reach, 44px targets, no sideways page scroll at 360px, 16px inputs
- Motion explains (where something came from, what changed), is short, and is off under prefers-reduced-motion

Avoid: emoji as icons, gradients-and-glass, purple, cream+serif+terracotta, neon on black, tracked tiny capitals, monospace labels,
pills everywhere, cards inside cards, borders around everything, drop shadows as decoration, text under 13px, slogans, a logo,
a brand name or a big title. Do not write filler copy about the site itself.

## Must work, for real
Browse the 172 best first; pick a vibe (`Core.MOODS`) and see the best matches with the reason; search (name, street, neighbourhood,
craving; also finds CITY places, below the 172); borough; finer filters (`Core.GROUPS`, `Core.FEATS`) one step away; open a cafe;
save; saved list; near me and drop-a-pin distance; surprise me; Google Maps link, directions, website; back always returns you
where you were. Detail shows: name, area, `known` line, what to order, who will like it (`Core.likes`) or not (`Core.skips`),
score with its sources (linked), nearest station and walk, address, since, features, photos with credit, nearby cafes.
Clear order between those, not a data dump.

## The kit (real data, do not edit or copy it)
Load in this order: `../kit/data.js` (`CAFES`, `CITY`, `STATIONS`), `../kit/core.js` (`Core`: read it, it is short), then yours.
Cafe: `id name addr boro hood zip lat lon cats[] feat[] known order since web score votes reviews[{site score of count url}]
photos{own near: [{src small page credit}]}`. `known` is 87 to 180 characters, `order` up to 67, names up to 47. 39 have no score, 2 no order.
Never invent facts, ratings, hours or quotes. Text goes in with textContent or escaped.
Map: MapLibre 5.24.2 UMD from `https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.js` (+ `.css`), vector source
`{type:'vector', url:'https://tiles.openfreemap.org/planet'}` (OpenMapTiles schema: water, waterway, landcover, park, landuse, building,
transportation, transportation_name, place, water_name, aeroway, boundary), glyphs `https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf`
(only Noto Sans Regular, Bold, Italic). Any place label you want in your own typeface can be an HTML marker, for example boroughs
and neighbourhoods. Keep the attribution visible: OpenFreeMap © OpenMapTiles © OpenStreetMap contributors.
Start with `<meta charset="utf-8">`. Google Fonts are fine. No frameworks, no build step, no other libraries. Files: `design/<slug>/index.html`, `style.css`, `app.js`.
Also set `window.PROTO = { open(id), home(), mood(label), search(text) }` for testers, and open the cafe named in `location.hash`.

## Looking at it
The server is already running at http://localhost:8771/<slug>/ . Commands (any folder):
`design/kit/shot <slug> <out.png> [--phone|--tablet] [--hash cafe-id] [--js "PROTO.mood('Tea & matcha')"] [--full]` then Read the PNG.
`design/kit/shot <slug> check` reports errors, sideways scroll, small text and small targets at four sizes.
Put screenshots in `design/_shots/<slug>/`. Good test cafes: caffe-reggio (own photo), te-company (score, street photos only),
le-phin, every-thing-goes-book-cafe-neighborhood-stage (long name), and one without a score.
Work only inside your own folder. Other people are building sibling folders at the same time: do not read theirs, do not touch
`src/`, `dist/`, `data/` or `kit/`, do not start servers, install anything, or use git.
