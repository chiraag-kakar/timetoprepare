/** The order: nothing is asked for before it was explained, and every pattern has enough problems. */
import { IMPORTANCE, LEVELS, DIFFICULTY } from '../../src/config.js';
import { readJson } from '../lib/files.mjs';

const MIN_PROBLEMS = 4;
/** Rare patterns may be small, and two patterns have no easy problem that is worth it. */
const SMALL_PATTERNS = new Set(['range', 'deque', 'advdp']);
const WITHOUT_EASY = new Set(['back', 'path']);

export function checkCurriculum({ catalog, goalPaths, findItem, findLesson, addresses }, { need }) {
  for (const item of catalog.items) {
    need(IMPORTANCE[item.importance], item.key, 'has no importance');
    need(item.type === 'lesson' ? LEVELS[item.level] : DIFFICULTY[item.difficulty], item.key, 'has no level');
    for (const slug of [...item.prerequisites, ...item.related]) need(findLesson(slug), item.key, `refers to the missing lesson ${slug}`);
    for (const earlier of item.prerequisites.map(findLesson).filter(Boolean)) {
      const isLater =
        earlier.module.plan === item.module.plan &&
        earlier.index > item.index &&
        (item.type === 'lesson' || earlier.module !== item.module);
      need(!isLater, item.key, `asks for ${earlier.slug}, which comes later`);
    }
  }

  const patterns = readJson('content/toolkit/patterns.json');
  for (const id of new Set(catalog.problems.map(problem => problem.pattern))) {
    const problems = catalog.problems.filter(problem => problem.pattern === id);
    need(patterns[id], `pattern ${id}`, 'has no name');
    if (SMALL_PATTERNS.has(id)) continue;
    need(problems.length >= MIN_PROBLEMS, `pattern ${id}`, `has fewer than ${MIN_PROBLEMS} problems`);
    need(WITHOUT_EASY.has(id) || problems.some(problem => problem.difficulty === 'easy'), `pattern ${id}`, 'has no easy problem');
  }

  for (const { id, weeks } of goalPaths) {
    for (const { title, steps, practice } of weeks) {
      const where = `goal path ${id}, ${title}`;
      for (const step of steps) need(findItem(step)?.importance === 1, where, `contains ${step}, which is missing or not Core`);
      for (const { path } of practice) need(addresses.has(path), where, `links to the missing page ${path}`);
    }
  }
}
