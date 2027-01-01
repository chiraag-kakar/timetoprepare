/** One lesson. Its text may ask for a program or for the solution of a problem. */
import { LEVELS } from '../config.js';
import { html, join } from '../lib/html.js';
import { inlineCode } from '../lib/markdown.js';
import { formatDay } from '../lib/dates.js';
import { findLesson, findProblem } from '../catalog.js';
import { loadClassDesign, loadLesson, loadSolution, loadTemplate } from '../content.js';
import { codeBlock } from '../components/code-block.js';
import { lessonProse } from '../components/prose.js';
import { importanceTag, notFound, pageFrame, plainTags, tagList } from '../components/page-frame.js';

const CPP_INCLUDES = '#include <bits/stdc++.h>\nusing namespace std;\n\n';
const LOADERS = { solution: loadSolution, template: loadTemplate, 'class-design': loadClassDesign };

/** [[solution two-sum]], [[template heap]] or [[class-design]] in a text, loaded before the page is drawn. */
async function loadProgram(text, slug) {
  const [, name, argument] = text.match(/^\[\[(solution|template|class-design) ?(.*)\]\]$/m) ?? [];
  return name && LOADERS[name](argument || slug);
}

export async function load({ slug }) {
  if (!findLesson(slug)) return null;
  const { data, body } = await loadLesson(slug);
  return { ...data, body, program: await loadProgram(body, slug) };
}

const slotsFor = program => ({
  solution: slug =>
    html`<p>This is the full solution of <a href="/problems/${slug}">${findProblem(slug).title}</a>.</p>${codeBlock(program.code, program)}`,
  template: () => html`<p>${inlineCode(program.note)}</p>${codeBlock(program.code, program)}`,
  'class-design': () =>
    html`${codeBlock(program.code, { copyPrefix: CPP_INCLUDES })}<h3>What it prints</h3><pre tabindex="0">${program.output}</pre>`,
});

function sourceNote(item, { sources = [], checked }) {
  const link = ([title, url, year]) => html`<a href="${url}" target="_blank" rel="noopener">${title}</a>${year && ` (${year})`}`;
  return html`<p class="muted">Read the original: ${join(sources.map(link), ', ')}.${item.kind === 'case-study' && ' Numbers and technologies are as described in these sources at the time. Sources without a year may have changed since.'}${checked && ` The main facts on this page were checked against published sources on ${formatDay(checked)}.`}</p>`;
}

export function render({ slug }, lesson) {
  const item = findLesson(slug);
  if (!item) return notFound('Page', '/', 'Back to the start');
  const tags = tagList(importanceTag(item), html`<span class="level-${item.level}">${LEVELS[item.level]}</span>`, plainTags(lesson.tags));
  return pageFrame(item, {
    tags,
    body: html`<div class="prose">${lessonProse(lesson.body, { slots: slotsFor(lesson.program) })}${sourceNote(item, lesson)}</div>`,
  });
}
