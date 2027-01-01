/**
 * The index of the site: every lesson and problem, and the order in which they are read.
 * One entry ("item") has what lists need. The text of a page is loaded when the page is opened.
 *
 * item = {
 *   ...the line in content/catalog/lessons.json or problems.json,
 *   summary: the sentence under the title in lists,
 *   type: 'lesson' | 'problem',  key: 'lessons/two-pointers',  path: '/lessons/two-pointers',
 *   module: { id, title, … },    group: title of the group inside the module,  index: place in the order
 * }
 */
import { fetchJson } from './lib/fetcher.js';
import { toSlug } from './lib/format.js';

export const catalog = { items: [], lessons: [], problems: [], modules: [], areas: [], tracks: [], practice: null };

const byPath = new Map();

export const findItem = path => byPath.get(path);
export const findLesson = slug => byPath.get(`/lessons/${slug}`);
export const findProblem = slug => byPath.get(`/problems/${slug}`);
export const findByKey = key => byPath.get(`/${key}`);
export const itemsOf = areaId => catalog.items.filter(item => item.module.area === areaId);
export const modulesOf = areaId => catalog.modules.filter(module => module.area === areaId);
export const areaOf = item => catalog.areas.find(area => area.id === item.module.area);

/** The page before or after this one, inside the same plan. */
export function neighbour(item, step) {
  const next = catalog.items[item.index + step];
  return next?.module.plan === item.module.plan ? next : undefined;
}

function toItem(type, folder, entry) {
  const key = `${folder}/${entry.slug}`;
  const summary = entry.objective ?? entry.question;
  return { prerequisites: [], related: [], summary, ...entry, type, key, path: `/${key}` };
}

const dsaModule = (level, i) => ({
  ...level,
  title: `Level ${i + 1}: ${level.title}`,
  listTitle: `DSA level ${i + 1}: ${level.title}`,
  fullTitle: `DSA level ${i + 1}: ${level.title}`,
  slug: `dsa-${toSlug(level.title)}`,
  plan: 'dsa',
  unit: i,
  area: 'dsa',
});

const trackModule = (module, track, unit) => ({
  ...module,
  listTitle: module.title,
  fullTitle: `${track.title}: ${module.title}`,
  slug: toSlug(module.title),
  plan: 'engineering',
  unit,
  track: track.title,
  area: track.area,
  groups: [{ title: '', lessons: module.lessons, problems: [] }],
});

/** Puts the items of a module in reading order and tells each of them where it stands. */
function arrange(module) {
  module.items = module.groups.flatMap(group => {
    const items = [...group.lessons.map(findLesson), ...group.problems.map(findProblem)];
    return items.map(item => Object.assign(item, { module, group: group.title }));
  });
}

export async function loadCatalog() {
  const [lessons, problems, curriculum, practice] = await Promise.all(
    ['lessons', 'problems', 'curriculum', 'practice'].map(name => fetchJson(`/content/catalog/${name}.json`)),
  );
  catalog.lessons = lessons.map(entry => toItem('lesson', 'lessons', entry));
  catalog.problems = problems.map(entry => toItem('problem', 'problems', entry));
  for (const item of [...catalog.lessons, ...catalog.problems]) byPath.set(item.path, item);

  catalog.areas = curriculum.areas;
  catalog.tracks = curriculum.tracks;
  catalog.practice = practice;
  catalog.modules = [
    ...curriculum.dsaLevels.map(dsaModule),
    ...curriculum.tracks.flatMap((track, unit) => track.modules.map(module => trackModule(module, track, unit))),
  ];
  catalog.modules.forEach(arrange);
  catalog.items = catalog.modules.flatMap(module => module.items);
  catalog.items.forEach((item, index) => (item.index = index));
}
