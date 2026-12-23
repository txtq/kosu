# kosu.

Pick: number 3 (`build-*`). `wordmark.svg` and `mark.svg` are copies of it.

**Why.** The period is exactly the size of the hole in the o: the one dot on the map that turned out to be yours. The letters are solid
blocks with narrow streets between them and wider avenues inside them. Its circles match the round buttons and dots already on the site,
and it is the clearest of the three at small sizes.

**Clear space.** Keep one period's width free on every side (just over a quarter of the wordmark's height).

**Smallest size.** Wordmark 16 px tall; 22 px or more is better, and 22 px suits the top row (68 px wide). Below that use the mark, which is
drawn on a 16 px grid and stays sharp at 16, 32 and 48.

**Colour.** One colour only. Ink #14181b or white, and on a family colour the `on` colour from `types.js`. Never an outline or two colours.

**The period moves.** The o starts filled in. The dot rolls out of it, crosses s and u, which open a street to let it by, and stops at the
end: 0.72 s, once. Play it when the page first opens or when the wordmark is pressed, never in a loop. With reduced motion it stands still.
Press the word in `build-motion.html` to see it again.

**Fonts.** None used. Every letter in all three was drawn from scratch, so there is no font licence to keep.

**Placing it.**
- Top row: put the contents of `wordmark.svg` in the page inside the home link, with `height: 22px; fill: currentColor`.
- For the motion, use the `<svg>` and its styles from `build-motion.html` instead. Adding the class `go` plays it. Its mask is called
  `ring`, so keep only one copy per page.
- Tab: `<link rel="icon" type="image/svg+xml" href="mark.svg">`
- Phone: `<link rel="apple-touch-icon" href="mark-180.png">`. The corners are square because the phone rounds them itself.
- On a phone the search hint no longer fits beside it and is cut to "Name, street or...", so shorten the hint there.

**The other two.** 1 (`dot-*`): straight walls and 29 degree roofs, the lean of Manhattan's avenues and close to an old hexagon floor
tile; the period is the only curve. Seven map dots go out until one is left and grows (0.74 s). 2 (`hand-*`): one flat brush on a shop
window; the period is a single press of it (0.52 s).

Not done: no search for similar names or logos. Do one before using the name in business.

`work/` holds the drawing scripts and every round. `work/final.py` rewrites the SVGs and motions, `work/choices.py` the picture.
