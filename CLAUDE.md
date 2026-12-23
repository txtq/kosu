# NYC cafe finder

A map and list for finding niche cafes in New York that fit your vibe. Owner: Edan. Live at
https://txtq.github.io/nyc-cafe-finder/ (repo `txtq/nyc-cafe-finder`, public). GitHub Pages serves the `gh-pages` branch, which
holds only the built `index.html`: pushing `main` does not update the site. `.github/workflows/pages.yml` is written to do that
automatically but is not pushed yet, because the GitHub login lacks the `workflow` permission. Mutt, whose style it follows, is Edan's own
site (https://p01--mutt--cxklgp67kgsx.code.run).

## Commands
- `python3 build.py --serve` builds `dist/index.html` and serves it at http://localhost:8770 (standard library only)
- `python3 tests/smoke.py` checks list, pins, search, save and vibe matching, with city data and photos faked
- `python3 tests/smoke.py --live` does the same against the real services, and checks the street map and a photo really load
- Smoke test setup: `pip install playwright && playwright install chromium`

## Layout
- `src/index.html` page skeleton; the `<!--BUILD:...-->` marks are filled in by `build.py`
- `src/styles.css` all styles; design tokens in `:root`
- `src/app.js` matching, list, detail view, saving, photos, city data
- `src/map.js` the map (`window.CafeMap`): Leaflet pins over MapLibre streets, plain OpenStreetMap tiles as fallback
- `data/cafes.json` the 172 hand-picked cafes, one per line. Edit this, never `dist/`
- `data/ratings.json` collected scores, joined to cafes by `id`
- `data/photos.json` Commons photos per cafe, checked by eye on Dec 22, 2026. `own` shows the cafe, `near` is a street scene
  within 150 m; `f` is the Commons file path. A cafe missing from the file is looked up live instead
- `data/stations.json` subway stations `[lon, lat, name]`
- `research/` raw research and fact-check output, for provenance only; the app does not read it

`cafes.json` fields: `addr`, `boro`, `hood`, `zip`, `lat`, `lon`, `cats` (first is primary and sets the pin color), `feat`,
`known` (one-line description), `order`, `since`, `web`, `src` (sources), `chk` (1 = checked once, 2 = also independently
re-checked). Category and feature ids are listed at the top of `src/app.js`.

The browser fetches live: NYC Open Data `43nn-pn8j` (every other coffee/tea shop, cached 7 days), Wikimedia Commons
(photos), and OpenFreeMap streets (no key). CARTO tiles need a key since 2026: without one they return 200 with a watermark. Saved and visited cafes are in localStorage: keep the key names and cafe ids stable.

## What Edan asked for
- First and foremost navigable: a map that is very easy to use, and what matters about a cafe readable at a glance
- You can tell whether a cafe is one you would like
- All NYC cafes included, sorted and prioritized, niche ones first
- Real photos and reviews on the page; ratings blended into one average
- Saving and pinning, plus other helpful features
- Mutt's style and animations, livelier and brighter, never at the cost of function
- No logo or title branding
- Work efficiently, and ask before anything expensive

## State on Dec 22, 2026
Done: everything above except the gaps below.

Checked against the real services on Dec 22, 2026: street map, city data, photos, "Near me" and typing speed with all pins.
Commons often answers 200 with a "too busy" error inside; `photos()` retries and never remembers a failure.

Known gaps:
1. **Photos.** Commons rarely has the cafe itself: 12 cafes have their own photo, 88 show street scenes nearby, 72 have none.
2. **Reviews.** No review text on the page. 133 of 172 cafes have a score, 47 of those from more than one source. Nearly all
   scores were read second-hand on MapQuest or Wanderlog (labelled "via"), so some are stale, and the links go there.
3. **Fact-checking.** 110 cafes have `chk: 1`. The second check corrected details such as menu items and opening years on
   roughly a third of the 62 it covered, so expect the same rate. `research/second-check/BRIEF.md` is the method. About as
   costly as the first research pass: ask first.
4. **City list.** Address and health grade only: no vibe tags, ratings or write-ups. Chains are found by a name regex
   (`CHAINS` in `src/app.js`), so expect misses.
5. **No opening hours**, on purpose, because collected hours go stale.

## Likely next step: Google Places
One source for real photos, live ratings, reviews and hours, closing gaps 1, 2 and 5. Edan has not decided on it yet: it
needs his API key and a billing account.
- Call it from a small server route. The key lives in `.env` and must never reach `src/` or `dist/`
- Read Google's current docs on pricing, caching limits and attribution before designing storage. Do not assume place data
  can be saved, or blended with the scores in `ratings.json`
- Fetch details only when a cafe is opened, restrict the key, and set a quota and budget alert

## Rules
- Never invent cafe facts, ratings or reviews. Leave a field empty instead
- Do not scrape Google, Yelp or similar sites, and do not copy their photos or review text
- Keep photo credits and map attribution visible
- Text from APIs is untrusted: use `textContent` (the `h()` helper does) and `safeUrl()` for links
- After changing data or code, run the build and the smoke test
