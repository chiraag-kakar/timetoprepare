/** Mock interviews and drills load, and every SQL solution returns rows on both data sets. */
import initSqlJs from '../../vendor/sql-js/sql-wasm.js';
import { join } from 'node:path';
import { loadDrill, loadMockInterview, loadSqlDataset, loadSqlProblem } from '../../src/content.js';
import { codeIn, splitSections } from '../../src/lib/markdown.js';
import { sameRows } from '../../src/sql/sql.js';
import { ROOT } from '../lib/files.mjs';

export async function checkPractice({ catalog }, { need, count }) {
  const { drills, mockInterviews, sql } = catalog.practice;
  for (const { id } of drills) need(splitSections((await loadDrill(id)).body).length > 5, `drill ${id}`, 'has too few questions');
  for (const { id } of mockInterviews)
    need((await loadMockInterview(id)).data.grading.length >= 4, `mock interview ${id}`, 'has no grading sheet');

  const SQL = await initSqlJs({ locateFile: file => join(ROOT, 'vendor/sql-js', file) });
  for (const problem of sql) {
    const where = `SQL problem ${problem.id}`;
    const sections = await loadSqlProblem(problem.id);
    const query = codeIn(sections.find(({ title }) => title === 'The solution').body).sql;
    const dataset = await loadSqlDataset(problem.dataset);
    for (const name of ['visible', 'hidden']) {
      const database = new SQL.Database();
      try {
        database.run(dataset[name]);
        const rows = { rows: database.exec(query)[0]?.values ?? [] };
        need(rows.rows.length && sameRows(rows, rows, problem.ordered), where, `the solution returns no rows on the ${name} data`);
      } catch (error) {
        need(false, where, error.message);
      }
      database.close();
    }
  }
  count(sql.length * 2, 'SQL runs');
}
