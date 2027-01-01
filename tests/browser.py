"""Uses the site like a reader, in a real browser. Needs: pip install playwright, and Chrome.

    npm start                          in one terminal
    npm run test:browser               everything
    npm run test:browser features      one part: pages, features or python
"""
import json
import os
import re
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = os.environ.get('SITE', 'http://127.0.0.1:8123')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
CONTENT = Path(__file__).parent.parent / 'content'
WIDTHS = (1300, 390, 320)
failures = []


def check(name, is_right, detail=''):
    print('ok  ' if is_right else 'FAIL', name, '' if is_right else detail)
    if not is_right:
        failures.append(name)


def read(path):
    return json.loads((CONTENT / path).read_text())


def new_page(browser, **options):
    context = browser.new_context(viewport={'width': 1300, 'height': 900}, **options)
    context.route('**/*', lambda route: route.continue_() if route.request.url.startswith(SITE) else route.abort())
    page = context.new_page()
    page.on('pageerror', lambda error: failures.append(f'error on {page.url}: {error}'))
    page.goto(SITE)
    page.wait_for_selector('.next-card')
    return page


def visit(page, path):
    page.evaluate("async path => (await import('/src/router.js')).navigate(path)", path)


def all_addresses():
    fixed = ['/', '/dsa', '/system-design', '/ai-engineering', '/forward-deployed-engineer', '/behavioural', '/tracker', '/practice',
             '/goal-paths', '/mock-interviews', '/module-tests', '/sql', '/javascript', '/pages', '/settings', '/toolkit', '/quality', '/lists/blind-75', '/lists/0']
    practice = read('catalog/practice.json')
    groups = [
        ('lessons', [entry['slug'] for entry in read('catalog/lessons.json')]),
        ('problems', [entry['slug'] for entry in read('catalog/problems.json')]),
        ('goal-paths', [entry['id'] for entry in read('catalog/goal-paths.json')]),
        ('topics', [entry['id'] for entry in read('toolkit/concepts.json')]),
        ('drills', [entry['id'] for entry in practice['drills']]),
        ('mock-interviews', [entry['id'] for entry in practice['mockInterviews']]),
        ('sql', [entry['id'] for entry in practice['sql']]),
    ]
    return fixed + [f'/{folder}/{name}' for folder, names in groups for name in names]


LOOK = """() => {
  const view = document.querySelector('#view'), width = document.documentElement.clientWidth, problems = [];
  const sticksOut = [...view.querySelectorAll('p, li, h1, h2, h3, button, a, select, .table-scroll, pre')]
    .find(e => !(e.closest('.table-scroll, pre, .result-scroll') && !e.matches('.table-scroll, pre')) && e.getBoundingClientRect().width && e.getBoundingClientRect().right > width + 1);
  if (sticksOut || document.documentElement.scrollWidth > width + 1) problems.push('too wide: ' + sticksOut?.outerHTML.slice(0, 80));
  const copy = view.cloneNode(true);
  copy.querySelectorAll('pre, code, textarea').forEach(e => e.remove());
  const leftover = copy.innerHTML.match(/\\]\\(\\/|\\*\\*\\w|\\[\\[[a-z-]+[ \\]]|>undefined<|"undefined"|\\[object|>NaN</);
  if (leftover) problems.push('raw text: ' + leftover[0]);
  if (view.querySelectorAll('h1').length !== 1) problems.push('needs exactly one h1');
  if (document.activeElement?.tagName !== 'H1') problems.push('the heading has no focus');
  return problems;
}"""


def test_pages(browser):
    page = new_page(browser)
    addresses = all_addresses()
    for width in WIDTHS:
        page.set_viewport_size({'width': width, 'height': 850})
        bad = {}
        for path in addresses[1:]:
            visit(page, path)
            if problems := page.evaluate(LOOK):
                bad[path] = problems
        check(f'{len(addresses)} pages at {width} px', not bad, bad)


def run_editor(page, code):
    page.fill('#code', code)
    page.click('[data-action="run-tests"]')
    page.wait_for_function("!document.querySelector('[data-action=\"run-tests\"]').disabled", timeout=90_000)
    return page.text_content('#test-status')


def test_python(browser):
    page = new_page(browser)
    page.evaluate("localStorage.setItem('ttp:settings', JSON.stringify({ language: 'py', clock: 'india' }))")
    page.reload()
    page.wait_for_selector('.next-card')
    bad = {}
    problems = [entry for entry in read('catalog/problems.json') if not entry.get('onlyLanguage')]
    for number, problem in enumerate(problems, 1):
        if number % 20 == 0:
            print(f'     {number} of {len(problems)}', flush=True)
        visit(page, f"/problems/{problem['slug']}")
        code = page.evaluate("slug => import('/src/content.js').then(c => c.loadSolution(slug)).then(s => s.code.py)", problem['slug'])
        status = run_editor(page, code)
        # all tests pass, and the large input, where there is one, is right and fast enough
        if not re.match(r'(All \d+ tests|The test) passed\.($| A large input)', status):
            bad[problem['slug']] = status
    check(f'{len(problems)} Python solutions in the browser', not bad, bad)


