/** One area such as system design, with its tracks and modules. */
import { html } from '../lib/html.js';
import { inline } from '../lib/markdown.js';
import { catalog, modulesOf } from '../catalog.js';
import { filterLink, moduleSection } from '../components/item-list.js';

/** The first tracks are levels that build on each other. The others can be read in any order. */
const trackTitle = (track, i) => (track.isLevel ? `Level ${i + 1}: ${track.title}` : track.title);

export function render({ area: id }) {
  const { title, lead } = catalog.areas.find(area => area.id === id);
  const tracks = catalog.tracks.filter(track => track.area === id);
  const hasTracks = tracks.length > 1;
  const trackSection = (track, i) => html`<section class="track">
    ${hasTracks && html`<h2 class="track-title">${trackTitle(track, i)}</h2>`}
    ${modulesOf(id)
      .filter(module => module.track === track.title)
      .map(module => moduleSection(module, { heading: hasTracks ? 'h3' : 'h2' }))}
  </section>`;
  return html`<section class="stack"><h1>${title}</h1><p class="lead">${inline(lead)}</p>${filterLink(id)}</section>${tracks.map(trackSection)}`;
}
