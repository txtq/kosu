# Handover, Dec 23, 2026

Work moved from Edan's Mac to the cloud on branch `kosu-design`. The live site (https://txtq.github.io/kosu/, branch `gh-pages`) still shows the old design. **Do not publish until Edan says so.** The project was renamed from `nyc-cafe-finder` to `kosu` on Dec 23; the old web address no longer works.

## Where things are
- `design/site/` the new design, working. Rules and the owner's words: `design/site/SPEC.md` (newest near the top). See it: `python3 -m http.server 8771 -d design`, then `/site/`
- `design/kit/data.js`, `more.js` its data, built from `data/`:
  `python3 tools/design_data.py design/kit/data.js /tmp/d.js && python3 tools/corners.py /tmp/d.js data/work/more-base.json /tmp/m.js`, then copy both into `design/kit/`
- `design/kit/shot`, `film`, `checks/` the picture, film and click-through checks (need Playwright with Chromium and WebKit; paths in `checks/` take an output folder)
- `design/logo/README.md` all logos. `chosen/` is in use; keep the others
- `design/site/review-first-joined.json` a review not yet acted on. Two more (a first-time visitor; someone trying to break it) were stopped by the move and should be run again

## Done on Dec 23 after the review
The x on a chosen type works; the map marks the 14 best cafes (9 on a phone) at normal size and never changes on scroll, only the cafe the mouse rests on gets its name; the logo hops when pointed at; "All cafes" is underlined and opens a filter menu; Devoción, Clockface, Porto Rico and Coffee Spot Cafe are picks.

## Done on Dec 23 in the cloud
- **Hancock Cafe** is a pick. **More picks outside the center**: each was proposed by one pass and checked by a second, independent one. Notes in `research/third-pass/outer-picks-check.json`. The Chipped Cup and Pecoshitas passed as borderline and were left out.
- **Photos**: up to 8 each from the cafes' own sites, shown from their own address with credit, every one looked at. `data/media.json`: `shows` and `alt` on every photo, the place before the plate. Photos of another branch, stock pictures and pictures that look made by a computer are left out.
- **Menus**: `data/menus.json`, a short list per cafe with prices where the page gives them, the page and the day it was read. Every name and price was checked against that page.
- **Hours** from the cafes' own pages (`hours`, `hours_src`, `hours_seen` in `data/cafes.json`). The page names the real source when it is not the cafe's own site.
- **Walks**: `tools/walks.py` measures the real way along the streets to the closest station into `data/walks.json`. Run it after adding a cafe (it says at the top what it needs), then rebuild.
- `data/not-cafes.json`: staff canteens, closed campuses, boats and duplicates that stay out of the city list.
- **Instagram** opens inside the page on request, with the official embed, and can be hidden again.
- A visitor-and-breaker test found twelve more faults (fast Back presses, crossing the phone width, broken addresses, double clicks, searches for places, typos, small words, the walk map on phones, blocked storage). All are fixed. On a phone, Back now returns from the map to the list.
- Left out after the Brooklyn check: Daytime, Safir (not enough support), Like Cafe, Paneantico (borderline).
- All twelve findings in `design/site/review-first-joined.json` were gone through.

## To do
1. More hours, scores and photos for the picks that have none. Many of those have no website, or one that shuts out automatic reading.
2. Test on a real phone and in Safari. The cloud machine only has Chromium.
3. When porting: saved cafes in the new design use the key `nycCafesDesign.saved` (`design/kit/core.js`). The live site's key must be read instead, so nobody loses their saved cafes.
4. Show Edan pictures, then wait for the word to port it into `src/` and publish.

## Limits on photos and reviews
Edan asked to download photos from Instagram and elsewhere. Copying other people's photos onto a public site needs their permission, and Instagram, Google and Yelp forbid automated collection. So: show Instagram through its official embeds, show a cafe's own website photos from its own address with credit, use Commons and openly licensed pictures, and write reviews in our own words with a link. Scores may be read where a page allows it. If Edan gets a cafe's permission, its pictures can be stored.

## Working for Edan
Short, plain words, no jargon. Ask only what is theirs to decide, one question, your pick first. Say what was not tested. Use they/them.