def test_features(browser):
    page = new_page(browser)
    text = page.inner_text

    check('first visit begins at the beginning', 'Begin here' in text('.next-card'))

    # marks
    visit(page, '/lessons/two-pointers')
    page.click('#view .story > header [data-action="set-status"][data-value="3"]')
    check('covered appears in both panels', page.locator('#view [aria-pressed="true"]', has_text='Covered').count() == 2)
    check('focus stays on the button', page.evaluate("document.activeElement.dataset.value") == '3')
    check('calendar counts it', 'covered 1 today' in text('#side-calendar'))
    page.fill('#view .story > header input[type=date]', '2026-12-24')
    check('the day can be changed', '1 today' not in text('#side-calendar'))
    visit(page, '/dsa')
    page.check('.mark-box input[aria-label="Covered: Two Sum"]')
    visit(page, '/tracker')
    check('tracker shows the day', 'Two Sum' in text('#view .stack:has(> .calendar)'))

    # plans
    before = text('.plan output')
    page.click('.plan [data-action="plan-amount"][data-value="dsa,1"]')
    check('plan amount', int(text('.plan output')) == int(before) + 1)
    page.click('[data-action="plan-finish"][data-value="dsa,8"]')
    page.click('[data-action="change-hours"][data-value="1"]')
    check('hours of the week', '6 h' in text('#view'))

    # reading position, back and forward
    visit(page, '/lessons/prompt-caching')
    page.mouse.wheel(0, 2400)
    page.wait_for_timeout(300)
    position = page.evaluate('scrollY')
    page.click('#top .brand')
    page.wait_for_selector('.home')
    check('continue card', 'Prompt caching' in text('.next-card'))
    page.click('.next-card')
    page.wait_for_selector('.story')
    page.wait_for_timeout(200)
    check('continues at the same place', abs(page.evaluate('scrollY') - position) < 5)
    page.reload()
    page.wait_for_selector('.story')
    page.wait_for_timeout(400)
    check('a reload keeps the place', abs(page.evaluate('scrollY') - position) < 5, page.evaluate('scrollY'))
    page.click('[data-action="go-back"]')
    page.wait_for_selector('.home')
    check('forward is possible', page.is_enabled('[data-action="go-forward"]'))
    page.click('[data-action="go-forward"]')
    page.wait_for_selector('.story')
    check('forward', page.url.endswith('/prompt-caching'))

    # search
    page.keyboard.press('/')
    page.wait_for_selector('#search [role=option]')
    page.keyboard.type('regular exp')
    page.wait_for_timeout(200)
    page.keyboard.press('Enter')
    page.wait_for_function("document.title.startsWith('Regular')")
    check('search opens a problem', page.url.endswith('/problems/regular-expression-matching'))
    page.keyboard.press('Control+k')
    page.keyboard.type('google')
    page.wait_for_timeout(200)
    check('search finds companies', 'Company' in text('#search'))
    page.keyboard.press('Escape')

    # code: language, tests, draft, copy
    page.context.grant_permissions(['clipboard-read', 'clipboard-write'])
    visit(page, '/problems/two-sum')
    switch = page.locator('#view .code-block [data-value="py"]').nth(1)
    switch.scroll_into_view_if_needed()
    place = switch.bounding_box()['y']
    switch.click()
    check('language switch stays in place', abs(page.locator('#view .code-block [data-value="py"]').nth(1).bounding_box()['y'] - place) < 3)
    page.locator('#view .code-block [data-action="copy-code"]').last.click()
    page.wait_for_timeout(200)
    check('copy wraps for LeetCode', page.evaluate('navigator.clipboard.readText()').startswith('class Solution:\n    def twoSum(self, nums'))
    page.locator('#view [data-value="js"]').first.click()
    check('wrong answer', 'Test 1 failed. Expected [0, 1]' in run_editor(page, 'function twoSum() { console.log("hi"); return [5, 6]; }') and 'hi' in text('#test-results'))
    check('endless loop is stopped', 'took too long' in run_editor(page, 'function twoSum() { while (true); }'))
    check('syntax error', 'could not run' in run_editor(page, 'function twoSum( {'))
    slow = 'function twoSum(n, t) { for (let i = 0; i < n.length; i++) for (let j = n.length - 1; j > i; j--) { let s = 0; for (let k = 0; k < 20; k++) s += k; if (n[i] + n[j] + s - 190 === t) return [i, j]; } }'
    check('slow solution is noticed', 'too slow' in run_editor(page, slow) or 'fast enough' in text('#test-status'))
    check('draft is kept', page.evaluate("localStorage['ttp:drafts'].includes('two-sum.js')"))
    page.click('[data-action="reset-code"]')
    check('start over', page.input_value('#code').startswith('function twoSum(nums, target)'))
    page.locator('#view [data-value="cpp"]').first.click()
    page.wait_for_function("document.querySelector('#run-cpp').href.length > 200")
    check('C++ link is ready', 'clientstate' in page.get_attribute('#run-cpp', 'href'))
    visit(page, '/problems/js-debounce')
    check('JavaScript only', 'JavaScript only' in text('#view'))
    visit(page, '/lessons/parking-lot')
    check('the choice comes back after it', '#include' not in text('#view') and page.locator('[data-value="cpp"][aria-pressed="true"]').count() > 0)
    page.locator('#view [data-value="js"]').first.click()

    # SQL
    visit(page, '/sql/never-ordered')
    for query, wanted in (('SELECT name FROM customers', 'Not yet'), ('SELEC', 'The database says'), ('SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL', 'Right, on both')):
        page.fill('#query', query)
        page.click('[data-action="check-query"]')
        page.wait_for_function("!document.querySelector('[data-action=\"check-query\"]').disabled")
        check(f'SQL: {wanted}', wanted in text('#query-result'), text('#query-result'))
    page.click('[data-action="show-tables"]')
    page.wait_for_selector('#tables table')
    visit(page, '/sql')
    check('SQL: solved', '1 of 25 solved' in text('#view'))

    # module test and mock interview
    visit(page, '/module-tests/dsa-arrays-and-lookups')
    page.click('[data-action="start-timer"]')
    page.locator('.answer summary').first.click()
    for part in range(6):
        page.click(f'[data-action="grade-answer"][data-value="{part},1"]')
    check('test result', '6 of 6 right' in text('.callout'))
    check('the clock goes on', 'left' in text('#time-left'))
    check('open answers stay open', page.evaluate("document.querySelector('.answer').open"))
    visit(page, '/mock-interviews/coding-mid')
    page.click('[data-action="grade-interview"] >> nth=2')
    check('mock grade', 'graded' in text('.callout'))

    # filters
    visit(page, '/system-design')
    page.click('[data-action="filter-area"]')
    page.wait_for_selector('#filter-area')
    check('filter of the area', page.input_value('#filter-area') == 'system-design')
    page.select_option('#filter-level', 'architect')
    found = page.locator('#filter-results .item').count()
    page.fill('#filter-text', 'database')
    check('filters narrow', 0 < page.locator('#filter-results .item').count() < found)
    page.click('[data-action="clear-filters"]')
    check('clear filters', page.locator('#filter-results .item').count() == 568)

    # settings
    visit(page, '/settings')
    page.click('[data-action="set-clock"][data-value="device"]')
    check('clock of the device', 'IST' not in page.text_content('#side [data-time]'))
    page.click('[data-action="ask-reset"][data-value="all"]')
    page.click('[data-action="reset"]')
    check('reset everything', page.evaluate("localStorage['ttp:progress']") == '{}')
    page.click('[data-action="undo-reset"]')
    check('undo', 'problems/two-sum' in page.evaluate("localStorage['ttp:progress']"))

    # small screen, old addresses, missing pages
    page.set_viewport_size({'width': 390, 'height': 760})
    visit(page, '/lessons/two-pointers')
    page.click('.page-outline summary')
    page.click('.page-outline button >> nth=2')
    check('outline jumps', page.evaluate("document.activeElement.tagName") == 'H2')
    for old, new in (('/#p-two-sum', '/problems/two-sum'), ('/#h-c1', '/lessons/two-pointers'), ('/leetcode/1', '/problems/two-sum'), ('/#days', '/system-design')):
        page.goto('about:blank')
        page.goto(SITE + old)
        page.wait_for_selector('#view h1:not(:text("Time to prepare"))')
        check(f'old address {old}', page.url == SITE + new, page.url)
    visit(page, '/problems/no-such-problem')
    check('missing page', 'not found' in text('h1'))


def test_old_data(browser):
    """Marks from before January 2027 are kept."""
    page = new_page(browser)
    page.evaluate("""() => {
      localStorage.clear();
      localStorage.setItem('dsa-prog', JSON.stringify({ 'two-sum': { s: 3, c: '2026-12-20' }, 'bk-c1': { s: 2, l: '2026-12-30' } }));
      localStorage.setItem('dsa-mine', JSON.stringify({ j1js: 'function twoSum() {}' }));
    }""")
    page.reload()
    page.wait_for_selector('.next-card')
    progress = json.loads(page.evaluate("localStorage['ttp:progress']"))
    check('old marks', progress['problems/two-sum']['coveredOn'] == '2026-12-20' and progress['lessons/two-pointers']['status'] == 2, progress)
    check('old code', 'two-sum.js' in page.evaluate("localStorage['ttp:drafts']"))


TESTS = {'features': (test_features, test_old_data), 'pages': (test_pages,), 'python': (test_python,)}

with sync_playwright() as playwright:
    chrome = playwright.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
    for name in sys.argv[1:] or TESTS:
        for test in TESTS[name]:
            test(chrome)
    chrome.close()

print(f'{len(failures)} failures', *failures, sep='\n  ')
sys.exit(bool(failures))
