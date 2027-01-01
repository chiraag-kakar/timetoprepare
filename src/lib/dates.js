/**
 * A day is text such as 2026-12-29. For calculations it becomes noon of that day in UTC,
 * so that no time zone and no daylight saving time can move it to another day.
 */
import { CLOCKS } from '../config.js';

const pad = number => String(number).padStart(2, '0');
const noon = day => new Date(`${day}T12:00:00Z`);
const toDay = date => date.toISOString().slice(0, 10);

let clock = CLOCKS.india;
let dayFormat;
let timeFormat;

/** Decides when a new day begins: with the clock in India, or with the one of this device. */
export function useClock(name) {
  clock = CLOCKS[name] ?? CLOCKS.india;
  const { timeZone } = clock;
  dayFormat = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  timeFormat = new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
}
useClock('india');

const deviceTag = () =>
  new Intl.DateTimeFormat('en-US', { timeZoneName: 'short' }).formatToParts(new Date()).find(part => part.type === 'timeZoneName')?.value ??
  '';

export const clockDescription = () => clock.description;
export const timeNow = () => `${timeFormat.format(new Date()).toLowerCase()} ${clock.tag ?? deviceTag()}`;

export function today() {
  const parts = Object.fromEntries(dayFormat.formatToParts(new Date()).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function addDays(day, count) {
  const date = noon(day);
  date.setUTCDate(date.getUTCDate() + count);
  return toDay(date);
}

export const daysBetween = (from, to) => Math.round((noon(to) - noon(from)) / 864e5);
export const dayOfMonth = day => Number(day.slice(8));
/** Monday is 0. */
export const weekday = day => (noon(day).getUTCDay() + 6) % 7;
export const mondayOf = day => addDays(day, -weekday(day));
export const monthOf = day => day.slice(0, 7);

export function addMonths(month, count) {
  const date = noon(`${month}-15`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return monthOf(toDay(date));
}

export function daysOfMonth(month) {
  const [year, number] = month.split('-').map(Number);
  const length = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Array.from({ length }, (_, i) => `${month}-${pad(i + 1)}`);
}

const FORMATS = {
  full: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
  short: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  long: { day: 'numeric', month: 'long', year: 'numeric' },
  weekday: { weekday: 'short', day: 'numeric', month: 'long' },
  dayMonth: { day: 'numeric', month: 'short' },
  month: { month: 'long', year: 'numeric' },
};
export const formatDay = (day, format = 'long') => noon(day).toLocaleDateString('en-GB', { ...FORMATS[format], timeZone: 'UTC' });
export const formatMonth = month => formatDay(`${month}-01`, 'month');
