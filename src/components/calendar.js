/** A month with the number of pages covered on each day. It appears beside every page and in the tracker. */
import { html, attr } from '../lib/html.js';
import { addMonths, dayOfMonth, daysOfMonth, formatMonth, monthOf, today, weekday } from '../lib/dates.js';
import { onClick } from '../lib/actions.js';
import { coveredPerDay } from '../state/progress.js';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const listeners = [];
let shownMonth = null;

export const calendarMonth = () => shownMonth ?? monthOf(today());
export const onMonthChange = listener => listeners.push(listener);
export const showCurrentMonth = () => (shownMonth = null);

function weeksOf(month) {
  const days = daysOfMonth(month);
  const cells = [...Array(weekday(days[0])).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
}

export function calendar() {
  const month = calendarMonth();
  const covered = coveredPerDay();
  const now = today();
  const cell = day =>
    day
      ? html`<td class="${day === now && 'is-today '}${covered[day] && 'has-covered'}"${attr('aria-current="date"', day === now)}><span>${dayOfMonth(day)}</span>${covered[day] && html`<small>${covered[day]}<span class="visually-hidden"> covered</span></small>`}</td>`
      : html`<td></td>`;
  return html`<div class="calendar">
    <div class="calendar-head"><button data-action="change-month" data-value="-1" aria-label="Month before">‹</button><b aria-live="polite">${formatMonth(month)}</b><button data-action="change-month" data-value="1" aria-label="Month after">›</button></div>
    <table><thead><tr>${WEEKDAYS.map(name => html`<th scope="col">${name}</th>`)}</tr></thead><tbody>${weeksOf(month).map(week => html`<tr>${week.map(cell)}</tr>`)}</tbody></table>
  </div>`;
}

onClick({
  'change-month': button => {
    shownMonth = addMonths(calendarMonth(), Number(button.dataset.value));
    listeners.forEach(listener => listener());
  },
});
