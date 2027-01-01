/** Loads the texts and programs behind one page. */
import { fetchJson, fetchText } from './lib/fetcher.js';
import { codeIn, splitFrontMatter, splitSections } from './lib/markdown.js';
import { LANGUAGES } from './config.js';

const loadDocument = async path => splitFrontMatter(await fetchText(path));

export const loadLesson = slug => loadDocument(`/content/lessons/${slug}.md`);
export const loadDrill = id => loadDocument(`/content/drills/${id}.md`);
export const loadMockInterview = id => loadDocument(`/content/mock-interviews/${id}.md`);
export const loadSqlProblem = async id => splitSections(await fetchText(`/content/sql/${id}.md`));

export async function loadSqlDataset(name) {
  const folder = `/content/sql/datasets/${name}`;
  const [info, visible, hidden] = await Promise.all([
    fetchJson(`${folder}.json`),
    fetchText(`${folder}.visible.sql`),
    fetchText(`${folder}.hidden.sql`),
  ]);
  return { ...info, visible, hidden };
}

const loadProblemText = async slug => splitSections(await fetchText(`/content/problems/${slug}/problem.md`));
const loadTests = async slug => ({ mode: '', ...(await fetchJson(`/content/problems/${slug}/tests.json`)) });

/** The best solution of a problem in every language: { code: { js, py, cpp }, wrapAs }. */
export async function loadSolution(slug) {
  const [sections, tests] = await Promise.all([loadProblemText(slug), loadTests(slug)]);
  return { code: codeIn(sections.find(section => section.title === 'The full code').body), wrapAs: wrapName(tests) };
}

export async function loadProblem(slug) {
  const [sections, tests] = await Promise.all([loadProblemText(slug), loadTests(slug)]);
  return { sections, tests, wrapAs: wrapName(tests) };
}

/** LeetCode wants functions inside a class `Solution`. Problems that ask for a class stay as they are. */
const wrapName = tests => (tests.mode === 'class' || !tests.params ? undefined : tests.function);

export async function loadTemplate(id) {
  const { data, body } = await loadDocument(`/content/toolkit/templates/${id}.md`);
  return { title: data.title, note: body.split('```')[0].trim(), code: codeIn(body), wrapAs: data.function };
}

export async function loadClassDesign(slug) {
  const folder = `/content/class-designs/${slug}`;
  const names = Object.keys(LANGUAGES);
  const [output, ...programs] = await Promise.all([
    fetchText(`${folder}/output.txt`),
    ...names.map(name => fetchText(`${folder}/solution.${name}`)),
  ]);
  return { code: Object.fromEntries(names.map((name, i) => [name, programs[i].trimEnd()])), output: output.trimEnd() };
}

/** Hover and the "next" page: the text is there before the click. */
export function prefetch(item) {
  const request = item.type === 'problem' ? loadProblem(item.slug) : loadLesson(item.slug);
  request.catch(() => {});
}
