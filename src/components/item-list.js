/** Lists of pages: one row for each, with a box to tick, and modules made of such rows. */
import { DIFFICULTY, LEVELS } from '../config.js';
import { html } from '../lib/html.js';
import { inlineCode } from '../lib/markdown.js';
import { coveredCount, markBox, markFlag } from './marks.js';

/** What kind of page it is, in one word. */
function labelOf(item) {
  if (item.type === 'problem') return DIFFICULTY[item.difficulty];
  if (item.module.area === 'dsa' && item.module.plan === 'dsa') return 'Concept';
  return item.kind === 'case-study' ? 'Case study' : LEVELS[item.level];
}

const importanceOf = item => ({ 1: html`<b>Core</b> · `, 3: 'Deep dive · ' })[item.importance];

export const row = ({ path, title, subtitle, aside, before }) => html`<div class="item">
  ${before}<a href="${path}"><b>${title}</b>${subtitle && html`<small>${inlineCode(subtitle)}</small>`}</a><em>${aside}</em>
</div>`;

export const itemRow = item =>
  row({
    path: item.path,
    title: item.title,
    subtitle: item.summary,
    before: markBox(item),
    aside: html`${markFlag(item)}${labelOf(item)}<small class="minutes">${importanceOf(item)}${item.minutes} min</small>`,
  });

export const itemRows = items => html`<div>${items.map(itemRow)}</div>`;

/** A module with its title, its count and its rows, divided into groups if it has more than one. */
export function moduleSection(module, { heading = 'h2', items = module.items, title = module.title, summary = module.summary } = {}) {
  const groups = module.groups.filter(group => group.title);
  const head = heading === 'h3' ? html`<h3>${title}</h3>` : html`<h2>${title}</h2>`;
  return html`<section class="module" id="module-${module.id}">
    <div class="module-head">${head}${coveredCount(`module-${module.id}`, items)}</div>
    ${summary && html`<p class="muted">${summary}</p>`}
    ${
      groups.length > 1
        ? groups.map(
            group => html`<h3 class="group-title">${group.title}</h3>${itemRows(items.filter(item => item.group === group.title))}`,
          )
        : itemRows(items)
    }
  </section>`;
}

export const filterLink = area =>
  html`<p><button class="link-button" data-action="filter-area" data-value="${area}">Filter these pages by topic, level or progress</button></p>`;
