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

## To do, in the order Edan cares about
1. **Hancock Cafe**, 176 Rivington St (city id nyc-50186933): research, check, add as a pick like the four in `research/third-pass/owner-four.json`.
2. **More picks outside the center**, "all over the four boroughs". Now 77 Manhattan, 59 Brooklyn, 25 Queens, 7 Bronx. Look hardest in the Bronx, eastern and southern Queens, southern and eastern Brooklyn, upper Manhattan. The bar stays: truly good, small amazing places welcome, none added to fill a quota. Every new fact is checked by a second, independent pass.
3. **As much as possible on as many cafes as possible**, picks first: photos, menus, reviews, scores from several sources blended into one average, hours, Instagram. 79 picks have no website photos.
4. **Photo galleries and menus**, shown thoughtfully: a photo of the room first, food later; menus as a short readable list with prices and the date seen, linked to the source.
5. **A better way to show Instagram.** Today it is one tall embed that is grey until it answers. Ideas: a compact strip that opens on request, single official post embeds, never an empty box.
6. The review's findings (walking times too short, search for "laptop" or "open now", phone map after the quiz) and "Seen in the first joined version" in SPEC.md.
7. Test everything on phone and desktop in Chromium and WebKit, show Edan pictures, then wait for the word to port it into `src/` and publish.

## Limits on photos and reviews
Edan asked to download photos from Instagram and elsewhere. Copying other people's photos onto a public site needs their permission, and Instagram, Google and Yelp forbid automated collection. So: show Instagram through its official embeds, show a cafe's own website photos from its own address with credit, use Commons and openly licensed pictures, and write reviews in our own words with a link. Scores may be read where a page allows it. If Edan gets a cafe's permission, its pictures can be stored.

## Working for Edan
Short, plain words, no jargon. Ask only what is theirs to decide, one question, your pick first. Say what was not tested. Use they/them.
