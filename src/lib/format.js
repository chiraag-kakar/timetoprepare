export const formatNumber = number => number.toLocaleString('en');

/** 95 becomes "1 h 35 min". */
export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)} h${rest ? ` ${rest} min` : ''}`;
}

export const clamp = (number, min, max) => Math.min(max, Math.max(min, number));
export const sumOf = (items, valueOf) => items.reduce((sum, item) => sum + valueOf(item), 0);
export const plural = (count, one, many) => (count === 1 ? one : many);

/** "C++ and Kafka’s log" becomes "cpp-and-kafkas-log". */
export const toSlug = text =>
  text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/\+\+/g, 'pp')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** The same seed always gives the same order, so a test does not change while it is taken. */
export function shuffle(items, seed) {
  let state = seed * 9301 + 49297;
  const random = () => (state = (state * 9301 + 49297) % 233280) / 233280;
  return items
    .map(item => [random(), item])
    .sort((a, b) => a[0] - b[0])
    .map(([, item]) => item);
}
