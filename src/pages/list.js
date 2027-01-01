/** Famous lists and companies: reachable from the search, never in the way. */
import { PROBLEM_LISTS } from '../config.js';
import { html } from '../lib/html.js';
import { fetchJson } from '../lib/fetcher.js';
import { catalog } from '../catalog.js';
import { itemRow } from '../components/item-list.js';
import { notFound } from '../components/page-frame.js';

export const load = ({ id }) => (PROBLEM_LISTS[id] ? null : fetchJson('/content/catalog/companies.json'));

export function render({ id }, companies) {
  const title = PROBLEM_LISTS[id] ?? companies.names[id];
  if (!title) return notFound('List', '/dsa', 'Back to DSA');
  const frequency = problem => companies.askedAt[problem.slug]?.[id] ?? -1;
  const problems = companies
    ? catalog.problems.filter(problem => frequency(problem) >= 0).sort((a, b) => frequency(b) - frequency(a))
    : catalog.problems.filter(problem => problem.lists?.includes(id));
  return html`<section class="stack"><h1>${title}</h1></section><section>${problems.map(itemRow)}</section>`;
}
