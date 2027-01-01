import { DIFFICULTY } from '../config.js';
import { html } from '../lib/html.js';
import { catalog } from '../catalog.js';
import { isSqlSolved } from '../state/practice-results.js';
import { row } from '../components/item-list.js';
import { parentLink } from '../components/page-frame.js';

const problemRow = ({ id, title, task, difficulty }) =>
  row({
    path: `/sql/${id}`,
    title,
    subtitle: task,
    aside: html`${isSqlSolved(id) && html`<span class="mark-flag"><span>Solved</span></span>`}${DIFFICULTY[difficulty]}`,
  });

export function render() {
  const problems = catalog.practice.sql;
  const groups = [...new Set(problems.map(problem => problem.group))];
  return html`<section class="stack">${parentLink('/practice', 'Practice')}<h1>SQL problems</h1>
      <p class="lead">${problems.length} problems from easy to hard. Your query runs in this browser, on SQLite. It must be right on the data that you see and on a second data set that you do not see.</p>
      <p>${problems.filter(({ id }) => isSqlSolved(id)).length} of ${problems.length} solved here. New to this? Read <a href="/lessons/normalisation-and-when-to-break-it">Normalisation</a> and <a href="/lessons/sql-in-interviews">Window functions</a> first.</p>
    </section>
    ${groups.map(group => html`<section class="module"><h2>${group}</h2><div>${problems.filter(problem => problem.group === group).map(problemRow)}</div></section>`)}`;
}
