/** One SQL problem with its tables, a place for the query, and help in steps. */
import { DIFFICULTY } from '../config.js';
import { $ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { onClick, onInput } from '../lib/actions.js';
import { catalog } from '../catalog.js';
import { codeIn } from '../lib/markdown.js';
import { loadSqlDataset, loadSqlProblem } from '../content.js';
import { draftOf, removeDraft, saveDraft } from '../state/drafts.js';
import { markSqlSolved } from '../state/practice-results.js';
import { checkQuery, runQueries } from '../sql/sql.js';
import { answer, prose, section } from '../components/prose.js';
import { neighbours, notFound, tagList } from '../components/page-frame.js';

const MESSAGES = {
  'wrong-on-hidden': html`<b>Right on the rows that you see, but wrong on the second data set.</b> Think of ties, NULL, people without any row, and equal dates.`,
  right: html`<b>Right, on both data sets.</b> Now open “What the interviewer asks next”.`,
  'wrong-order': html`<b>The rows are right, but the order is not.</b>`,
  wrong: html`<b>Not yet.</b>`,
};

/** The problem on screen: { ...entry of the catalogue, dataset, solution } */
let open = null;
const draftName = () => `${open.id}.sql`;

export async function load({ id }) {
  const entry = catalog.practice.sql.find(problem => problem.id === id);
  if (!entry) return null;
  const [sections, dataset] = await Promise.all([loadSqlProblem(id), loadSqlDataset(entry.dataset)]);
  return { ...entry, dataset, sections, solution: codeIn(sections.find(({ title }) => title === 'The solution').body).sql };
}

function resultTable({ columns, rows }, limit = 12) {
  const cell = value => html`<td>${value === null ? html`<i>NULL</i>` : value}</td>`;
  return html`<div class="result-scroll"><table class="result-table">
      <thead><tr>${columns.map(name => html`<th scope="col">${name}</th>`)}</tr></thead>
      <tbody>${rows.slice(0, limit).map(values => html`<tr>${values.map(cell)}</tr>`)}</tbody>
    </table></div>
    ${rows.length > limit && html`<p class="small muted">And ${rows.length - limit} more rows.</p>`}
    ${!rows.length && html`<p class="muted">No rows.</p>`}`;
}

export function render(_, problem) {
  if (!problem) return notFound('Problem', '/sql', 'All SQL problems');
  open = problem;
  const all = catalog.practice.sql;
  const index = all.findIndex(({ id }) => id === problem.id);
  const neighbour = entry => entry && { path: `/sql/${entry.id}`, title: entry.title };
  const [task, ...help] = problem.sections;
  const { dataset } = problem;
  return html`<article class="story">
    <header class="stack"><p class="muted"><a href="/sql">SQL problems</a>: ${problem.group}</p><h1>${problem.title}</h1>${tagList(html`<span class="difficulty-${problem.difficulty}">${DIFFICULTY[problem.difficulty]}</span>`)}</header>
    ${section(task.title, prose(task.body))}
    ${section('The tables', html`<pre class="is-wrapped">${dataset.description}</pre>${dataset.note && prose(dataset.note)}<button class="link-button" data-action="show-tables">Show the rows</button><div id="tables"></div>`)}
    <section class="stack editor"><h2>Your query</h2>
      <textarea id="query" data-input="query" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Your SQL query" rows="9" placeholder="SELECT …">${draftOf(draftName())}</textarea>
      <div class="row"><button class="button" data-action="check-query">Run and check</button><button class="link-button" data-action="clear-query">Clear</button></div>
      <div id="query-result" role="status"></div>
    </section>
    <section class="prose"><h2>Help, one step at a time</h2>${help.map(({ title, body }) => answer(title, prose(body)))}</section>
    ${neighbours(neighbour(all[index - 1]), neighbour(all[index + 1]))}
  </article>`;
}

function verdictView({ verdict, got, wanted, error }) {
  if (error) return html`<p><b>${error}</b></p>`;
  const message =
    MESSAGES[verdict] ?? html`<b>Your result has ${got.columns.length} columns, but ${wanted.columns.length} are asked for.</b>`;
  const isFirstSetRight = verdict === 'right' || verdict === 'wrong-on-hidden';
  return html`<p>${message}</p>${isFirstSetRight ? resultTable(got) : html`<h3>Your result</h3>${resultTable(got)}<h3>Expected</h3>${resultTable(wanted)}`}`;
}

async function check(button) {
  const output = $('#query-result');
  const query = $('#query').value.trim();
  const { id, solution, dataset, ordered } = open;
  if (!query) return (output.innerHTML = '<p>Write a query first.</p>');
  button.disabled = true;
  output.innerHTML = '<p class="muted">Running…</p>';
  const result = await checkQuery(query, solution, dataset, ordered);
  if (result.verdict === 'right') markSqlSolved(id);
  output.innerHTML = verdictView(result);
  button.disabled = false;
}

async function showTables() {
  const output = $('#tables');
  const { tables, visible } = open.dataset;
  output.innerHTML = '<p class="muted">Loading…</p>';
  const { results, fatal } = await runQueries(tables.map(name => ({ dataset: visible, query: `SELECT * FROM ${name}` })));
  output.innerHTML = fatal ?? html`${tables.map((name, i) => html`<h3>${name}</h3>${resultTable(results[i], 40)}`)}`;
}

onInput({ query: textarea => saveDraft(draftName(), textarea.value) });
onClick({
  'check-query': check,
  'show-tables': showTables,
  'clear-query': () => {
    removeDraft(draftName());
    $('#query').value = '';
    $('#query-result').innerHTML = '';
  },
});
