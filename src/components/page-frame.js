/** What every lesson and problem has around its text: title, goal, marks, related pages, neighbours. */
import { IMPORTANCE, REPOSITORY } from '../config.js';
import { html, join } from '../lib/html.js';
import { inlineCode } from '../lib/markdown.js';
import { formatMinutes } from '../lib/format.js';
import { areaOf, findLesson, neighbour } from '../catalog.js';
import { markPanel } from './marks.js';
import { section } from './prose.js';

const linkTo = item => html`<a href="${item.path}">${item.title}</a>`;

export const importanceTag = item => html`<span class="importance-${item.importance}">${IMPORTANCE[item.importance]}</span>`;
export const tagList = (...tags) => html`<p class="tags">${tags}</p>`;
export const plainTags = (names = []) => names.map(name => html`<span>${name}</span>`);

function goal(item) {
  const isProblem = item.type === 'problem';
  const prerequisites = item.prerequisites.map(slug => linkTo(findLesson(slug)));
  return html`<div class="goal">
    <p><b>${isProblem ? 'What you learn' : 'After this page you can answer'}:</b> ${inlineCode(isProblem ? item.lesson : item.question)}</p>
    ${prerequisites.length > 0 && html`<p><b>Read first:</b> ${join(prerequisites, ', ')}</p>`}
    <p class="muted small">About ${formatMinutes(item.minutes)}${isProblem && ', with writing the code yourself'}.</p>
  </div>`;
}

const related = item =>
  item.related.length > 0 &&
  section(
    'Related pages',
    html`<ul>${item.related.map(findLesson).map(other => html`<li>${linkTo(other)}: ${inlineCode(other.question)}</li>`)}</ul>`,
  );

/** Links to the page before and after. Each is { path, title } or undefined. */
export const neighbours = (before, next) => html`<nav class="neighbours" aria-label="Neighbouring pages">
  ${before ? html`<a href="${before.path}"><small>Before</small>${before.title}</a>` : html`<span></span>`}
  ${next && html`<a href="${next.path}"><small>Next</small>${next.title}</a>`}
</nav>`;

export function pageFrame(item, { tags, body }) {
  const report = `${REPOSITORY}/issues/new?title=${encodeURIComponent(`Mistake on: ${item.title}`)}`;
  return html`<article class="story">
    <header class="stack">
      <p class="muted"><a href="${areaOf(item).path}">${item.module.fullTitle}</a></p>
      <h1>${item.title}</h1>${tags}${goal(item)}${markPanel(item)}
    </header>
    ${body}${related(item)}
    <footer class="stack">
      <p class="muted small"><a href="${report}" target="_blank" rel="noopener">Report a mistake on this page</a> · <a href="/quality">How this site is checked</a></p>
      ${markPanel(item)}${neighbours(neighbour(item, -1), neighbour(item, 1))}
    </footer>
  </article>`;
}

export const notFound = (what, path, label) =>
  html`<section class="stack"><h1>${what} not found</h1><p><a href="${path}">${label}</a></p></section>`;

/** The link to the page above, for pages that are not in the reading order. */
export const parentLink = (path, title) => html`<p class="muted"><a href="${path}">${title}</a></p>`;
