#!/usr/bin/env python3
"""Presses its way through the quiz: keys, back, address, shared link, near me, another cafe, reduced motion.
   check.py [url]   default: the test page, http://localhost:8771/site/quiz/ . The real page: http://localhost:8771/site/ """
import sys
from playwright.sync_api import sync_playwright
URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8771/site/quiz/'
bad = []; n = 0
def ok(what, x):
    global n; n += 1
    if not x: bad.append(what); print('  WRONG', what)
with sync_playwright() as p:
    b = p.chromium.launch()
    def new(w=1360, h=860, url=URL, **kw):
        ph = w < 900; pg = b.new_context(viewport={'width': w, 'height': h}, has_touch=ph, is_mobile=ph, **kw).new_page(); pg.log = []
        pg.on('pageerror', lambda e: pg.log.append(str(e)[:200])); pg.goto(url); pg.wait_for_timeout(2500); return pg
    q = lambda pg: pg.evaluate("document.querySelector('#z-q')?.textContent || ''"); left = lambda pg: int(pg.evaluate("document.querySelector('.z-n b')?.textContent || 0"))
    asking = lambda pg: pg.evaluate("document.body.classList.contains('quizzing')"); at = lambda pg: pg.evaluate('location.hash.slice(1)'); quiz = lambda pg: pg.evaluate("new URLSearchParams(location.search).get('quiz')")
    def answer(pg, *a):
        for x in a: pg.click(f'[data-a={x}]'); pg.wait_for_timeout(1000)
    for w, h in ((1360, 860), (390, 844)):
        pg = new(w, h); print(w); pg.evaluate("Quiz.open()"); pg.wait_for_timeout(1000)
        ok('opens on the first question', q(pg) == 'What are you after?' and left(pg) > 100); ok('the question has the focus', pg.evaluate("document.activeElement.id") == 'z-q'); ok('the list is out of reach', pg.evaluate("document.querySelector('#left').inert"))
        pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('Enter'); pg.wait_for_timeout(1000); ok('arrows and Enter answer', quiz(pg) == 'tea'); two = left(pg)
        pg.keyboard.press('1'); pg.wait_for_timeout(1000); ok('a number answers', quiz(pg) == 'tea.solo'); three = left(pg); ok('the count goes down', 100 > two > three > 1)
        pg.keyboard.press('Escape'); pg.wait_for_timeout(1000); ok('Escape goes back one', quiz(pg) == 'tea' and left(pg) == two); pg.click('.z-back'); pg.wait_for_timeout(1000); ok('the arrow too', q(pg) == 'What are you after?')
        pg.go_forward(); pg.wait_for_timeout(1000); ok('forward follows', quiz(pg) == 'tea'); answer(pg, 'solo', 'quiet', 'afternoon'); pg.click('[data-a=manhattan]')
        try: pg.wait_for_selector('.p-scroll > .z-end', timeout=15000); pg.wait_for_timeout(300) # a busy computer takes longer
        except Exception: pass
        first = at(pg); ok('ends on a cafe', bool(first) and not asking(pg)); ok('the reason is the first thing on its page', pg.evaluate("document.querySelector('.p-scroll > .z-end') === document.querySelector('.z-end') && document.querySelector('.z-end').offsetHeight > 80"))
        ok('and has the focus', pg.evaluate("document.querySelector('.z-end').contains(document.activeElement)")); ok('nothing sticks out', pg.evaluate("document.documentElement.scrollWidth <= innerWidth"))
        said = pg.evaluate("document.querySelector('.quiz [role=status]').textContent"); ok('a screen reader hears it', said.startswith('Your cafe'))
        shared = pg.url; pg.click('.z-end .bar >> nth=0'); pg.wait_for_timeout(2500); second = at(pg); ok('Not this one gives another', second and second != first); ok('with its own reason', pg.evaluate("document.querySelectorAll('.z-end').length") == 1 and pg.evaluate("document.querySelector('.z-end h2').textContent") != '')
        pg.click('.z-next button >> nth=1'); pg.wait_for_timeout(2500); ok('a runner-up opens', at(pg) not in ('', first, second)); pg.go_back(); pg.wait_for_timeout(2000); ok('back to the one before, reason and all', at(pg) == second and pg.evaluate("!!document.querySelector('.p-scroll > .z-end')"))
        pg.evaluate("(window.PROTO?.open || Page.show)('abraco')"); pg.wait_for_timeout(2000); ok('another cafe is not given a reason', pg.evaluate("!document.querySelector('.z-end')?.offsetHeight")); pg.go_back(); pg.wait_for_timeout(2000); ok('and back again it is there', pg.evaluate("document.querySelector('.z-end')?.offsetHeight > 80"))
        pg.click('.z-end .bar:has-text("Start again")'); pg.wait_for_timeout(1500); ok('Start again asks the first question', q(pg) == 'What are you after?' and asking(pg) and not at(pg) and left(pg) > 100)
        pg.click('.z-sign .z-x'); pg.wait_for_timeout(1200); ok('close leaves the list', quiz(pg) is None and not at(pg) and not pg.evaluate("document.querySelector('.quiz')") and not pg.evaluate("document.querySelector('#left').inert")); ok('no errors ' + str(pg.log), not pg.log); pg.context.close()
        pg = new(w, h, shared); ok('a shared link shows the cafe and why', at(pg) == first and pg.evaluate("document.querySelector('.z-end')?.offsetHeight > 80")); pg.click('.z-end .z-x'); pg.wait_for_timeout(600); ok('closing keeps the cafe', at(pg) == first and quiz(pg) is None and not pg.evaluate("document.querySelector('.z-end')")); ok('no errors ' + str(pg.log), not pg.log); pg.context.close()
        pg = new(w, h, shared)
        if pg.evaluate("!!window.PROTO"):
            pg.evaluate("Quiz.open()"); pg.wait_for_timeout(1500); ok('Take the quiz from the last page starts over', q(pg) == 'What are you after?' and not at(pg)); pg.evaluate("Quiz.close()"); pg.wait_for_timeout(1500)
            pg.goto('about:blank'); pg.goto(shared); pg.wait_for_timeout(2500); pg.evaluate("PROTO.home()"); pg.wait_for_timeout(800); pg.evaluate("PROTO.type('sweet')"); pg.wait_for_timeout(1500)
            ok('choosing a type ends the quiz', not pg.evaluate("Quiz.isOpen()") and quiz(pg) is None and (w < 900 or pg.evaluate("getComputedStyle(document.querySelector('.list')).visibility") == 'visible')); ok('no errors ' + str(pg.log), not pg.log)
        pg.context.close()
        pg = new(w, h, URL + '?quiz=sweet.friends'); ok('a half done link goes on from there', q(pg) == 'Picture the room.'); pg.click('.z-back'); pg.wait_for_timeout(1000); ok('back works from a link', q(pg) == 'Who is coming?'); pg.context.close()
        pg = new(w, h, URL + '?quiz=nonsense.<b>x'); ok('a broken link starts at the start', q(pg) == 'What are you after?'); pg.context.close()
        pg = new(w, h, URL + '?quiz=story.date.linger.late', reduced_motion='reduce'); pg.click('[data-a=any]'); pg.wait_for_timeout(500); ok('at once with reduced motion', bool(at(pg)) and pg.evaluate("document.querySelector('.z-end').offsetHeight > 80")); pg.context.close()
        pg = new(w, h, URL + '?quiz=coffee.solo.quick.morning', geolocation={'latitude': 40.728, 'longitude': -73.985}, permissions=['geolocation']); pg.click('[data-a=near]'); pg.wait_for_timeout(3500); ok('near me finds one close by', 'min on foot' in (pg.evaluate("document.querySelector('.z-end')?.innerText") or '')); ok('where you are is not in the address', '40.7' not in pg.url); pg.context.close()
        pg = new(w, h, URL + '?quiz=coffee.solo.quick.morning', geolocation={'latitude': 34, 'longitude': -118}, permissions=['geolocation']); pg.click('[data-a=near]'); pg.wait_for_timeout(1200); ok('from far away it says so and waits', asking(pg) and 'outside' in pg.evaluate("document.querySelector('.z-say').textContent")); pg.click('[data-a=queens]'); pg.wait_for_timeout(3000); ok('and a borough still works', bool(at(pg))); pg.context.close()
        pg = new(w, h, URL + '?quiz=coffee.solo.quick.morning'); pg.click('[data-a=near]'); pg.wait_for_timeout(1500); ok('no location, no dead end', 'No location' in pg.evaluate("document.querySelector('.z-say').textContent")); pg.context.close()
    b.close()
print(n, 'checks,', len(bad), 'wrong')
