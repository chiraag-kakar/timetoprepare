import { html } from '../lib/html.js';
import { inline } from '../lib/markdown.js';
import { catalog, modulesOf } from '../catalog.js';
import { filterLink, moduleSection } from '../components/item-list.js';

export function render() {
  const { title, lead } = catalog.areas.find(area => area.id === 'dsa');
  return html`<section class="stack"><h1>${title}</h1><p class="lead">${inline(lead.replace('{problems}', catalog.problems.length))}</p>${filterLink('dsa')}</section>
    ${modulesOf('dsa').map(module => moduleSection(module))}
    <section class="stack"><h2>More to practise</h2><ul class="prose"><li><a href="/toolkit">Toolkit</a>: which pattern fits which question, code templates and syntax.</li><li><a href="/practice">Practice</a>: SQL, drills, module tests and mock interviews.</li></ul></section>`;
}
