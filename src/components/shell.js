/** The parts that stay while pages change: buttons, date, clock, the week and the calendar. */
import { $, $$, keepFocus } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { addDays, dayOfMonth, formatDay, mondayOf, timeNow, today } from '../lib/dates.js';
import { coveredPerDay, coveredTotals, onProgress } from '../state/progress.js';
import { canGoBack, canGoForward, currentPath, onRouter, refresh } from '../router.js';
import { areaOf, findItem } from '../catalog.js';
import { calendar, onMonthChange, showCurrentMonth } from './calendar.js';

let shownDay = '';

export const coveredSummary = () => {
  const totals = coveredTotals();
  return html`You covered <b>${totals.today}</b> today and <b>${totals.week}</b> this week.`;
};

function weekStrip() {
  const covered = coveredPerDay();
  const now = today();
  const day = (letter, i) => {
    const date = addDays(mondayOf(now), i);
    return html`<span class="${date === now && 'is-today '}${covered[date] && 'has-covered'}"><i>${letter}</i><b>${dayOfMonth(date)}</b></span>`;
  };
  return html`${[...'MTWTFSS'].map(day)}`;
}

function drawDates() {
  shownDay = today();
  const side = $('#side-calendar');
  keepFocus(
    side,
    () => (side.innerHTML = html`${calendar()}<p class="small">${coveredSummary()} <a href="/tracker">Open the tracker</a></p>`),
  );
  $('#week').innerHTML = weekStrip();
  for (const element of $$('[data-date]')) element.textContent = formatDay(shownDay, element.dataset.date);
}

function drawTime() {
  for (const element of $$('[data-time]')) element.textContent = timeNow();
}

function tick() {
  drawTime();
  if (today() !== shownDay) redrawDates();
}

/** After midnight, or when the reader chose another clock. */
export function redrawDates() {
  showCurrentMonth();
  drawDates();
  drawTime();
  if (currentPath() === '/tracker') refresh();
}

function tickEverySecond() {
  tick();
  setTimeout(tickEverySecond, 1005 - (Date.now() % 1000));
}

/** Sticky parts need to know how high the top is. */
const measureTop = () =>
  document.documentElement.style.setProperty('--top-height', `${Math.round($('#top').offsetHeight + $('#date-bar').offsetHeight)}px`);

function updateTop(path) {
  const item = findItem(path);
  const area = item && areaOf(item).path;
  for (const link of $$('#top nav a')) link.toggleAttribute('data-current', [path, area].includes(link.pathname));
  $('[data-action="go-back"]').disabled = !canGoBack();
  $('[data-action="go-forward"]').disabled = !canGoForward();
  measureTop();
}

export function startShell() {
  drawDates();
  tickEverySecond();
  addEventListener('resize', measureTop);
  onRouter('open', updateTop);
  onProgress(drawDates);
  onMonthChange(() => {
    drawDates();
    if (currentPath() === '/tracker') refresh();
  });
}
