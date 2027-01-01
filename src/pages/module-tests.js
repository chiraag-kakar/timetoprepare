import { html } from '../lib/html.js';
import { formatDay } from '../lib/dates.js';
import { catalog } from '../catalog.js';
import { testResult } from '../state/practice-results.js';
import { row } from '../components/item-list.js';
import { parentLink } from '../components/page-frame.js';

/** A module can be tested if it has lessons with questions and something else to do. */
export const testableModules = () =>
  catalog.modules.filter(module => module.items.length > 1 && module.items.some(item => item.type === 'lesson'));

function moduleRow(module) {
  const result = testResult(module.id);
  return row({
    path: `/module-tests/${module.slug}`,
    title: module.title,
    subtitle: module.summary,
    aside: result ? html`Best: ${result.best} of 6<small>${formatDay(result.takenOn, 'dayMonth')}</small>` : 'Not taken',
  });
}

export const render = () => html`<section class="stack">${parentLink('/practice', 'Practice')}<h1>Module tests</h1>
    <p class="lead">Five questions from the module, then one task that you have not covered yet, with a clock. Four right answers and a finished task mean that you can move on.</p>
  </section>
  <section>${testableModules().map(moduleRow)}</section>`;
