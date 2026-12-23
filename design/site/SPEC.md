# The combined design

Edan's words: "lets do city signs with elements of the refinement and simplicity of [Say what you want] but generally I like the
signs ideas and it works well. The map in [Say what you want] has nice animations. I want attention to detail on stuff like that. I
like the train durations, random option, types of places. Try to add some of the playfulness and excitement Mutt brings to the
table." Then: "feel free to borrow the best ideas from each one as well, i like the photos and easy buttons in the what to order."
Earlier: "too dark, too cluttered and not showing a clear hierarchy" was the complaint. Light, clear, alive.

Read first: `../kit/BRIEF.md` (still binding for quality, data and rules, except its "do not read siblings" line: here you must).
Sources: `../signs/` (the base: look, wording, detail line, walk from the train), `../sentence/` (simplicity, map behaviour and
motion), `../cups/` (drawn drinks, photo treatment, big easy buttons). Leave those folders and `../kit/` unchanged.

## The system, in six lines
1. White page, ink lettering in Overpass (400 and 700). Colour means one thing: the TYPE of place.
2. There are seven types, one solid colour each, and every cafe has exactly one. They replace the old seven groups, the ten vibes, the
   stripe and the map key: one row of seven big easy buttons does all of it.
3. A disc is a cafe and its drawing says which kind (the 27 drawings from signs). Bars and squares are things you read or press.
4. One colour at a time takes the stage. Pick a type or open a cafe and the button, the title, the map's water and parks, the pins and
   the sign all turn that colour together. Until then the map is quiet: pale sky water, pale green parks, ink dots.
5. Three things stand out, the rest wait: the first three results are large, on the list and on the map. All others are compact.
6. Still at rest. Everything answers your hand, and what moves shows where something came from or went.

## No food drawings, more New York (the owner, Dec 22, 22:50, after seeing the first pictures: "early look is good. i want it to be distinctly nyc and no cartoony icons of the food"). This beats anything below that disagrees
- **Every drawn drink, cake and pastry goes**: in the list, on the cafe page, in empty and loading states. Delete drinks.js and its uses. The paper cup drawing goes too. What to order is said in words, set large and well.
- The flat one-colour symbols inside the discs stay: they are signs, not pictures. Any that look cute, rounded or detailed are redrawn plainer, like a road or station symbol. The pigeon stays only in Surprise me and no results, and is drawn as a
  plain flat silhouette in the same sign language, never a mascot with a face.
