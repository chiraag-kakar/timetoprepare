import { html } from '../lib/html.js';
import { coveredCount } from '../components/marks.js';
import { parentLink } from '../components/page-frame.js';
import { loadGoalPaths } from './goal-path.js';

export const load = loadGoalPaths;

const card = path =>
  html`<a class="card" href="/goal-paths/${path.id}"><b>${path.title}</b><small>${path.summary}</small><small>${path.weeks.length} weeks · about ${Math.round(path.hours)} hours · ${Math.ceil(path.hours / path.weeks.length)} hours a week · ${path.items.length} pages</small>${coveredCount(`path-${path.id}`, path.items, { hasBar: true })}</a>`;

export const render = (_, paths) => html`<section class="stack">
    ${parentLink('/practice', 'Practice')}<h1>Goal paths</h1>
    <p class="lead">Choose the interview you have, and follow one list. Each path uses only the most important pages. The hours are an estimate: reading, writing the code yourself, and a second round for what you forgot.</p>
  </section>
  <section class="stack">${paths.map(card)}</section>
  <section class="prose"><h2>How to use a path</h2><ul>
    <li>Tick a page only when you could explain it without looking.</li>
    <li>At the end of each week take the module test of the modules you touched.</li>
    <li>Less time? Keep the order and drop from the end of each week. Never drop the mock interviews.</li>
  </ul></section>`;
