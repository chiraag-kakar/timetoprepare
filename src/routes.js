/**
 * Every address of the site. `page` loads the module that draws it, only when it is opened.
 * A route with a title appears in the search.
 */
const page = name => () => import(`./pages/${name}.js`);

export const ROUTES = [
  { path: '/', title: 'Start', page: page('home') },
  { path: '/dsa', title: 'DSA', page: page('dsa') },
  { path: '/system-design', title: 'System design', page: page('area'), params: { area: 'system-design' } },
  { path: '/ai-engineering', title: 'AI engineering', page: page('area'), params: { area: 'ai' } },
  { path: '/forward-deployed-engineer', title: 'Forward deployed engineer', page: page('area'), params: { area: 'fde' } },
  { path: '/behavioural', title: 'Behavioural', page: page('area'), params: { area: 'behavioural' } },
  { path: '/tracker', title: 'Tracker and plan', page: page('tracker') },
  { path: '/practice', title: 'Practice', page: page('practice') },
  { path: '/goal-paths', title: 'Goal paths', page: page('goal-paths') },
  { path: '/mock-interviews', title: 'Mock interviews', page: page('mock-interviews') },
  { path: '/module-tests', title: 'Module tests', page: page('module-tests') },
  { path: '/sql', title: 'SQL problems', page: page('sql') },
  { path: '/javascript', title: 'JavaScript coding', page: page('javascript') },
  { path: '/pages', title: 'Everything at a glance', page: page('all-pages') },
  { path: '/settings', title: 'Settings and reset', page: page('settings') },
  { path: '/toolkit', title: 'Toolkit', page: page('toolkit') },
  { path: '/quality', title: 'How this site is checked', page: page('quality') },
  { path: '/drills/estimation', title: 'Estimation drills', page: page('drill'), params: { id: 'estimation' } },
  { path: '/drills/behavioural-questions', title: 'Behavioural questions', page: page('drill'), params: { id: 'behavioural-questions' } },
  { path: '/drills/api-design', title: 'API design drills', page: page('drill'), params: { id: 'api-design' } },
  { path: '/drills/schema-design', title: 'Schema design drills', page: page('drill'), params: { id: 'schema-design' } },
  { path: '/problems/:slug', page: page('problem') },
  { path: '/lessons/:slug', page: page('lesson') },
  { path: '/topics/:id', page: page('topic') },
  { path: '/lists/:id', page: page('list') },
  { path: '/goal-paths/:id', page: page('goal-path') },
  { path: '/module-tests/:slug', page: page('module-test') },
  { path: '/mock-interviews/:id', page: page('mock-interview') },
  { path: '/sql/:id', page: page('sql-problem') },
];

const NOT_FOUND = { page: page('not-found') };

function match(route, parts) {
  const names = route.path.split('/');
  if (names.length !== parts.length) return null;
  const params = { ...route.params };
  for (const [i, name] of names.entries()) {
    if (name.startsWith(':') && parts[i]) params[name.slice(1)] = decodeURIComponent(parts[i]);
    else if (name !== parts[i]) return null;
  }
  return params;
}

/** "/problems/two-sum/" becomes { route, params: { slug: 'two-sum' } }. */
export function findRoute(path) {
  const parts = (path.replace(/\/$/, '') || '/').split('/');
  for (const route of ROUTES) {
    const params = match(route, parts);
    if (params) return { route, params };
  }
  return { route: NOT_FOUND, params: {} };
}
