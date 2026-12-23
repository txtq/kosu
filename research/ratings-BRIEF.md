# Ratings brief (be quick and frugal)

For each cafe in your chunk, collect the public star ratings that review sites show for it, so an app can
display a blended average with a breakdown. Today is December 22, 2026. Accuracy over coverage: a number
attached to the wrong business is a failure.

How:
- One WebSearch per cafe, e.g. `<name> <neighborhood> NYC yelp tripadvisor reviews rating`. A second search or
  one WebFetch only if the first shows a matching listing page but no number. Restaurant Guru, Wanderlog and
  similar pages often show several sources at once (Google, Yelp, Tripadvisor, Facebook), so one fetch of such
  a page can cover a cafe. Hard cap: 2 tool calls per cafe on average; stop when you reach 85 tool calls.
- Record a rating only when you can see the number attributed to a named source for THIS cafe (same name and
  same street or neighborhood; for multi-location shops it must be this location). Never guess or average.
- Sources that count: Google (only when a web page states it, e.g. "Google 4.6" on Restaurant Guru; do NOT use
  any maps/places lookup tool for ratings), Yelp, Tripadvisor, Foursquare, Facebook, OpenTable, Restaurant Guru's
  own score, The Infatuation (out of 10), Time Out stars, Wanderlog, MapQuest, Beli, etc.
- Do not copy any review text. Numbers and links only.

Output: write a JSON array to the path in your task message, one object per cafe in chunk order:
{"id": "<same id>", "ratings": [{"source": "Yelp", "rating": 4.5, "scale": 5, "count": 312, "url": "https://..."}]}
- "count" is the number of reviews if shown, else null. "url" is the page where the number can be seen.
- "ratings" is [] when nothing trustworthy was found.
Save progress: rewrite the output file (valid JSON) after every 8 cafes. When done, reply with just the path,
how many cafes have at least one rating, and how many have two or more sources.
