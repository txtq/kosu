# Verification brief: NYC niche cafe finder

You are an independent fact-checker. Another researcher compiled the cafes in your chunk file for a published
map app. You did not see their work and must not trust it. Today is December 22, 2026. A closed cafe, a wrong
address or a wrong claim in the published app is a failure, so be strict: if you cannot confirm it, say so.

For EVERY cafe in your chunk, check from scratch:

1. OPEN NOW? Find direct evidence the cafe is operating in late 2026 at this location: its own website or
   Instagram showing current activity, a late-2026 article or listing, or a current business listing with
   recent activity. Also search "<name> <neighborhood> closed" for closure or relocation news.
   status = "open" | "closed" | "moved" | "unverifiable".
2. ADDRESS. Confirm the street address from the cafe's own site or two agreeing current sources. If the given
   address is wrong or the cafe moved, give the correct one.
3. GEOCODE the confirmed address yourself with WebFetch (URL-encode the text):
   https://geosearch.planninglabs.nyc/v2/search?text=<house number street, borough>&size=1
   prompt: "Return the coordinates [lon, lat], label, neighbourhood and borough of the first feature exactly as in the JSON."
   The returned label must have the same house number and street. Keep Queens hyphenated house numbers.
   Copy digits exactly. If it will not geocode, set lat/lon null.
4. IS IT A CAFE? It must be a place where a visitor can get coffee, tea or similar drinks and has at least
   some seating, with the niche identity described. Flag: big chain (more than about 6 locations), full
   restaurant or bar, takeout-only counter, retail-only shop, appointment-only.
   fit = "ok" | "chain" | "not_a_cafe" | "borderline" (explain).
5. CLAIMS. Check each given claim and list every one that is wrong or unsupported, with the correction:
   categories, features (late = regularly open to 9pm or later; laptop; nolaptop; outdoor; alcohol; roasts;
   cashonly), known_for, order (the item must really be on the menu), since (opening year), neighborhood.
   If you cannot find support for a feature or the since year, say "unsupported" so it can be removed.
6. WEBSITE. Give the cafe's official site as an https:// URL that loads (WebFetch upgrades http to https, so
   a successful fetch means https works), or its official Instagram URL, or null. Do not give Google Maps,
   Yelp or ordering-platform links unless that is the only official presence (then say so in "note").

Write original text only; never copy sentences from sources.

## Output
Write a JSON array to the output path in your task message, one object per cafe, in the chunk's order:
{
  "id": "same id as in the chunk",
  "name": "name as the cafe writes it (correct it if the chunk has it wrong)",
  "status": "open",
  "fit": "ok",
  "address": "confirmed street address only",
  "zip": "10012",
  "lat": 40.729982, "lon": -74.000229,
  "geocode_label": "126 MACDOUGAL STREET, New York, NY, USA",
  "website": "https://...",
  "corrections": {"since": null, "features.late": false, "order": "..." },   // only fields that must change; {} if none
  "evidence": "One or two sentences: what proves it is open now and where the address came from.",
  "sources": ["https://...", "https://..."],   // pages you actually opened or saw in results, no Google Maps links
  "sure": true,                                // false if any doubt remains about status or address
  "note": ""
}
IMPORTANT: save your progress. After every 5 cafes, rewrite the output file with everything checked so far
(valid JSON each time), so nothing is lost if you are interrupted. When finished, validate that the file parses
and contains one object per chunk entry, then reply with: the path, counts by status and fit, and a short list
of every cafe that is not (open + ok + sure) with the reason. Keep the reply short.
