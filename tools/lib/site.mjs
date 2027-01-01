/** The site's own catalogue and loaders, used by all checks. */
import './browser.mjs';
import { catalog, findItem, findLesson, loadCatalog } from '../../src/catalog.js';
import { ROUTES } from '../../src/routes.js';
import { filesIn, readJson } from './files.mjs';

export async function loadSite() {
  await loadCatalog();
  const goalPaths = readJson('content/catalog/goal-paths.json');
  const concepts = readJson('content/toolkit/concepts.json');
  const addresses = new Set([
    ...ROUTES.filter(route => !route.path.includes(':')).map(route => route.path),
    ...catalog.items.map(item => item.path),
    ...catalog.modules.map(module => `/module-tests/${module.slug}`),
    ...goalPaths.map(path => `/goal-paths/${path.id}`),
    ...concepts.map(concept => `/topics/${concept.id}`),
    ...catalog.practice.mockInterviews.map(({ id }) => `/mock-interviews/${id}`),
    ...catalog.practice.sql.map(({ id }) => `/sql/${id}`),
  ]);
  return { catalog, findItem, findLesson, goalPaths, concepts, addresses, contentFiles: filesIn('content') };
}
