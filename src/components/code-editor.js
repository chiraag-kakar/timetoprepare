/** The editor under each problem: write, run the tests, and see what failed. */
import { LANGUAGES } from '../config.js';
import { $ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { clamp, formatNumber } from '../lib/format.js';
import { onClick, onInput } from '../lib/actions.js';
import { codeIn } from '../lib/markdown.js';
import { currentLanguage } from '../state/settings.js';
import { draftOf, removeDraft, saveDraft } from '../state/drafts.js';
import { buildLargeSpec, RANDOM_SIZE, runTests } from '../judge/judge.js';
import { compilerExplorerLink, cppProgram } from '../judge/compiler-explorer.js';
import { languageSwitch, reportCopy } from './code-block.js';
import { describeInput, printValue } from './test-output.js';

const LARGE_TEST_LIMIT = { js: 3000, py: 6000 };
const WHERE_IT_RUNS = {
  cpp: html`<b>C++ does not run on this page.</b> “Run the tests” opens Compiler Explorer, a free online compiler, with the tests added. Your code is sent there.`,
  other: name => html`<b>${name} runs right here</b>, in your browser. Nothing is sent anywhere.`,
};

/** The problem whose editor is on screen: { slug, tests, bestSolution } */
let open = null;

const draftName = () => `${open.slug}.${currentLanguage()}`;
const rowsFor = code => clamp(code.split('\n').length + 2, 9, 28);

export function editor(item, { tests, sections }) {
  const language = currentLanguage();
  const isCpp = language === 'cpp';
  open = { slug: item.slug, tests, bestSolution: codeIn(sections.find(section => section.title === 'The full code').body).js };
  const code = draftOf(draftName()) ?? tests.starter[language];
  if (isCpp) setTimeout(updateCompilerLink);
  return html`<section class="stack editor" id="editor">
    <h2>Now write it yourself</h2>
    <p>Close your eyes, say the steps, then write the code from memory. ${tests.tests.length} tests check it.</p>
    <div class="row editor-head">${languageSwitch()}<p class="small" id="editor-note">${isCpp ? WHERE_IT_RUNS.cpp : WHERE_IT_RUNS.other(LANGUAGES[language].name)}</p></div>
    <textarea id="code" data-input="code" aria-describedby="editor-note" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your code" rows="${rowsFor(code)}">${code}</textarea>
    <div class="row">
      ${
        isCpp
          ? html`<a class="button" id="run-cpp" target="_blank" rel="noopener" href="https://godbolt.org">Run the tests</a><button class="link-button" data-action="copy-cpp">Copy with tests</button>`
          : html`<button class="button" data-action="run-tests">Run the tests</button>`
      }
      <button class="link-button" data-action="reset-code">Start over</button>
    </div>
    <p id="test-status" class="visually-hidden" role="status"></p>
    <div id="test-results"></div>
    <p class="muted small"><a href="https://leetcode.com/problems/${item.slug}/" target="_blank" rel="noopener">The original on LeetCode</a></p>
  </section>`;
}

/* ---- running */

/** What the result of the large input means for the reader. */
function judgeLarge(result, { large }, language) {
  const isPython = language === 'py';
  const size = isPython ? large.pythonSize : large.size;
  const row = result.rows.find(entry => !entry.isRight) ?? result.rows[0];
  const isRandom = row?.index > 0;
  const shownSize = formatNumber(isRandom && !row.isRight ? RANDOM_SIZE : ((isPython ? large.shownPythonSize : large.shownSize) ?? size));
  const fail = text => ({ isGood: false, text });

  if (result.stoppedAt !== undefined)
    return fail(
      `Correct, but too slow. A large input (size ${shownSize}) was stopped after ${LARGE_TEST_LIMIT[language] / 1000} seconds. Which work do you repeat?`,
    );
  if (row.error) return fail(`Correct on small inputs, but a large one (size ${shownSize}) ended with an error: ${row.error}`);
  if (!row.isRight)
    return fail(
      `Right on the small tests, but wrong on a ${isRandom ? 'random' : 'large'} input (size about ${shownSize}). Look for limits, equal values and positions near the end.`,
    );
  if (result.reads) {
    const reads = formatNumber(Number(result.reads.toPrecision(2)));
    return fail(
      `Right, but it read about ${reads} values. The list is sorted, so about ${Math.ceil(Math.log2(size)) * 2} reads are enough. How can each step rule out half?`,
    );
  }
  const time = row.milliseconds >= 1 ? `: ${Math.round(row.milliseconds)} ms` : '';
  return {
    isGood: true,
    text: `A large input (size ${shownSize}) is ${large.anyAnswer ? 'fast enough' : 'right and fast enough'}, too${time}.`,
  };
}

/** One large input after the normal tests: is the code still right, and fast enough? */
async function largeTest(code, language) {
  const spec = await buildLargeSpec(open.tests, open.bestSolution, language);
  if (!spec) return null;
  const result = await runTests(language, code, spec, { limit: LARGE_TEST_LIMIT[language] });
  const hasAnswer = result.stoppedAt !== undefined || result.rows.length > 0;
  return result.fatal || !hasAnswer ? null : judgeLarge(result, spec, language);
}

/** Everything that the two texts below need: one for the eye, one for a screen reader. */
function summarize(result, tests) {
  const total = tests.tests.length;
  const passed = result.rows.filter(row => row.isRight).length;
  const allPassed = passed === total;
  const failed = result.rows.find(row => !row.isRight);
  const title = allPassed ? `${total === 1 ? 'The test' : `All ${total} tests`} passed` : `${passed} of ${total} passed`;
  return { total, passed, allPassed, failed, title, printed: (failed ?? result.rows[0])?.printed ?? [] };
}

function statusText(result, tests, large) {
  if (result.fatal) return `The code could not run. ${result.fatal}`;
  const { total, passed, allPassed, failed, title } = summarize(result, tests);
  if (allPassed) return `${title}.${large ? ` ${large.text}` : ''}`;
  const parts = [`${passed} of ${total} tests passed.`];
  if (failed) {
    const reason = failed.error
      ? `Error: ${failed.error}`
      : `Expected ${printValue(tests.tests[failed.index][1])}, but got ${printValue(failed.got)}.`;
    parts.push(`Test ${failed.index + 1} failed. ${reason}`);
  }
  if (result.stoppedAt !== undefined) parts.push(`Test ${result.stoppedAt + 1} took too long.`);
  return parts.join(' ');
}

function failedTest(failed, tests) {
  const [input, expected] = tests.tests[failed.index];
  return html`<div><b>Test ${failed.index + 1}</b><pre>${((tests.params || tests.mode === 'class') && describeInput(tests, input)) || 'a prepared structure'}\n<i>expected</i> ${printValue(expected)}\n<i>${failed.error ? 'error' : 'yours'}</i> ${failed.error ?? printValue(failed.got)}</pre></div>`;
}

function resultView(result, tests, large) {
  if (result.fatal) return html`<p class="error-text">${result.fatal}</p>`;
  const { allPassed, failed, title, printed } = summarize(result, tests);
  const dot = (_, i) => {
    const row = result.rows.find(entry => entry.index === i);
    return html`<span class="${row && (row.isRight ? 'is-passed' : 'is-failed')}">${i + 1}</span>`;
  };
  return html`<p class="verdict ${allPassed && 'is-good'}">${title}</p>
    <div class="test-dots">${tests.tests.map(dot)}</div>
    ${result.stoppedAt !== undefined && html`<p>Test ${result.stoppedAt + 1} took too long and was stopped. Is there an endless loop, or too much work?</p>`}
    ${failed && failedTest(failed, tests)}
    ${allPassed && html`${large && html`<p class="${!large.isGood && 'error-text'}">${large.text}</p>`}<p>Now say out loud what it costs in time and memory, then read the solution above again and compare.</p>`}
    ${printed.length > 0 && html`<div><b>Printed</b><pre>${printed.join('\n')}</pre></div>`}`;
}

async function runEditor(button) {
  const { tests } = open;
  const language = currentLanguage();
  const code = $('#code').value;
  const output = $('#test-results');
  const show = content => output.isConnected && (output.innerHTML = content);
  const say = text => output.isConnected && ($('#test-status').textContent = text);
  const note = text => show(html`<p class="muted">${text}</p>`);

  button.disabled = true;
  say('The tests are running.');
  note(language === 'py' ? 'Starting Python…' : 'Running…');
  try {
    const result = await runTests(language, code, tests, { onProgress: (done, total) => note(`${done} of ${total}`) });
    const { allPassed } = summarize(result, tests);
    if (allPassed) note('The answers are right. Now one large input…');
    const large = allPassed && !result.fatal ? await largeTest(code, language) : null;
    show(resultView(result, tests, large));
    say(statusText(result, tests, large));
  } catch (error) {
    console.error(error);
    show(html`<p class="error-text">The tests could not be loaded. Please try again.</p>`);
    say('The tests could not be loaded.');
  }
  button.disabled = false;
}

/* ---- C++ */

const cppWithTests = () => cppProgram($('#code').value, open.tests);
let linkTimer = 0;

/** The link must be ready before the click, because browsers block windows that open later. */
function updateCompilerLink() {
  clearTimeout(linkTimer);
  linkTimer = setTimeout(async () => {
    const link = $('#run-cpp');
    if (link) link.href = await compilerExplorerLink(await cppWithTests());
  }, 250);
}

/* ---- typing */

function insert(textarea, text) {
  textarea.setRangeText(text, textarea.selectionStart, textarea.selectionEnd, 'end');
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
}

document.addEventListener('keydown', event => {
  const textarea = event.target;
  if (textarea.id !== 'code') return;
  const { indent } = LANGUAGES[currentLanguage()];
  if (event.key === 'Tab' && !event.shiftKey) {
    event.preventDefault();
    insert(textarea, indent);
  } else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    ($('[data-action="run-tests"]') ?? $('#run-cpp')).click();
  } else if (event.key === 'Enter') {
    const line = textarea.value.slice(0, textarea.selectionStart).split('\n').pop();
    const depth = line.match(/^\s*/)[0] + (/[:{]\s*$/.test(line) ? indent : '');
    if (!depth) return;
    event.preventDefault();
    insert(textarea, `\n${depth}`);
  }
});

onInput({
  code: textarea => {
    saveDraft(draftName(), textarea.value, open.tests.starter[currentLanguage()]);
    textarea.rows = rowsFor(textarea.value);
    if (currentLanguage() === 'cpp') updateCompilerLink();
  },
});

onClick({
  'run-tests': runEditor,
  'reset-code': () => {
    removeDraft(draftName());
    $('#code').value = open.tests.starter[currentLanguage()];
    $('#test-results').innerHTML = '';
    if (currentLanguage() === 'cpp') updateCompilerLink();
  },
  'copy-cpp': button => reportCopy(button, async () => navigator.clipboard.writeText(await cppWithTests())),
});
