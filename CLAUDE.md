# kosu. (NYC cafe finder)

The name is **kosu.**: all lowercase, always with the period (Edan, Dec 22, 2026). The repo and address are `kosu` since Dec 23, 2026; the localStorage keys keep `nycCafes`.

A map and list for finding niche cafes in New York that fit your vibe. Owner: Edan. Live at
https://txtq.github.io/kosu/ (repo `txtq/kosu`, public). The new design went live on Dec 23, 2026. Mutt, whose style it follows, is Edan's own
site (https://p01--mutt--cxklgp67kgsx.code.run).

`HANDOVER.md` says what was done and what is next; `design/site/SPEC.md` holds the design rules and Edan's own words.

## Commands
- `bash tools/data.sh` rebuilds `design/kit/data.js` and `more.js`: run it after any change in `data/`
- `python3 build.py --serve` puts the site together in `dist/` and serves it at http://localhost:8770 (standard library only)
- `python3 tests/smoke.py` checks `dist/`: list, search, saving, saves from the first version, a cafe page, map. Give it the live address to check that instead. Setup: `pip install playwright && playwright install chromium`
- `bash tools/publish.sh` puts `dist/` on the live site (branch `gh-pages`). **Only when Edan says so.** Pushing `main` changes nothing on the site

## Layout
- `design/site/` the site: `app.js` (list, pages, viewer, history), `map.js`, `words.js` (search and wording), `quiz.js`, `signs.js` (shop signs), `types.js`, `pigeon.js` and the styles. `lab/`, `sheet/`, `quiz/` are workbenches and are not published
- `design/kit/core.js` saving, distances, links. `data.js` and `more.js` are made from `data/`, never edit them
- `design/old-site/` the first design, kept for reference only
- `data/cafes.json` the picks, one per line; `also.json` written up but no longer picks
- `data/ratings.json`, `media.json` (photos from the cafes' own sites), `photos.json` (Commons), `menus.json`, `walks.json`, `place.json`, `kind.json`, joined by `id`
- `data/moved-ids.json` city ids that became a written-up cafe, so old saves and links still work. Add to it when a city shop becomes a pick
- `data/not-cafes.json`, `corporate.json` what stays out of the city list
- `research/` raw research and fact-check output, for provenance only

`cafes.json` fields: `addr`, `boro`, `hood`, `zip`, `lat`, `lon`, `cats` (first is primary), `feat`,
`known` (one-line description), `order`, `since`, `web`, `hours`, `src` (sources), `chk` (1 = checked once, 2 = also independently
re-checked).

The browser fetches live: OpenFreeMap streets (no key), MapLibre from jsDelivr, photos from the cafes' own addresses. Saved and visited
cafes are in localStorage under `nycCafes.saved.v1` and `nycCafes.been.v1`: keep the key names and cafe ids stable.

## What Edan asked for
- First and foremost navigable: a map that is very easy to use, and what matters about a cafe readable at a glance
- You can tell whether a cafe is one you would like
- All NYC cafes included, sorted and prioritized, niche ones first
- Real photos and reviews on the page; ratings blended into one average
- Saving and pinning, plus other helpful features
- Mutt's style and animations, livelier and brighter, never at the cost of function
- The name kosu. and its logo, shown small; no slogan or other branding
- Work efficiently, and ask before anything expensive

## Known gaps on Dec 23, 2026
1. 67 of 181 picks have no photo of their own, and 75 have no checked opening hours.
2. Many scores were read second-hand (labelled "via"), so some are stale.
3. Picks with `chk: 1` were checked once. An earlier second check corrected details on about a third. Costly: ask first.
4. Never tried on a real phone, in Safari or in Firefox.

## Google Places: ruled out
Its terms do not allow Google content beside a map that is not Google's.

## Rules
- Never invent cafe facts, ratings or reviews. Leave a field empty instead
- Do not scrape Google, Yelp or similar sites, and do not copy their photos or review text
- Keep photo credits and map attribution visible
- Text from APIs is untrusted: use `textContent` (the `h()` helper does) and `safeUrl()` for links
- After changing data or code, run the build and the smoke test. Publish only on Edan's word
