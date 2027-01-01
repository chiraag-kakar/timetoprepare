/** Starts the site: data first, then the parts around the page, then the page itself. */
import { $, whenIdle } from './lib/dom.js';
import { html } from './lib/html.js';
import { useClock } from './lib/dates.js';
import { onClick } from './lib/actions.js';
import { catalog, findItem, loadCatalog } from './catalog.js';
import { prefetch } from './content.js';
import { currentAddress } from './legacy-routes.js';
import { migrateOldData } from './state/migrate.js';
import { currentClock } from './state/settings.js';
import { nextUncovered, positionOf, rememberPage, rememberPosition } from './state/recent.js';
import { onRouter, startRouter } from './router.js';
import { startShell } from './components/shell.js';
import { startOutline } from './components/outline.js';
import { startSearch } from './components/search.js';

const isReload = () => performance.getEntriesByType('navigation')[0]?.type === 'reload';

/** The page that is opened last is the one to continue with. */
function followReading() {
  onRouter('leave', (path, position) => {
    const item = findItem(path);
    if (item) rememberPosition(item.key, position);
  });
  onRouter('open', path => {
    const item = findItem(path);
    if (item) rememberPage(item.key);
    const next = item ? catalog.items[item.index + 1] : nextUncovered();
    if (next) whenIdle(() => prefetch(next));
  });
  document.addEventListener('pointerover', event => {
    const item = findItem(event.target.closest?.('a')?.pathname);
    if (item) prefetch(item);
  });
}

onClick({
  'filter-area': async button => {
    const { openWithArea } = await import('./pages/all-pages.js');
    openWithArea(button.dataset.value);
  },
});

async function start() {
  await Promise.all([loadCatalog(), migrateOldData()]);
  useClock(currentClock());
  followReading();
  startShell();
  startOutline();
  startSearch();
  const path = await currentAddress();
  const item = isReload() && findItem(path);
  await startRouter(path, item ? positionOf(item.key) : undefined);
}

start().catch(error => {
  console.error(error);
  $('#view').innerHTML =
    html`<section class="stack"><h1>Time to prepare</h1><p>The pages did not load. Check your connection and reload the page.</p></section>`;
});
