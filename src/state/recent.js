/** What was opened last, and where the reader stopped. This is not a mark: it says nothing about progress. */
import { RECENT_LIMIT } from '../config.js';
import { stored } from '../lib/storage.js';
import { catalog, findByKey } from '../catalog.js';
import { isCovered } from './progress.js';

/** [{ key, position }], the newest first */
const recent = stored('recent', []);

export const recentItems = () => recent.value.map(({ key }) => findByKey(key)).filter(Boolean);
export const positionOf = key => recent.value.find(entry => entry.key === key)?.position ?? 0;

export function rememberPage(key) {
  const entry = { key, position: positionOf(key) };
  recent.value = [entry, ...recent.value.filter(other => other.key !== key)].slice(0, RECENT_LIMIT);
}

export function rememberPosition(key, position) {
  if (!recent.value.some(entry => entry.key === key)) return;
  recent.value = recent.value.map(entry => (entry.key === key ? { ...entry, position: Math.round(position) } : entry));
}

export const nextUncovered = () => catalog.items.find(item => !isCovered(item.key));

/** The page that was left, or the one after it if it is covered. */
export function whereToContinue() {
  for (const item of recentItems()) {
    if (!isCovered(item.key)) return { item, isResumed: true };
    const next = catalog.items.slice(item.index + 1).find(other => other.module.plan === item.module.plan && !isCovered(other.key));
    if (next) return { item: next };
  }
  const item = nextUncovered();
  return item && { item };
}

export const snapshotRecent = () => recent.value;
export const replaceRecent = value => (recent.value = value);
