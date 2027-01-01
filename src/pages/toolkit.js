/** Patterns, limits, easy mistakes, syntax and templates on one page. */
import { LANGUAGES } from '../config.js';
import { html, join } from '../lib/html.js';
import { highlight } from '../lib/highlight.js';
import { inlineCode } from '../lib/markdown.js';
import { fetchJson } from '../lib/fetcher.js';
import { loadTemplate } from '../content.js';
import { currentLanguage } from '../state/settings.js';
import { codeBlock } from '../components/code-block.js';
import { section } from '../components/prose.js';

const FILES = ['guide', 'patterns', 'syntax'];

export async function load() {
  const [guide, patterns, syntax] = await Promise.all(FILES.map(name => fetchJson(`/content/toolkit/${name}.json`)));
  return { guide, patterns, syntax, templates: await Promise.all(guide.templates.map(loadTemplate)) };
}

/** Every way through the questions: [{ answers: ['A tree', 'Levels…'], patterns: ['tree'] }] */
function waysThrough(node, answers = []) {
  return Object.entries(node.options).flatMap(([label, next]) =>
    Array.isArray(next) ? [{ answers: [...answers, label], patterns: next }] : waysThrough(next, [...answers, label]),
  );
}

function patternFinder(tree, names) {
  const way = ({ answers, patterns }) =>
    html`<li>${answers.length > 1 && `${answers.slice(1).join(', then: ')}: `}${join(
      patterns.map(id => html`<b>${names[id]}</b>`),
      ' or ',
    )}</li>`;
  const ways = waysThrough(tree);
  return Object.keys(tree.options).map(
    given => html`<h3>${given}</h3><ul>${ways.filter(({ answers }) => answers[0] === given).map(way)}</ul>`,
  );
}

const mistakes = ({ language, rules }) =>
  html`<h3>${LANGUAGES[language].name}</h3><ul>${rules.map(rule => html`<li>${inlineCode(rule)}</li>`)}</ul>`;
const limitRow = ([size, cost, method]) => html`<tr><td>n ${size}</td><td><b>${cost}</b></td><td>${method}</td></tr>`;
const syntaxGroup = ({ title, intro, rows }) =>
  html`<h3>${title}</h3><p>${intro}</p><div>${rows.map(
    ({ task, cost, ...code }) =>
      html`<div class="syntax-row"><b>${task}${cost && html`<small>${cost}</small>`}</b><code>${highlight(code[currentLanguage()], currentLanguage())}</code></div>`,
  )}</div>`;
const template = ({ title, note, ...program }) =>
  html`<h3>${title}</h3>${note && html`<p>${inlineCode(note)}</p>`}${codeBlock(program.code, program)}`;

export function render(_, { guide, patterns, syntax, templates }) {
  const { name } = LANGUAGES[currentLanguage()];
  return html`<section class="stack"><h1>Toolkit</h1></section>
    ${section('Which pattern is it?', html`<p>Look at what you are given, then at what is asked.</p>${patternFinder(guide.decisionTree, patterns)}`)}
    ${section('How fast must it be?', html`<p>The limit on n in the problem tells you which running time is still fast enough.</p><table><tbody>${guide.limits.map(limitRow)}</tbody></table>`)}
    ${section('Easy mistakes', guide.mistakes.map(mistakes))}
    ${section(`Syntax in ${name}`, syntax.map(syntaxGroup))}
    ${section(`Templates in ${name}`, templates.map(template))}`;
}
