/** One path, week by week. */
import { SECOND_ROUND } from '../config.js';
import { html, join } from '../lib/html.js';
import { fetchJson } from '../lib/fetcher.js';
import { formatMinutes, sumOf } from '../lib/format.js';
import { findItem } from '../catalog.js';
import { isCovered } from '../state/progress.js';
import { coveredCount } from '../components/marks.js';
import { itemRows } from '../components/item-list.js';
import { notFound, parentLink } from '../components/page-frame.js';

const minutesOf = items => sumOf(items, item => item.minutes);

export async function loadGoalPaths() {
  const paths = await fetchJson('/content/catalog/goal-paths.json');
  return paths.map(path => {
    const weeks = path.weeks.map(week => ({ ...week, items: week.steps.map(findItem) }));
    const items = weeks.flatMap(week => week.items);
    return { ...path, weeks, items, hours: (minutesOf(items) * SECOND_ROUND) / 60 };
  });
}

export const load = async ({ id }) => (await loadGoalPaths()).find(path => path.id === id);

const weekSection = ({ title, items, practice }, i, path) => html`<section class="module">
  <div class="module-head"><h2>Week ${i + 1}: ${title}</h2>${coveredCount(`path-${path.id}-week-${i}`, items)}</div>
  <p class="muted">About ${formatMinutes(minutesOf(items))}, then the second round.</p>
  ${itemRows(items)}
  ${
    practice.length > 0 &&
    html`<p><b>Then practise:</b> ${join(
      practice.map(entry => html`<a href="${entry.path}">${entry.title}</a>`),
      ', ',
    )}</p>`
  }
</section>`;

export function render(_, path) {
  if (!path) return notFound('Path', '/goal-paths', 'All paths');
  const next = path.items.find(item => !isCovered(item.key));
  return html`<section class="stack">
      ${parentLink('/goal-paths', 'Goal paths')}<h1>${path.title}</h1><p class="lead">${path.summary}</p>
      <p>About ${Math.round(path.hours)} hours in ${path.weeks.length} weeks, with time for a second round.</p>
      ${coveredCount(`path-${path.id}`, path.items, { hasBar: true })}
      ${next ? html`<a class="next-card" href="${next.path}"><small>Next on this path</small><b>${next.title}</b><span>${next.minutes} min</span></a>` : html`<p class="next-card">You have covered this path. Now take the mock interviews again.</p>`}
    </section>
    ${path.weeks.map((week, i) => weekSection(week, i, path))}`;
}
