/**
 * Until January 2027 the site stored its data under short names such as "dsa-prog" and page
 * numbers such as "bk-c0". This moves everything to the current names, once. The old data stays
 * where it was. The file can be removed when nobody has old data any more.
 */
import { fetchJson } from '../lib/fetcher.js';
import { readStorage, reloadStored, writeStorage } from '../lib/storage.js';

const DONE = 'ttp:migrated';
const old = name => readStorage(`dsa-${name}`);
const write = (name, value) => value && writeStorage(`ttp:${name}`, value);
const mapEntries = (object, change) =>
  Object.fromEntries(
    Object.entries(object ?? {})
      .map(change)
      .filter(Boolean),
  );

export async function migrateOldData() {
  if (readStorage(DONE)) return;
  if (!Object.keys(localStorage).some(name => name.startsWith('dsa-'))) return writeStorage(DONE, true);

  const [{ lessons }, problems] = await Promise.all([
    fetchJson('/content/catalog/legacy-ids.json'),
    fetchJson('/content/catalog/problems.json'),
  ]);
  const slugs = new Set(problems.map(problem => problem.slug));
  const slugOfNumber = new Map(problems.map(problem => [String(problem.number), problem.slug]));
  const toKey = key => {
    const name = key.replace(/^(bk|lc)-/, '');
    if (key.startsWith('bk-')) return lessons[name] && `lessons/${lessons[name]}`;
    return slugs.has(name) && `problems/${name}`;
  };

  write(
    'progress',
    mapEntries(old('prog'), ([key, mark]) => {
      const isCovered = mark.s === 3;
      return (
        toKey(key) && [
          toKey(key),
          { status: mark.s, coveredOn: isCovered ? mark.c || mark.l || mark.f || '' : '', reviews: mark.r, reviewedOn: mark.rd },
        ]
      );
    }),
  );
  write(
    'recent',
    old('recent')
      ?.map(({ k, y }) => ({ key: toKey(k), position: y }))
      .filter(entry => entry.key),
  );
  write('settings', { language: old('lang') ?? 'js', clock: old('tz') === 'dev' ? 'device' : 'india' });
  write(
    'drafts',
    mapEntries(old('mine'), ([key, code]) => {
      if (key.startsWith('q')) return [`${key.slice(1)}.sql`, code];
      const [, number, language] = key.match(/^j(-?\d+)(js|py|cpp)$/) ?? [];
      return slugOfNumber.has(number) && [`${slugOfNumber.get(number)}.${language}`, code];
    }),
  );
  const plans = old('plans') ?? {};
  const toPlan = plan => plan && { units: plan.lv, amount: plan.n, per: plan.per };
  write('plans', {
    ...(plans.dsa && { dsa: toPlan(plans.dsa) }),
    ...(plans.days && { engineering: toPlan(plans.days) }),
    ...(plans.week && { weekHours: plans.week.h }),
  });
  write(
    'module-tests',
    mapEntries(old('exams'), ([id, result]) => [id, { best: result.b, takenOn: result.d, round: result.n }]),
  );
  write('solved-sql', old('sqldone'));
  write(
    'mock-grades',
    Object.fromEntries(
      Object.keys(localStorage)
        .filter(name => name.startsWith('dsa-mock-'))
        .map(name => [name.slice(9), readStorage(name)]),
    ),
  );

  writeStorage(DONE, true);
  reloadStored();
}
