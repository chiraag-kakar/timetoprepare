/** One data structure or technique in short, with its code and the problems that use it. */
import { html } from '../lib/html.js';
import { inlineCode } from '../lib/markdown.js';
import { fetchJson } from '../lib/fetcher.js';
import { findProblem } from '../catalog.js';
import { loadSolution, loadTemplate } from '../content.js';
import { codeBlock } from '../components/code-block.js';
import { itemRows } from '../components/item-list.js';
import { notFound } from '../components/page-frame.js';

export async function load({ id }) {
  const concept = (await fetchJson('/content/toolkit/concepts.json')).find(entry => entry.id === id);
  if (!concept?.code) return { concept };
  const [kind, name] = concept.code.split(' ');
  return { concept, program: await (kind === 'template' ? loadTemplate(name) : loadSolution(name)) };
}

export function render(_, { concept, program }) {
  if (!concept) return notFound('Topic', '/toolkit', 'Toolkit');
  return html`<section class="prose">
    <h1>${concept.name}</h1><p>${concept.about}</p><p><b>Use it when:</b> ${concept.useWhen}</p>
    ${concept.costs.length > 0 && html`<p><b>Cost:</b></p><ul>${concept.costs.map(text => html`<li>${text}</li>`)}</ul>`}
    ${program && html`<h2>${program.title ?? 'The code worth knowing'}</h2>${program.note && html`<p>${inlineCode(program.note)}</p>`}${codeBlock(program.code, program)}`}
    <h2>Problems that use it</h2>${itemRows(concept.problems.map(findProblem))}
  </section>`;
}
