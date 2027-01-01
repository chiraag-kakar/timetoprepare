/** Every problem is explained in full, and its solution passes all tests and the large input. */
import { LANGUAGES } from '../../src/config.js';
import { loadProblem } from '../../src/content.js';
import { codeIn } from '../../src/lib/markdown.js';
import { buildLargeSpec, runTests } from '../../src/judge/judge.js';
import { cppTestProgram } from '../../src/judge/cpp-tests.js';

const SECTIONS = [
  'The problem',
  'Examples',
  'Understand it first',
  'The limit that decides',
  'Start simple: brute force',
  'The best way: the key idea',
  'The solution, step by step',
  'The full code',
  'Walk through an example',
  'Why it works, and what it costs',
  'What stays true at every step',
  'Common mistakes',
  'An input that breaks a tempting shortcut',
  'What the interviewer asks next',
  'Remember this',
];
/** The size of these inputs is fixed, or their large input would prove nothing. */
const WITHOUT_LARGE_INPUT = new Set([
  'number-of-1-bits',
  'reverse-bits',
  'sum-of-two-integers',
  'valid-sudoku',
  'happy-number',
  'linked-list-cycle-ii',
  'reorganize-string',
  'evaluate-division',
  'binary-search-tree-iterator',
]);

const passes = result => !result.fatal && result.stoppedAt === undefined && result.rows.length > 0 && result.rows.every(row => row.isRight);

function checkText({ problem, sections, tests, code }, need) {
  const where = `problem ${problem.slug}`;
  for (const title of SECTIONS)
    need(
      sections.some(section => section.title === title && section.body),
      where,
      `has no section "${title}"`,
    );
  const languages = problem.onlyLanguage ? [problem.onlyLanguage] : Object.keys(LANGUAGES);
  for (const language of languages) need(code[language] && tests.starter[language], where, `has no ${language} solution or start`);
  if (languages.includes('cpp')) need(!cppTestProgram(tests).includes('undefined'), where, 'its C++ tests cannot be written');
}

/** Returns how many tests ran. */
async function checkTests({ problem, tests, code }, need) {
  const result = await runTests('js', code.js, tests);
  const isComplete = result.rows.length === tests.tests.length;
  need(passes(result) && isComplete, `problem ${problem.slug}`, `the stored solution fails its own tests ${result.fatal ?? ''}`);
  return result.rows.length;
}

/** Returns whether there is a large input. */
async function checkLargeInput({ problem, tests, code }, need) {
  const where = `problem ${problem.slug}`;
  if (!tests.large) {
    need(WITHOUT_LARGE_INPUT.has(problem.slug) || problem.onlyLanguage, where, 'has no large input');
    return false;
  }
  const spec = await buildLargeSpec(tests, code.js, 'js');
  const result = spec ? await runTests('js', code.js, spec) : { fatal: 'it cannot be built', rows: [] };
  const error = result.fatal ?? result.rows.find(row => row.error)?.error ?? '';
  need(passes(result) && !result.reads, where, `the stored solution fails the large input ${error}`);
  return true;
}

export async function checkProblems({ catalog }, { need, count }) {
  let testCount = 0;
  let largeCount = 0;
  for (const problem of catalog.problems) {
    const { sections, tests } = await loadProblem(problem.slug);
    const code = codeIn(sections.find(section => section.title === 'The full code').body);
    const entry = { problem, sections, tests, code };
    checkText(entry, need);
    testCount += await checkTests(entry, need);
    largeCount += await checkLargeInput(entry, need);
  }
  count(catalog.problems.length, 'problems');
  count(testCount, 'tests');
  count(largeCount, 'large inputs');
}
