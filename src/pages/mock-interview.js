/** One script with a clock, notes for the interviewer and a grading sheet. */
import { html } from '../lib/html.js';
import { inline, splitSections } from '../lib/markdown.js';
import { sumOf } from '../lib/format.js';
import { onClick } from '../lib/actions.js';
import { catalog } from '../catalog.js';
import { loadMockInterview } from '../content.js';
import { gradesOf, saveGrade } from '../state/practice-results.js';
import { refresh } from '../router.js';
import { answer, prose } from '../components/prose.js';
import { notFound, parentLink } from '../components/page-frame.js';
import { resumeTimer, timer } from '../components/timer.js';

const BEST_GRADE = 4;
const ENOUGH = 3;

export async function load({ id }) {
  if (!catalog.practice.mockInterviews.some(entry => entry.id === id)) return null;
  const { data, body } = await loadMockInterview(id);
  const sections = splitSections(body);
  let minute = 0;
  const script = sections.slice(0, -1).map(({ title, body: text }) => {
    const [, minutes, name] = title.match(/^(\d+) min: (.+)$/);
    const from = minute;
    minute += Number(minutes);
    return { title: `Minute ${from} to ${minute}: ${name}`, text };
  });
  return { ...data, id, script, minutes: minute, notes: sections.at(-1).body };
}

function gradingResult(grades, lines) {
  const given = lines.map((_, i) => grades[i] ?? 0);
  const graded = given.filter(Boolean).length;
  const points = sumOf(given, grade => grade);
  if (graded < lines.length) return html`<b>${graded} of ${lines.length} graded.</b>`;
  const advice =
    Math.min(...given) < 2
      ? 'One part is missing completely. In a real interview that alone can decide. Repair it first.'
      : points >= ENOUGH * lines.length
        ? 'This would probably pass. Repeat with another script.'
        : 'Not yet. Take the two lowest lines and work on those pages.';
  return html`<b>${points} of ${BEST_GRADE * lines.length} points.</b> ${advice}`;
}

export function render(_, interview) {
  if (!interview) return notFound('Mock interview', '/mock-interviews', 'All mock interviews');
  const { id, title, summary, grading, script, minutes, notes } = interview;
  const grades = gradesOf(id);
  const gradeButton = line => points =>
    html`<button data-action="grade-interview" data-value="${id},${line},${points}" aria-pressed="${String(grades[line] === points)}">${points}</button>`;
  const gradeLine = ([name, text], i) =>
    html`<p><b>${name}.</b> ${inline(text)}</p><p class="choices" role="group" aria-label="${name}">${[1, 2, 3, BEST_GRADE].map(gradeButton(i))}</p>`;
  return html`<section class="stack">${parentLink('/mock-interviews', 'Mock interviews')}<h1>${title}</h1><p class="lead">${summary}</p>${timer(minutes)}</section>
    <section class="prose"><h2>The script</h2>${script.map(part => html`<h3>${part.title}</h3>${prose(part.text)}`)}</section>
    <section class="prose"><h2>What a strong candidate did</h2><p class="muted">Open this only after the interview.</p>${answer('Show the notes for the interviewer', prose(notes))}</section>
    <section class="prose"><h2>Grading sheet</h2><p>1 is missing, 2 is weak, 3 is what the level needs, 4 is clearly above it.</p>${grading.map(gradeLine)}<div class="callout" role="status"><p>${gradingResult(grades, grading)}</p></div></section>`;
}

export const mounted = resumeTimer;

onClick({
  'grade-interview': button => {
    const [id, line, points] = button.dataset.value.split(',');
    saveGrade(id, line, Number(points));
    refresh(button);
  },
});
