/** One problem: the whole question, the whole solution, and an editor to write it yourself. */
import { DIFFICULTY, LANGUAGES } from '../config.js';
import { html } from '../lib/html.js';
import { findProblem } from '../catalog.js';
import { loadProblem } from '../content.js';
import { codeBlock } from '../components/code-block.js';
import { editor } from '../components/code-editor.js';
import { prose, section } from '../components/prose.js';
import { importanceTag, notFound, pageFrame, plainTags, tagList } from '../components/page-frame.js';
import { currentLanguage, setOnlyLanguage } from '../state/settings.js';
import { onRouter } from '../router.js';
import { describeInput, printValue } from '../components/test-output.js';

export async function load({ slug }) {
  return findProblem(slug) ? loadProblem(slug) : null;
}

/** "O(m · n) | O(1)" is time and memory. Other texts, such as "Wrong results", stay as they are. */
function cost(text) {
  const [time, memory] = text.split(' | ');
  const isTime = /^O|^about|^almost/i.test(time);
  return html`<p class="cost">${isTime && 'Time '}${time}${memory && `, memory ${memory}`}</p>`;
}

function example(tests, number) {
  const shown = tests.tests.slice(0, tests.examples).filter(([input]) => describeInput(tests, input))[number - 1];
  if (!shown) return '';
  const [input, expected] = shown;
  return html`<pre>${describeInput(tests, input)}\n<i>${tests.mode === 'in-place' ? 'after' : 'output'}</i> ${printValue(expected)}</pre>`;
}

function textSection({ title, body }, { tests, wrapAs }) {
  const content = prose(body, {
    slots: { cost, example: number => example(tests, Number(number)), 'try-first': () => '' },
    codeGroup: code => codeBlock(code, { wrapAs }),
  });
  if (title === 'Remember this') return html`<section class="prose callout"><h2>${title}</h2>${content}</section>`;
  const heading = title === 'The full code' ? `${title} in ${LANGUAGES[currentLanguage()].name}` : title;
  const tryFirst =
    body.includes('[[try-first]]') &&
    html`<p><button class="link-button" data-action="jump" data-value="editor">Want to try first? Go to the code editor</button></p>`;
  return html`${section(heading, title === 'Examples' ? html`<div class="examples">${content}</div>` : content)}${tryFirst}`;
}

export function render({ slug }, problem) {
  const item = findProblem(slug);
  if (!item) return notFound('Page', '/dsa', 'Back to DSA');
  setOnlyLanguage(item.onlyLanguage);
  const tags = tagList(
    importanceTag(item),
    html`<span class="difficulty-${item.difficulty}">${DIFFICULTY[item.difficulty]}</span>`,
    plainTags(item.tags),
  );
  return pageFrame(item, { tags, body: html`${problem.sections.map(part => textSection(part, problem))}${editor(item, problem)}` });
}

onRouter('leave', () => setOnlyLanguage(null));
