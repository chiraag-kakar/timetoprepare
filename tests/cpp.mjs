/**
 * Compiles every C++ solution with its tests, as the site hands them to Compiler Explorer.
 * Needs g++. Takes some minutes: `npm run test:cpp`, or `npm run test:cpp two-sum` for one problem.
 */
import '../tools/lib/browser.mjs';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { catalog, loadCatalog } from '../src/catalog.js';
import { loadProblem } from '../src/content.js';
import { codeIn } from '../src/lib/markdown.js';
import { cppProgram } from '../src/judge/compiler-explorer.js';
import { wrapInSolution } from '../src/judge/wrap.js';

const only = process.argv[2];
const folder = mkdtempSync(join(tmpdir(), 'cpp-'));
const failures = [];
await loadCatalog();

/** Every C++ program on the page: brute force, better way, best way. */
function programsOf({ sections, wrapAs, tests }) {
  const codes = sections.map(section => codeIn(section.body).cpp).filter(Boolean);
  const isWrapped = wrapAs || tests.mode !== 'class';
  return codes.map(code => (isWrapped && !code.startsWith(`class ${tests.function}`) ? wrapInSolution(code, 'cpp') : code));
}

for (const { slug, onlyLanguage } of catalog.problems.filter(problem => !only || problem.slug === only)) {
  if (onlyLanguage) continue;
  const problem = await loadProblem(slug);
  for (const [i, code] of programsOf(problem).entries()) {
    const source = join(folder, `${slug}-${i}.cpp`);
    writeFileSync(source, await cppProgram(code, problem.tests));
    let output;
    try {
      execFileSync('g++', ['-std=c++17', '-w', '-o', `${source}.out`, source]);
      output = execFileSync(`${source}.out`, { encoding: 'utf8', timeout: 60_000 });
    } catch (error) {
      output = String(error.stderr || error.message).slice(0, 300);
    }
    const count = problem.tests.tests.length;
    if (!output.endsWith(`${count} of ${count} passed\n`)) failures.push(`${slug} (${i}): ${output}`);
  }
}
console.log(failures.length ? failures.join('\n') : 'All C++ solutions pass their tests.');
process.exit(failures.length ? 1 : 0);
