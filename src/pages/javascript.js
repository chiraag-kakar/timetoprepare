/** JavaScript and concurrency: the DSA module whose problems run in one language only. */
import { html } from '../lib/html.js';
import { catalog } from '../catalog.js';
import { moduleSection } from '../components/item-list.js';
import { parentLink } from '../components/page-frame.js';

export function render() {
  const module = catalog.modules.find(other => other.id === 'dsa11');
  const title = module.title.replace(/^Level \d+: /, '');
  return html`<section class="stack">${parentLink('/practice', 'Practice')}<h1>${title}</h1><p class="lead">${module.summary} The tests run here, in your browser.</p></section>${moduleSection(module)}`;
}
