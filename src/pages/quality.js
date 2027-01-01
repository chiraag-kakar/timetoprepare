/** What was checked, how, and what was not. The text is in content/pages/quality.md. */
import { html } from '../lib/html.js';
import { inline, splitFrontMatter } from '../lib/markdown.js';
import { fetchText } from '../lib/fetcher.js';
import { catalog } from '../catalog.js';
import { prose } from '../components/prose.js';

export const load = async () => splitFrontMatter(await fetchText('/content/pages/quality.md'));

export function render(_, { data, body }) {
  const text = body.replace('{lessons}', catalog.lessons.length).replaceAll('{problems}', catalog.problems.length);
  return html`<section class="stack"><h1>${data.title}</h1><p class="lead">${inline(data.lead)}</p></section><section class="prose">${prose(text)}</section>`;
}