- **The corner sign takes the drawings' place.** New York places a cafe by its corner, so the first three rows and the cafe page carry a real corner: two narrow street plates, one above the other at the pole, in New York's street sign green (#00684a or near) with white
  Overpass letters set the way the city sets them ("W 10 ST", small "ST"), from `MORE[id].cross` = [street it is on, nearest cross street]. No corner known, no sign. Street green is used for street signs only; move Tea & matcha's colour to a light matcha green with ink so the two never blur.
- **Trains by name.** A station carries its lines as plain white letters on the black plate ("Christopher St-Stonewall  1", "W 4 St-Wash Sq  A B C D E F M"), from the 4th item in STATIONS; wording says "2 min from the 1 at Christopher St". Plain letters only, never coloured circles.
- **The map is New York's**: subway lines as thin quiet lines under the streets, the big bridges and tunnels named, avenues named along the grid, the numbered streets reading clearly when close.
- `cross` and the train letters arrive with the data swap. Build so they simply appear when present.

- **Surprise me's icon is a flat pigeon silhouette**, not a question mark, dice or shuffle (the owner, 23:05: "different icon for surprise me"). It is the same bird that takes off from the button. It must read as a pigeon at 20px: round chest, small head, tail down.

## New place symbols are on their way (the owner, Dec 22, 23:15: "i don't like the specific icons you came up with for places. make specific icons for types of places and make them better... so you can really understand the type of place")
The kind symbols in types.js (specialty ... vegan, and the seven type buttons) are being replaced in a round of their own, in `design/icons/`. Do not polish, redraw or review them now. What changes: **the symbol says what kind of place it is** (a counter with stools, a bookshop, a tea room), **the colour says the family, words say the cuisine**. Keep every use of a symbol going through `Site.icon` and `Site.disc`, so the new set drops in.

## The side panel is as wide as what it shows (the owner, Dec 22, 23:20: "the sidebar should scale according to what is being displayed. when it's showing all list cafes, the map should be a bit more than half the screen, not 50/50 as it is now"). Replaces any fixed half
Desktop and tablet, as shares of the window, panel first:
- **The list** (all cafes, a type, saved, search, no results): panel 42%, map 58%. Panel between 440 and 640 px.
- **A cafe page with photos**: panel 48%, between 520 and 760 px, so the pictures are large. **Without photos**: 38%, between 440 and 560 px, so there is never an empty half.
- **Surprise me and the quiz**: panel 34%, between 400 and 500 px. The map is the show.
- On a very wide window the limits hold and the map takes the rest. Under 900 px wide the phone layout takes over.
The width is one variable, changed in one place by what is on screen. It moves with the opening of the thing that caused it, in the same beat and curve (arrive, settle), and the map's middle glides with it: the map lies under the panel at full window width and gets padding, never a resize per frame, so nothing jumps, stretches or goes blank.
Text does not re-wrap while the panel moves: the new content is laid out at its final width from the first frame. In the narrower list all seven type buttons still fit in one row with their names, the title stays on one line, and the first three rows keep a readable measure.

## Louder New York (the owner, Dec 22, late: "more nyc style design. keep that in mind. something eclectic and dynamic and exciting")
The base stays calm and easy; the signs get loud. Being designed in its own round in `design/signs/`, so keep the cafe page's sign and the type buttons easy to swap (one element, one function each) and do not polish their look now.
- **Each of the seven families gets its own real New York sign**, made the way that sign is made: for example enamel subway plate, tile mosaic, gold leaf on a shop window, neon, painted deli awning, theatre marquee, pasted posters. Different materials, letters and entrances; same place, same size, same reading order.
- **One loud thing per screen.** The sign shouts; the list, the facts and the map stay plain, quick to read and the same everywhere.
- **Dynamic:** signs arrive the way the real thing does (a gate rolls up, neon catches, tiles set, marquee letters slot in, a poster is slapped on), then hold still.
- Never at the cost of finding a cafe: text stays real text, 4.5:1, readable from the first frame.

## Chains (the owner, Dec 22: "remove cafes like starbucks and dunkin. corporate chains like that if they are on there. other chains are allowed")
Corporate chains are gone from the data (`data/corporate.json`). The smaller chains that remain are ordinary cafes: no "Show chain shops too" button, no separate count, no hiding. They simply come after the independent cafes in the full list, and their dots show with the others.

## The name (the owner, Dec 22: "call the cafe finder kosu. with the period")
**kosu.** All lowercase, always with the period, never "Kosu" or "KOSU". It is the start of the tab title ("kosu. Tea & matcha in Brooklyn"; plain "kosu." on the first view) and one small wordmark in the top left: ink, the design's own heavy letters, about 22 px,
a link back to the first view. A drawn logo is being made in `design/logo/` (the owner: "make a logo as well"); until it lands use plain letters in one element that is easy to swap. No slogan, no splash, and it never takes a line of its own on a phone. This replaces the kit brief's ban on a name; everything else in that ban holds. It keeps to lowercase when read next to capitalised signs, and the period is part of the drawing.

## Photos and words (the owner: "i want to have good quality nice photos for as many of the cafes as possible. same for reviews and descriptions, instagram")
In `MORE[id]`, for picks and city cafes alike, all optional:
- `photos` [{url, w, h}], the place first, then the food, at most 8, each with its own `shows` and `alt`, chosen by eye from the cafe's own website; `shows` (front | room | counter | outside | drink | food | detail) and `alt` describe the first; `from` is the site. They load from the cafe's own address (`loading="lazy"`,
  `referrerpolicy="no-referrer"`, `decoding="async"`), never copied. One that fails disappears without a gap and the next takes its place. Under them, small and always there: "Photos: papadamourny.com", linked. When `shops` is over 1 add "may show another branch".
- `ig` the account for the Instagram frame. `known`, `order`, `since` in our own words; `kind` an id from data/kind.json (names in `kinds`), `cats`, `place`, `cross`, `hours`, `phone`, `web`, `menu`.
**On the page:** the photos come first, right under the buttons: the first one large and full width at its own shape (cropped at most to 4:3 or 4:5), the others in a row that slides with a finger or arrows and opens full screen on a press. The Instagram frame follows lower down as "Latest from ..."; with no website photos it comes first.
Load the frame only when it is about to be seen. **On the list:** the first three rows show the first photo, about 120 x 120, where the drawn drinks used to stand; no photo, no box. **On the map:** the preview card shows it too. Photos are the only pictures of food there are.
**Reviews:** `praise` on a pick: who, a line in our words when there is one, the year, a link. Entries without `says` show as a name and a link ("Also in The Infatuation").

## Seen in the first joined version (Dec 23). Gone through on Dec 23
- 1440 x 900, a cafe open: a broken sliver 1 to 2 px wide (dark, green and pale dashes, like the edge of another cafe's sign) shows at the map's left edge, right beside the panel. Seen on Bird & Branch, Brooklyn Tea, Kora and Book Club Bar, and after Surprise me. Nothing may show there.
- Surprise me, Kam Hing: 3 s after pressing, the corner's green plates on the map had only their pole, the station had no name or walk. They must be there when the bird lands.
- A cafe with neither photos nor an answer from Instagram shows a tall grey box. It should stay small until there is something to show, and never be the biggest thing on the page.
- Phone quiz: the street map behind the dots was still blank 3 s in, while the dots were there.

## The logo (the owner, Dec 23, choosing from six: "much better. lets do the pink and blue bird looking thing"). Final
A pigeon made of a cup and a tunnel arch, beside the settled kosu. lettering. Files in `design/logo/chosen/`: `bird.svg`, `bird-small.svg` (under 40 px and the tab icon), `bird-ink.svg` (one colour), `wordmark.svg`, `icon.svg` / `icon-180.png` / `icon-512.png` (the bird on yellow, for the home screen). Do not redraw or recolour it.
- Top left: bird, then lettering, together about 24 px high, a link to the first view. No black tile, no box.
- **It is the app's own bird.** The pigeon of Surprise me, the throw, no results and any waiting state is this bird, in these two colours and proportions: the blue cup is body and wing, the pink arch is neck and head. pigeon.js draws it from the same shapes; the wing may be cut from the blue piece to flap.
  Still no eye, feet or face. The Surprise me button uses its silhouette, and pressing it may lift the bird out of the logo or the button, whichever is nearer.
- The bird's movements when the page opens: one small head bob, once. Its blue and pink are not family colours and never stand for a type.

## You can picture the place (the owner, Dec 22, 22:55: "you should be able to visualize/understand the place"). As binding as the section above
Before going, someone should know what it is like to walk in. That comes before what to order, on the list and on the page.
- **On the list**, each of the first three says the place in a few plain words ("Tiny, quiet, about 10 seats"), then the order. Compact rows carry it when there is room.
- **On the page**, right after the big buttons: "The place". Real pictures first and as large as they can honestly be (own photo, then the Instagram frame at full column width), and beside or right under them a short read at a glance: size, seats, sound, light,
  how long people stay, from `MORE[id].place` = {size: counter|tiny|small|medium|large, seats: number or words, sound: quiet|easy|lively|loud, light: bright|soft|dim, stay: quick|linger|work, setting: a few words such as "garden level, brick walls"}, all optional,
  then the sentence `room`, then best time to go. Words and simple marks, no gauges, no dashboards, no icons for their own sake. "Why go" follows, then the order, then what people say.
- **On the map**, close in, the building the cafe is in is drawn darker with its door side marked by the pin, so you know what to look for on the street, and the corner sign says which corner.

## The quiz (the owner, Dec 22, 23:00: "make a cafe quiz that you can take that points you to a specific cafe for you")
Built in its own round (quiz.js, quiz.css) after the first build; reviewers of the first build should not miss it. A big easy button beside Surprise me: "Take the quiz".
- **Five questions, one at a time, one tap each**, about half a minute in all. No start page, no typing. Asked the way a friend behind a counter would, each answer a short concrete line you can picture, never a rating scale or a personality label. They cover: what you
  are going for (the seven types, folded into four or five plain wishes); who with (alone, a date, friends, a laptop); what the room should feel like (small and quiet, lively, somewhere to linger, in and out); when (now, a morning, late); how far (near me, which borough, anywhere).
- **The map takes the quiz with you.** After each answer the dots that no longer fit go out and the rest stay lit, the camera closes in, and the count goes down ("164 > 41 > 12 > 4 > 1"). On a phone the map stays visible in the upper part. The last dot is the answer: it lands as in moment 3.
- **It ends on one specific cafe**, with the reason in the visitor's own answers, only from facts in the data ("You wanted quiet, on your own, with tea. This is a small tearoom two minutes from the 1."), its place, corner and photos, then Directions and Save. Then "Not this one" for the next best, two runners-up, and "Start again".
- Matching is by score, never a dead end: each answer weighs, hard limits are only borough and distance. Unknown facts neither help nor hurt, and a reason is never claimed from an unknown. Ties go to the better praised and less famous. Different answers must lead to many different cafes: test all paths, no cafe may win more than about 6 percent of them.
- Back changes the last answer and relights the dots. Answers live in the address so a result can be shared. Works with the keyboard and a screen reader, and with reduced motion.

## Distinctly New York (added by the owner on Dec 22: "it should be distinctly nyc". As binding as the rest)
Someone who sees one screen with the names hidden should know which city this is. Do it through the things New Yorkers really live with, drawn in
our own system, not through postcards: no skyline, no Statue of Liberty, no apple, no hearts, no checkerboard trim, no copied transit logos or line bullets.
- **The map stands the way New York thinks.** Turn it about 29 degrees so Manhattan's avenues run straight up and uptown is up, with a small "Uptown"
  arrow that a press turns to true north and back. Labels stay level. The grid, the bridges and the rivers are the picture: give bridges and the
  Central Park rectangle a little care, name the East River and the Hudson, and boroughs in big quiet letters.
- **Places are told the way locals tell them.** Cross streets first ("W 10th St near Waverly"), only where the data or the map tiles prove them; otherwise the
  plain address. "Uptown", "downtown", station names as people say them, "4 min from Bedford Av". Minutes on foot, never miles, when under 25 minutes.
- **Signs are our signs.** The street plate (flat, narrow, white letters on the type's colour) for the cafe's sign and its pin's name; the black station plate
  with a thin white line for the station and the walk. These two and the disc are the whole kit.
- **The paper cup.** The blue and white diner cup is New York's own coffee object. Draw our own version of it (own pattern and no wording) for coffee-to-go, for loading and for
  empty states. The kind drawings lean local where it is true: a bodega cat for cat cafes, a stoop or awning for old New York, an egg cream, a box of pastries tied with string.
- **The pigeon.** The one character on the site, and the star of Surprise me: a round, slightly pompous city pigeon in ink and grey with one coloured band in the type's
  colour. Press Surprise me and it takes off from the button, flaps from cafe to cafe with a heavy landing and a head bob at each, makes up its mind, lands, and pecks once as the
  sign opens. It replaces the bouncing disc in moment 5 (same timing, path, skip and throw rules: you can also toss the pigeon). Pressing it while it stands on the map makes it hop.
  With no results it looks left, then right. It appears nowhere else, so it stays a treat. Draw it as well as anything on the site: a few flat shapes, movable head, wing, body, feet.
  Whoever builds map.js owns `pigeon.js` (window.Pigeon: draw(), fly, land, peck, look, hop) if it does not exist yet; the page uses it for no results.
- Wording is dry, quick and kind, like someone at the counter. Still plain, still no slogans.

## No Staten Island (the owner, Dec 22: "remove staten island from the map")
The app covers Manhattan, Brooklyn, Queens and the Bronx. No Staten Island cafes, stations, name on the map, borough choice or wording anywhere (filter by `boro` in types.js until the data is swapped, and do not use `Core.BOROUGHS` as it is).
On the map its land is blank like the far side of the Hudson: no streets, parks or labels. The opening view and the map's limits keep it out of sight as far as they can.

## Every cafe, with everything known (added by the owner on Dec 22: "we need photos and better info", "it should include all cafes ... with info on each one as much as possible")
The picks are being chosen again right now and will be swapped in later: never write 172 or a cafe's name into the code or wording; count from the data.
`../kit/more.js` (load after core.js) sets `window.MORE[id]` for picks and city cafes alike. Fields, all optional: `ig` (Instagram name), `web`, `phone`, `hours` ({Mo:"08:00-18:00,19:00-22:00",...}, a missing
day is closed), `menu` (link), `price` ("$$"), `outdoor`, `wifi`, `step_free`, `toilet`, `vegan`, `drinks` ("yes"/"no" or a word), `cuisine`, `cats` (likely kinds of a city cafe), `hood`, `maybe_closed`, `src` (field -> site|osm|ov|nyc).
New picks will also carry `why`, `room`, `best_time`, `price`, `praise` ([{source,author,url,year,says}]), `instagram`: show them when present ("Why go", "The room", "What people say", with links).
- **All cafes are first class.** City cafes open the same kind of page, can be saved, found, reached by Near me and shown on the map; the picks simply come first and look richer. After the picks the list goes on with "More cafes in the city", nearest
  or by name, loaded as you scroll, chains last and hidden until asked for. A type chosen covers city cafes that have `cats` too. A city cafe with no known kind gets a grey disc with the paper cup, never a guessed colour.
- **Photos.** Instagram's official profile frame shows a cafe's own latest pictures, free and allowed next to our map: `<iframe src="https://www.instagram.com/NAME/embed/" loading="lazy" title="...">`, about 146px of header plus two rows of three square
  pictures (height = 146 + width * 2/3 + about 10). On a cafe's page: own photo first if there is one, then "Latest from NAME" with this frame, high on the page (right after the big buttons), sized so nothing is cut or scrolls inside, with a calm placeholder until it
  loads and a plain link under it, because some accounts no longer exist and the page cannot tell. Never on list rows, never more than one at a time, never restyled or covered. Nothing is requested from Instagram until a cafe is opened.
- **Hours.** Say it as a person would: "Open now, until 6 PM", "Closed now, opens 8 AM tomorrow", using New York time, with the week folded underneath and "from its website" or "from OpenStreetMap, may be out of date". Offer "Open now" as a trait only if it says how many have known hours.
- Facts in one quiet group with plain icons (wifi, outdoor seats, wine or beer, step-free, phone as a tap to call, menu). Only what is known; never "unknown" rows. Credit line at the end of the page: OpenStreetMap, Overture Maps, NYC Open Data.

## Types (first match on `cats[0]`, which covers all 172 exactly once)
Serious coffee: specialty (11 cafes). Tea & matcha: tea, japanese (18). Sweet tooth: dessert, french (12). Old New York: oldschool,
italian (16). Around the world: mideast mediterranean latin african seasia southasia korean chinese nordic easteuro aussie (58).
Something to do: games books animals plants music art hobby (43). Good cause: community, vegan (14).
Picking a type shows cafes whose first kind is in it; cafes that match on a later kind follow in the same list, marked with why.
Around the world and Something to do then offer their own kinds as a second, smaller row (Yemeni, Korean, Books, Games...), only then.
Colours to start from: coffee #7d4e2d, tea #178040, sweet #d12b7f, old New York #d81e2c, world #0b55c4, something to do #ffc20a (ink on it),
good cause #007e86. Tune them as a set: distinct side by side, 4.5:1 for text on them, lovely as a pale wash on water.
Traits are not types and never coloured: Open late, Laptop friendly, Outdoor seats (ink symbols), and the rest inside Filter.

## Screens
**Top.** Search, Filter, then Near me, Surprise me, Saved. One row. Then the seven types, big and easy: a large drawn disc and its
name, equal widths, nothing else. On a phone it scrolls sideways with a visible cut-off, 88px wide or more.
**Title line** (from Say what you want): one plain sentence that is also the control, for example "All cafes in New York", "Tea & matcha
in Brooklyn, open late", "Near you". The words you can change have a thick underline and open a small choice when pressed; chosen
words are filled with the type colour and can be cleared. It replaces chips. Count sits beside it, quiet.
**List.** The first three are large: disc, name, where and score, what to order set as the hook, and the drawn drink standing at the right.
Then compact rows (signs' row, one line less): disc, name, "kind in area", what to order, score, save. No repeated headings.
**Map.** Desktop: beside the panel, always there, a bit more than half when the list shows (widths above). Phone: a full screen with one easy button to and from the list. All 172 are small ink dots
(white edge); results stay ink, others turn pale grey. The first three are big coloured discs with their name. Hovered or pressed: grows,
named. Saved: carries its flag at every zoom. Zoomed in past the neighbourhood level, dots grow into coloured discs with drawings, then names, with no
overlaps that hide a name. Neighbourhood words are pressable and fill the title line. City's 2,073 others: off until asked for.
**A cafe.** The coloured sign (type colour, drawing, name, kind in area, score, back, save). Then big easy buttons: Directions (ink, the
main one), Save, Website. Then the line running through its stops: Order (with the drawn drinks, large, this is what makes you want
to go) / Known for / Good for you if (and skip it if) / Get there (station, minutes, address) / Score with sources / Next along the
line. If it has its own photo, the photo comes right under the sign, large, full width, credit under it. Street-only photos stay low, small, and say
"The street nearby, not the cafe". On a phone Directions and Save stay in reach at the bottom.
**Phone bar.** Map or List, Near me, Surprise me, Saved. 44px or more, icon plus word.
Port `cups/app.js` part 1 (`Draw`) for the drinks, recoloured to this system: ink outlines, warm food colours stay (food is the one other
place colour appears).
No key, no stripe, no chips, no boxes in boxes. If a thing can go, it goes.

## Motion
Names, in `:root` and read by scripts, never typed elsewhere. quick 120 (press, point), change 200 (colour, tick, everything that leaves),
move 320 (rows, menus), arrive 480 (a panel, a pin landing), scene 800 (camera, colour washing over the map), grand 1500 (Surprise me only).
settle cubic-bezier(.16,1,.3,1) arriving; glide cubic-bezier(.4,0,.2,1) travelling; spring cubic-bezier(.34,1.4,.64,1) things you press
and things that land; leave cubic-bezier(.55,0,1,.45). Stagger 30 ms, 12 steps at most.
Rules: leaving is quicker than arriving. A long trip uses glide. Anything can be interrupted, and a second press starts from where things
are, never a jump. Text is readable within 250 ms of a press: motion never makes you wait. Nothing loops at rest. Only transform, opacity,
clip-path and map paint are animated. Reduced motion: everything simply is in its end state. No sound.

The moments, each a small piece of choreography (one clock for page and map, so they land together):
1. **Pick a type.** The pressed button springs, colour fills it from where you pressed. The map's water and parks wash to the colour from the
   middle of the change, never through a muddy in-between (mix in oklab, or pass through white). Dots that leave shrink to grey, the three
   answers land one after another with a small overshoot and a squash, then names slide out. Rows that stay glide to their new place.
2. **Point at a row or a dot.** Its partner on the other side answers at once: the dot swells on the spring and its name slides out; the row's disc
   does its gesture. If the cafe is off the map's edge, a small arrow disc on that edge points to it.
3. **Open a cafe.** The disc you pressed travels and becomes the sign, colour spreading out of it to fill the panel. The camera glides to
   hold both the station and the door. Then the walk: the station's square arrives, and steps run from it to the door at an even pace while the minutes count
   up beside it ("4 min walk"); on arrival the pin hops once. Pressing the walk line in the page plays it again.
4. **Close.** The same backwards, faster: sign folds into the disc in its row, camera returns to exactly where it was.
5. **Surprise me.** The showpiece, and the one place to be extravagant. A disc leaps out of the button onto the map, bounces from cafe to cafe,
   each lighting up in its own colour with the drawing flicking over, slowing like a wheel, five to seven hops, until it lands,
   the colour bursts out as a ring and washes the map, and the cafe's sign opens. Respects what is chosen. Never the same cafe twice until
   all have been seen. Press anywhere to skip to the end. "Another" on the sign goes again, shorter (three hops).
   On a pointer or a finger you can also pick the disc up from the button and throw it at the map: it flies with your speed, slows, and falls onto
   the closest cafe to where it stops (Mutt's Throw to Sort). A plain press must always work and the throw must never get in its way.
6. **Near me and drop a pin.** A ring spreads from you across the map; dots hop as it passes them, nearest first; the list re-sorts by gliding. The pin
   can be dragged, and distances and order follow on release.
7. **Save.** The flag pops on the spring, the map's disc gets its flag at the same moment, a small flag flies to Saved, whose count ticks.
8. **Drawings do something once** when pointed at, opened or landed on: the teapot tips, the die rolls, the book opens, the cup steams, the leaf sways, the cat
   blinks. Five or six gestures shared by 27 drawings, 400 to 600 ms, transforms only. This is where the charm is, so draw it with care.
9. **First view.** Once: dots appear outward from the middle of Manhattan, the three land. Under 900 ms, and you can already press things.
10. **Small things.** Presses compress slightly. The title's words fill like ink when chosen. No results: the disc looks around, and offers what to loosen.
Mutt's lesson: calm at rest, then things behave as if they have weight and follow your hand.

## Two files, one agreement
`map.js` exposes `window.Atlas`; `app.js` (state, page, list, detail, wording) and `style.css` never touch MapLibre. `types.js` holds the shared base:
`window.Site = { TYPES:[{id,label,color,on,cats}], typeOf(cafe), icon(name,opts) -> svg string (27 drawings and interface icons), T:{quick,...}, E:{settle,...}, still() }`.
`Atlas` (every camera or paint method returns a promise that resolves when it settles, and is safe to interrupt or call before the map is ready):
- `init(el, {onPick(id|null), onHover(id|null), onPlace(name), onDrop(point), onYouMoved(point), onReady(), onFail(reason)})`
- `show({results:[ids], top:[ids], saved:Set, type:id|null, others:false|true, found:[city ids], frame:true|false, origin:{x,y}|null})`
- `open(id, {station, minutes, near:[ids], instant})`, `close()` (returns to the earlier camera), `replayWalk()`, `peek(id|null)`
- `hover(id|null)`, `you({lat,lon,label,ring}|null)`, `aim(on)`, `flag(id,on)`
- `surprise({path:[ids], from:{x,y}, onHop(id,i), short}) -> promise`, `skip()`, `throwDisc({x,y,vx,vy}, candidates) -> promise<id>`
- `screen(id) -> {x,y}|null` in page pixels, `resize()`, `zoom(±1)`, `padding({...})`, `map`
Style: cups' trick, no glyph server, so labels draw in Overpass. Attribution always visible. If WebGL or the tiles fail, `onFail` and the list works alone.
Testers: `window.PROTO = { open(id), home(), type(id), search(text), surprise(id?), near(lat,lon), save(id) }`. Open the cafe in `location.hash`.

## Tools
`../kit/shot site <out.png> ...` and `../kit/shot site check` (stills; `--safari` for Safari's engine), and `../kit/film site <out.png> --js "..."` (a strip of
frames plus smoothness; run it with no arguments to see its options). Output goes in `../_shots/site/`. The server is already running on 8771.
Motion is judged from film strips, never from code. Aim for no gap over 34 ms after the first frame in the film tool, and no worse in `--safari`.
At most two of these commands at once: others share this computer. No git, no installs, no servers, and work only in `design/site/`.
