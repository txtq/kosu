# The quiz

`quiz.js` has two parts. Part 1 (`Quiz.brain`) scores and explains and touches no page. Part 2 asks, and leaves the map to `Atlas.lit(ids | null, {type, near, frame})`
and the cafe's page to `window.Page` (`show(id)`, `panel('play' | 'list')`). `quiz.css` holds everything that starts with `z-`.

- **A clue** is `[points, does this cafe have it?, how to say so]`. The clue that earns the points also gives the sentence, so nothing can be said that the data
  does not hold. Unknown earns nothing and costs nothing. Only the borough and the distance are hard limits.
- **What it was not able to meet it says**: "The catch: it closes at 6 PM." An answer the facts do not bear out is left out of "You wanted ...".
- **Fairness.** On loading, every set of answers is played once; cafes that win too often give up a little, those that never do gain a little (`even()`).
- **Hours.** The checked line on a pick wins ("Open until"). OpenStreetMap's stand in with "Listed as open".
- **Address.** `?quiz=tea.solo.quiet.afternoon.manhattan#cafe-id`. Where you are is never in it: a shared "near" answer is worked out from the cafe itself.
- **The reason** lies over the page while it opens (`--quiz-h` keeps its room), then becomes the first child of `.page[data-id] .p-scroll` and scrolls with it.
  If those two class names change, change `settle()` and the last rule under "the reason" in quiz.css.

Checks (after any change to a clue, a word or the data):

    quiz/walk                    every set of answers: who wins how often, any sentence the data does not support. Add: reasons 40, thin, never, clues
    quiz/check.py [url]          presses through it on desktop and phone (test page by default, or http://localhost:8771/site/)

`quiz/index.html` with `stand-in.js` is the test page: plain dots and a bare cafe page, for trying the quiz without the map.
