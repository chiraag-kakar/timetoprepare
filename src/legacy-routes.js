/** Old addresses that may still be in bookmarks. GitHub Pages cannot redirect, so it happens here. */
import { fetchJson } from './lib/fetcher.js';
import { catalog } from './catalog.js';

const NAMES = {
  home: '/',
  today: '/',
  drill: '/',
  days: '/system-design',
  sys: '/system-design',
  dsa: '/dsa',
  problems: '/dsa',
  library: '/dsa',
  ai: '/ai-engineering',
  fde: '/forward-deployed-engineer',
  beh: '/behavioural',
  plan: '/tracker',
  tracker: '/tracker',
  me: '/settings',
  language: '/settings',
  all: '/pages',
  practice: '/practice',
  paths: '/goal-paths',
  tests: '/module-tests',
  mocks: '/mock-interviews',
  sql: '/sql',
  jscode: '/javascript',
  toolkit: '/toolkit',
  recognise: '/toolkit',
  refresher: '/toolkit',
  templates: '/toolkit',
  learn: '/toolkit',
  about: '/quality',
  'about-library': '/quality',
  quality: '/quality',
};
const ROOMS = { p: 'problems', g: 'goal-paths', i: 'mock-interviews', q: 'sql', c: 'topics', f: 'lists' };

/** "/#p-two-sum" is now "/problems/two-sum". Returns the new address, or nothing. */
async function fromHash(hash) {
  if (NAMES[hash]) return NAMES[hash];
  const [, room, name] = hash.match(/^([a-z])-(.+)$/) ?? [];
  if (ROOMS[room]) return `/${ROOMS[room]}/${name}`;
  if (room !== 'h' && room !== 'e') return undefined;
  const { lessons, modules } = await fetchJson('/content/catalog/legacy-ids.json');
  if (room === 'h') return lessons[name] && `/lessons/${lessons[name]}`;
  return modules[name] && `/module-tests/${modules[name]}`;
}

/** Pages that were removed lead to the nearest one that remains. */
const REMOVED = {
  library: '/dsa',
  cses: '/dsa',
  similar: '/dsa',
  leetcode: '/dsa',
  'structures-and-algorithms': '/toolkit',
  about: '/quality',
  'about-library': '/quality',
};

/** A LeetCode number leads to the problem, if it is here. */
function fromPath(path) {
  const [, folder, number] = path.split('/');
  const problem = catalog.problems.find(item => String(item.number) === number);
  return folder === 'leetcode' && problem ? problem.path : REMOVED[folder];
}

export async function currentAddress() {
  const moved = location.hash ? await fromHash(location.hash.slice(1)) : fromPath(location.pathname);
  return moved ?? (location.pathname.replace(/(\.html|\/index\.html|\/)$/, '') || '/');
}
