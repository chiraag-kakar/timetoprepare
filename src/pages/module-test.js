/** Five questions from the lessons of a module and one task, graded by the reader. */
import { html } from '../lib/html.js';
import { inline, inlineCode } from '../lib/markdown.js';
import { shuffle, sumOf } from '../lib/format.js';
import { onClick } from '../lib/actions.js';
import { loadLesson } from '../content.js';
import { isCovered } from '../state/progress.js';
import { saveTestResult, testResult } from '../state/practice-results.js';
import { refresh } from '../router.js';
import { answer, prose } from '../components/prose.js';
import { splitQuestions } from '../components/questions.js';
import { notFound, parentLink } from '../components/page-frame.js';
import { resumeTimer, timer } from '../components/timer.js';
import { testableModules } from './module-tests.js';

const QUESTION_COUNT = 5;
const TASK = QUESTION_COUNT;
const MINUTES = { easy: 20, medium: 30, hard: 45, design: 45, lesson: 10 };
const isDesign = item => item.summary.startsWith('Design ');

/** The test that is being taken: { moduleId, round, grades: { 0: 1, 1: 0 } } */
let current = {};

export async function load({ slug }) {
  const module = testableModules().find(other => other.slug === slug);
  if (!module) return null;
  const lessons = module.items.filter(item => item.type === 'lesson');
  const texts = await Promise.all(lessons.map(item => loadLesson(item.slug)));
  const questions = lessons.flatMap((item, i) =>
    splitQuestions(texts[i].body)
      .questions.filter(entry => entry.question)
      .map(entry => ({ ...entry, item })),
  );
  return { module, lessons, questions };
}

/** A problem that is not covered yet, or a design question, or at least a lesson. */
function chooseTask({ module, lessons }, seed) {
  const problems = module.items.filter(item => item.type === 'problem');
  const open = problems.filter(item => !isCovered(item.key));
  const candidates = [open, problems, lessons.filter(isDesign), lessons].find(items => items.length);
  return shuffle(candidates, seed)[0];
}

const gradeButtons = (part, yes, no) =>
  html`<p class="choices" role="group" aria-label="How did it go?">${[
    [1, yes],
    [0, no],
  ].map(
    ([points, label]) =>
      html`<button data-action="grade-answer" data-value="${part},${points}" aria-pressed="${String(current.grades[part] === points)}">${label}</button>`,
  )}</p>`;

function verdict(points, graded, total) {
  if (graded < total) return 'Grade all parts to see what to do next.';
  if (points >= 5) return 'You can move on. The questions come back in the review after some days.';
  if (points >= 3) return 'Nearly. Read the pages of the questions you missed, and take a new test tomorrow.';
  return 'Go through the module again before you move on. That is normal on the first try.';
}

export function render(_, test) {
  if (!test) return notFound('Test', '/module-tests', 'All tests');
  const { module } = test;
  if (current.moduleId !== module.id) current = { moduleId: module.id, round: (testResult(module.id)?.round ?? 0) + 1, grades: {} };

  const questions = shuffle(test.questions, current.round).slice(0, QUESTION_COUNT);
  const task = chooseTask(test, current.round + 7);
  const isProblem = task.type === 'problem';
  const minutes = MINUTES[isProblem ? task.difficulty : isDesign(task) ? 'design' : 'lesson'];
  const grades = Object.values(current.grades);
  const points = sumOf(grades, grade => grade);
  const total = questions.length + 1;

  const questionView = (entry, i) =>
    html`${answer(html`${i + 1}. ${inline(entry.question)}`, html`${prose(entry.answer)}<p class="small">From <a href="${entry.item.path}">${entry.item.title}</a></p>`)}${gradeButtons(i, 'I had it', 'I did not')}`;
  return html`<section class="stack">${parentLink('/module-tests', 'Module tests')}<h1>Test: ${module.title}</h1><p class="lead">Say each answer aloud before you open it. Be strict: “nearly” is a no.</p></section>
    <section class="prose"><h2>Part 1: five questions</h2>${questions.map(questionView)}</section>
    <section class="prose"><h2>Part 2: one task, ${minutes} minutes</h2>
      <p><b>${isProblem ? task.title : 'Without opening the page'}:</b> ${inlineCode(task.summary)}</p>${timer(minutes)}
      <p><a href="${task.path}">${isProblem ? 'Open the problem. Go directly to the editor and do not read the solution' : 'Open the page only after you have finished, and compare'}</a></p>
      ${gradeButtons(TASK, 'Finished in time', 'Not finished')}
    </section>
    <section class="prose callout" role="status"><h2>${grades.length < total ? `${grades.length} of ${total} graded` : `${points} of ${total} right`}</h2><p>${verdict(points, grades.length, total)}</p>${grades.length === total && html`<button class="link-button" data-action="new-test">New questions</button>`}</section>`;
}

export const mounted = resumeTimer;

onClick({
  'grade-answer': button => {
    const [part, points] = button.dataset.value.split(',').map(Number);
    current.grades[part] = points;
    const grades = Object.values(current.grades);
    if (grades.length === QUESTION_COUNT + 1)
      saveTestResult(
        current.moduleId,
        sumOf(grades, grade => grade),
        current.round,
      );
    refresh(button);
  },
  'new-test': () => {
    current = { ...current, round: current.round + 1, grades: {} };
    refresh();
    scrollTo(0, 0);
  },
});
