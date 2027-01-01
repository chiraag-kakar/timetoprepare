/** Questions with answers that stay closed. */
import { html } from '../lib/html.js';
import { inline, splitSections } from '../lib/markdown.js';
import { loadDrill } from '../content.js';
import { answer, prose } from '../components/prose.js';
import { parentLink } from '../components/page-frame.js';

export async function load({ id }) {
  const { data, body } = await loadDrill(id);
  const [intro, ...questions] = splitSections(body);
  return { title: data.title, intro: intro.body, questions };
}

export const render = (
  _,
  { title, intro, questions },
) => html`<section class="stack">${parentLink('/practice', 'Practice')}<h1>${title}</h1><p class="lead">${inline(intro)}</p></section>
  <section class="prose">${questions.map((question, i) => answer(html`${i + 1}. ${inline(question.title)}`, prose(question.body)))}</section>`;
