/**
 * The reader's marks. Only the reader sets them: opening a page never does.
 * progress = { 'problems/two-sum': { status, coveredOn, reviews, reviewedOn } }
 */
import { REVIEW_DAYS, STATUS } from '../config.js';
import { stored } from '../lib/storage.js';
import { daysBetween, mondayOf, today } from '../lib/dates.js';
import { findByKey } from '../catalog.js';

const progress = stored('progress', {});
const listeners = [];

export const onProgress = listener => listeners.push(listener);

function save(key, change) {
  progress.update({ [key]: { status: STATUS.notStarted, ...progress.value[key], ...change } });
  listeners.forEach(listener => listener(key));
}

export const statusOf = key => progress.value[key]?.status ?? STATUS.notStarted;
export const isCovered = key => statusOf(key) === STATUS.covered;
export const coveredOn = key => (isCovered(key) ? progress.value[key].coveredOn : '');
export const markCount = () => Object.values(progress.value).filter(mark => mark.status).length;

/** Marks of pages that were removed stay stored, but are not shown. */
const markedItems = () => Object.keys(progress.value).map(findByKey).filter(Boolean);
export const itemsWithStatus = status => markedItems().filter(item => statusOf(item.key) === status);

export function setStatus(key, status, day) {
  const isNew = status === STATUS.covered && !isCovered(key);
  save(key, { status, coveredOn: status === STATUS.covered ? (day ?? (isNew ? today() : coveredOn(key))) : '' });
}

/** { '2026-12-29': 3 } */
export function coveredPerDay() {
  const days = {};
  for (const item of itemsWithStatus(STATUS.covered)) days[coveredOn(item.key)] = (days[coveredOn(item.key)] ?? 0) + 1;
  return days;
}

export function coveredTotals() {
  const now = today();
  const monday = mondayOf(now);
  const days = coveredPerDay();
  const week = Object.keys(days).filter(day => day >= monday && day <= now);
  return { today: days[now] ?? 0, week: week.reduce((sum, day) => sum + days[day], 0) };
}

/** Covered pages that should be recalled again, the most overdue first. */
export function dueForReview() {
  const overdueBy = ({ key }) => {
    const { reviewedOn, reviews = 0 } = progress.value[key];
    return daysBetween(reviewedOn || coveredOn(key), today()) - REVIEW_DAYS[Math.min(reviews, REVIEW_DAYS.length - 1)];
  };
  return itemsWithStatus(STATUS.covered)
    .map(item => ({ item, days: overdueBy(item) }))
    .filter(({ days }) => days >= 0)
    .sort((a, b) => b.days - a.days)
    .map(({ item }) => item);
}

export const confirmReview = key => save(key, { reviews: (progress.value[key]?.reviews ?? 0) + 1, reviewedOn: today() });
export const failReview = key => save(key, { status: STATUS.needsRevision, coveredOn: '', reviews: 0, reviewedOn: '' });

export const snapshotProgress = () => progress.value;
export function replaceProgress(value) {
  progress.value = value;
  listeners.forEach(listener => listener());
}
