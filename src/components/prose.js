/** Texts as the pages show them: with drawings, and with questions whose answers stay closed. */
import { $$ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { inline, markdown } from '../lib/markdown.js';
import { onClick } from '../lib/actions.js';
import { classDiagram, diagram } from './diagram.js';
import { splitQuestions } from './questions.js';

const blocks = { diagram, classes: classDiagram, wrap: code => html`<pre class="is-wrapped">${code}</pre>` };

export const prose = (source, options) => markdown(source, { blocks, ...options });
export const section = (title, content) => content && html`<section class="prose"><h2>${title}</h2>${content}</section>`;
export const answer = (title, content) => html`<details class="answer"><summary><b>${title}</b></summary>${content}</details>`;

export function lessonProse(source, options) {
  const { before, questions, after } = splitQuestions(source);
  if (!questions.length) return prose(source, options);
  return html`${prose(before, options)}
    <h2>Interview questions</h2>
    <p class="muted">Answer aloud first, in two or three sentences. Then open the answer and compare. <button class="link-button" data-action="toggle-answers">Open all answers</button></p>
    ${questions.map(entry => (entry.question ? answer(inline(entry.question), prose(entry.answer, options)) : prose(entry.text, options)))}
    ${after && prose(after, options)}`;
}

onClick({
  'toggle-answers': button => {
    const answers = $$('#view .answer');
    const open = answers.some(entry => !entry.open);
    answers.forEach(entry => (entry.open = open));
    button.textContent = open ? 'Close all answers' : 'Open all answers';
  },
});
