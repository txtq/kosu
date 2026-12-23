# Research brief: NYC niche cafe finder

You are one of several research agents building the dataset for a published "niche cafes of NYC" map app.
Each agent covers a different area, so stay inside YOUR area (given in your task message).
Today's date is December 22, 2026. Accuracy matters more than volume: a closed cafe or a wrong address in the
final app is a failure. When in doubt, leave it out.

## What counts as a niche cafe
A cafe (coffee, tea, or a cafe-format bakery / dessert spot where you can sit with a drink) with a clear,
specific identity: a cuisine or coffee culture, a hobby, a subculture, a concept, or real history. Cover ALL
kinds of taste, not only third-wave coffee. Look for every category below that exists in your area.

Exclude: big chains (Starbucks, Dunkin, Blue Bottle, Bluestone Lane, Gregorys, Joe Coffee, Think, Birch,
Paris Baguette, Maman, La Colombe, Variety, Partners, etc.) and generic coffee shops with nothing distinctive.
A small local group (2 to 6 shops) is fine: list ONE location, the original or flagship in your area.
Exclude full restaurants and bars that merely serve coffee. Exclude anything permanently closed, "temporarily
closed", pop-up only, or announced but not open yet.

## Categories (use these exact ids; 1 to 3 per cafe, most defining first)
- specialty : Specialty coffee and roasters (serious single-origin, pour-over, roasts own beans)
- japanese : Japanese cafes and kissaten
- tea : Tea houses and matcha (any tradition)
- korean : Korean cafes
- chinese : Chinese, Taiwanese and Hong Kong style cafes and bakeries
- seasia : Vietnamese, Thai, Filipino, Indonesian, Malaysian cafes
- southasia : Chai and South Asian cafes
- mideast : Yemeni and Middle Eastern coffee houses
- mediterranean : Turkish, Greek and Balkan cafes
- italian : Italian espresso bars and caffes
- french : French cafes and patisseries
- nordic : Scandinavian and Nordic cafes
- easteuro : Eastern and Central European cafes (Polish, Hungarian, Ukrainian, Russian, Georgian, Austrian, German)
- latin : Latin American and Caribbean cafes
- african : Ethiopian and other African cafes
- aussie : Australian and New Zealand style cafes
- books : Bookstore cafes and reading rooms
- games : Board game, chess and gaming cafes
- animals : Cat cafes and other animal cafes
- plants : Plant and flower shop cafes
- music : Vinyl, record-shop and listening cafes
- art : Art, gallery, ceramics, craft and maker cafes
- hobby : Bike, motorcycle, climbing, skate, fashion or other shop-plus-cafe hybrids
- oldschool : Historic and old-school institutions (decades old)
- dessert : Dessert and pastry destinations
- vegan : Vegan and plant-based cafes
- community : Mission-driven, nonprofit, worker-owned or community cafes

## Features (optional booleans; include a key ONLY if a source confirms it, otherwise omit)
- late : regularly open until 9pm or later
- laptop : explicitly laptop / work friendly (wifi, outlets)
- nolaptop : has a no-laptop policy
- outdoor : garden, backyard, or real patio seating
- alcohol : also serves wine, beer or cocktails
- roasts : roasts its own coffee
- cashonly : cash only

## How to research (do all of this)
1. Run many searches (aim for 25+), across categories, e.g. "best cafes <neighborhood> 2026",
   "Yemeni coffee <area>", "board game cafe <area>", "matcha cafe <area> 2026", "new cafe <neighborhood> 2026",
   "bookstore cafe <area>", "cat cafe <borough>", "<area> coffee shops closed 2026". Use recent sources
   (2026 preferred): Eater NY, The Infatuation, Time Out, NYT, Grub Street, Gothamist, Sprudge, Brooklyn Magazine,
   local blogs, the cafe's own website and Instagram.
2. For EVERY candidate, verify it is open now: search "<cafe name> <neighborhood> closed" and check the cafe's
   own website / Instagram / a 2026 article. If you find a closure report or cannot find any 2025-2026 evidence
   of operation, drop it. Many well-known NYC cafes have closed or moved in the last few years; do not rely on memory.
3. Take the street address from the cafe's official website (or, failing that, two agreeing recent sources).
   For multi-location shops make sure the address is the location you mean.
4. Geocode every address with the NYC geocoder through WebFetch. URL pattern (URL-encode the text):
   https://geosearch.planninglabs.nyc/v2/search?text=<house number street, borough>&size=1
   e.g. https://geosearch.planninglabs.nyc/v2/search?text=126%20Macdougal%20St%20Manhattan&size=1
   WebFetch prompt: "Return the coordinates [lon, lat], label, neighbourhood and borough of the first feature exactly as in the JSON."
   Check that the returned label has the SAME house number and street and the right borough. If not, retry
   (add zip code, spell out Street/Avenue, use "Queens" style borough names, use hyphenated Queens house numbers).
   Copy the digits exactly. If it still fails, set lat and lon to null and explain in "notes". Never guess coordinates.
5. Write original text. Do not copy sentences from any source.

## Output
Write a JSON file to the path given in your task message: a JSON array of objects, each exactly:
{
  "name": "Cafe name as the cafe writes it",
  "address": "126 MacDougal St",          // street address only, no city
  "borough": "Manhattan",                  // Manhattan | Brooklyn | Queens | Bronx | Staten Island
  "neighborhood": "Greenwich Village",     // common neighborhood name
  "zip": "10012",
  "lat": 40.729982, "lon": -74.000229,     // from the geocoder, exact digits
  "geocode_label": "126 MACDOUGAL STREET, New York, NY, USA",
  "categories": ["italian", "oldschool"],
  "features": {"late": true, "outdoor": true},
  "known_for": "One sentence, max 28 words, your own words: what makes it niche and why someone would seek it out.",
  "order": "What to order, max 12 words (a signature drink or item confirmed by a source).",
  "price": "$",                            // $ (drinks mostly under $5), $$ ($5-8), $$$ (over $8 or tasting-style)
  "since": 1927,                           // year opened if a source states it, else null
  "website": "https://...",                // official site, or Instagram URL if no site
  "sources": ["https://...", "https://..."], // 2+ URLs you actually opened or saw in results, incl. one proving it is open in 2025-2026
  "open_evidence": "Short note: what shows it is operating now (e.g. 'Eater NY Nov 2026 list; site lists current hours').",
  "confidence": "high",                    // high | medium. Drop anything lower.
  "notes": ""                              // anything the editor should know (other locations, recent move, etc.)
}
Validate that the file parses as JSON (python3 -c "import json;json.load(open('PATH'))").
Then reply with: the file path, the count, a per-category count, and a list of candidates you DROPPED and why
(closed, moved, unverifiable). Keep the reply short.
