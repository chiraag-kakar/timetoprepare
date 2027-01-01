/** What is covered, on which day, and a plan for the rest. Nothing here is automatic. */
import { PLANS, STATUS, WEEK_HOURS } from '../config.js';
import { html, attr, join } from '../lib/html.js';
import { formatMinutes } from '../lib/format.js';
import { clockDescription, formatDay, formatMonth, monthOf } from '../lib/dates.js';
import { onClick } from '../lib/actions.js';
import { catalog, itemsOf, modulesOf } from '../catalog.js';
import { confirmReview, coveredOn, coveredTotals, dueForReview, failReview, itemsWithStatus, onProgress } from '../state/progress.js';
import { recentItems } from '../state/recent.js';
import { changeAmount, changePeriod, changeWeekHours, finishInWeeks, forecast, toggleUnit, weekByTime, weekHours } from '../state/plans.js';
import { currentPath, jumpTo, navigate, refresh } from '../router.js';
import { calendar, calendarMonth } from '../components/calendar.js';
import { itemRow, itemRows } from '../components/item-list.js';
import { coveredCount } from '../components/marks.js';

const REVIEWS_SHOWN = 8;
const FINISH_WEEKS = [2, 3, 4, 8, 12, 26];
const SAVED = html`Your progress is saved <b>only in this browser, on this device</b>. It does not appear on your other devices, and it is gone if you delete the data of this website.`;
export const savedNote = () => SAVED;

const listSection = (title, items, emptyText) =>
  html`<section class="stack"><h2>${title}</h2>${items.length ? itemRows(items) : html`<p class="muted">${emptyText}</p>`}</section>`;

const stepper = ({ action, name = '', value, canLower = true, canRaise = true, labels }) => html`<span class="stepper">
  <button class="button is-square" data-action="${action}" data-value="${name}-1" aria-label="${labels[0]}"${attr('disabled', !canLower)}>−</button><output aria-live="polite">${value}</output><button class="button is-square" data-action="${action}" data-value="${name}1" aria-label="${labels[1]}"${attr('disabled', !canRaise)}>+</button>
</span>`;

function reviewSection() {
  const due = dueForReview();
  const entry = item =>
    html`${itemRow(item)}<p class="row"><button class="link-button" data-action="confirm-review" data-value="${item.key}">I still know it</button><button class="link-button" data-action="fail-review" data-value="${item.key}">Needs revision</button></p>`;
  return html`<section class="stack"><h2>Do you still know it?</h2>
    <p class="muted small">Covered pages come back here after 3, 10, 30 and 90 days, because recalling something later is what makes it stay. Say the answer to the page's question aloud, then choose. This is only a suggestion and does not change what you have covered.</p>
    ${due.length ? html`<div>${due.slice(0, REVIEWS_SHOWN).map(entry)}</div>` : html`<p class="muted">Nothing is due. The first pages come back three days after you covered them.</p>`}
    ${due.length > REVIEWS_SHOWN && html`<p class="muted small">And ${due.length - REVIEWS_SHOWN} more.</p>`}
  </section>`;
}

function weekSection() {
  const hours = weekHours();
  const week = weekByTime();
  const full =
    week.room < 5
      ? 'Your time for this week is used up. Well done.'
      : 'Nothing in your plans fits into the time that is left. Choose more hours, or add a part to a plan below.';
  return html`<section class="stack"><h2>This week, by time</h2>
    <div class="row">${stepper({ action: 'change-hours', value: `${hours} h`, canLower: hours > WEEK_HOURS.min, canRaise: hours < WEEK_HOURS.max, labels: ['One hour less', 'One hour more'] })}
      <p>a week. ${week.minutesDone ? html`You have covered pages for about <b>${formatMinutes(week.minutesDone)}</b> since Monday.` : 'Nothing is covered yet since Monday.'}</p></div>
    <p class="muted small">First what needs revision, then the next pages from your two plans below, in turn. The times are estimates: slow reading, plus time to write the code or to try a design question yourself.</p>
    ${week.items.length ? html`<p>These fit in: about <b>${formatMinutes(week.minutes)}</b>.</p>${itemRows(week.items)}` : html`<p>${full}</p>`}
  </section>`;
}

function totalsSection() {
  const totals = coveredTotals();
  const figures = [
    [totals.today, 'covered today'],
    [totals.week, 'covered this week'],
    [itemsWithStatus(STATUS.inProgress).length, 'in progress'],
    [itemsWithStatus(STATUS.needsRevision).length, 'to revise'],
  ];
  return html`<section class="stack"><h2>So far</h2>
    <div class="figures">${figures.map(([number, label]) => html`<div><b>${number}</b><span>${label}</span></div>`)}</div>
    <div class="totals">${catalog.areas.map(({ id, title }) => html`<p><b>${title}</b></p>${coveredCount(`area-${id}`, itemsOf(id), { hasBar: true })}`)}</div>
  </section>`;
}

function calendarSection() {
  const month = calendarMonth();
  const covered = itemsWithStatus(STATUS.covered).filter(item => monthOf(coveredOn(item.key)) === month);
  const days = [...new Set(covered.map(item => coveredOn(item.key)))].sort().reverse();
  const dayLine = day =>
    html`<li><b>${formatDay(day, 'weekday')}</b>: ${join(
      covered.filter(item => coveredOn(item.key) === day).map(item => html`<a href="${item.path}">${item.title}</a>`),
      ', ',
    )}</li>`;
  return html`<section class="stack"><h2>Calendar</h2><p class="muted">The small number is how many you covered on that day, in ${clockDescription()}.</p>${calendar()}
    <h3>Covered in ${formatMonth(month)}</h3>${days.length ? html`<ul class="prose">${days.map(dayLine)}</ul>` : html`<p class="muted">Nothing is marked in this month.</p>`}</section>`;
}

/* ---- plans */

const unitsOf = name => (name === 'dsa' ? catalog.modules.filter(module => module.plan === 'dsa') : catalog.tracks).map(unit => unit.title);

function planSummary({ items, open, amount, per, finishOn }) {
  if (!items.length) return 'Choose at least one part below.';
  if (!open.length) return 'You have covered everything in this plan. Add another part, or revise.';
  return html`At <b>${amount} ${per === 'day' ? 'a day' : 'a week'}</b> you finish on <b>${formatDay(finishOn)}</b>. ${items.length - open.length} of ${items.length} covered, ${open.length} left.`;
}

function planNow({ open, per, doneNow, leftNow }) {
  const [period, now] = per === 'day' ? ['For today', 'today'] : ['For this week', 'this week'];
  if (!open.length) return '';
  const done = html`<p>Done: you covered ${doneNow} ${now}. Next is <a href="${open[0].path}">${open[0].title}</a>.</p>`;
  return html`<div><h3>${period}</h3>${leftNow ? itemRows(open.slice(0, leftNow)) : done}</div>`;
}

function planSection(name) {
  const plan = forecast(name);
  const choice = (action, value, label, isPressed) =>
    html`<button data-action="${action}" data-value="${name},${value}"${isPressed !== undefined && html` aria-pressed="${String(isPressed)}"`}>${label}</button>`;
  return html`<section class="stack plan"><h2>Plan: ${PLANS[name].title}</h2><p>${planSummary(plan)}</p>
    <div class="field"><h3>How much</h3><div class="row">${stepper({ action: 'plan-amount', name: `${name},`, value: plan.amount, canLower: plan.amount > 1, labels: ['Fewer', 'More'] })}<div class="choices">${choice('plan-period', 'day', 'a day', plan.per === 'day')}${choice('plan-period', 'week', 'a week', plan.per === 'week')}</div></div></div>
    <div class="field"><h3>Or finish in</h3><div class="choices">${FINISH_WEEKS.map(weeks => choice('plan-finish', weeks, weeks === 26 ? '6 months' : `${weeks} weeks`))}</div></div>
    <div class="field"><h3>What to include</h3><div class="choices">${unitsOf(name).map((title, unit) => choice('plan-unit', unit, title, plan.units.includes(unit)))}</div></div>
    ${planNow(plan)}
  </section>`;
}

const moduleBar = module =>
  html`<div><button data-action="show-module" data-value="${module.id}">${module.title}</button>${coveredCount(`bar-${module.id}`, module.items, { hasBar: true })}</div>`;
const partsSection = () =>
  html`<section class="stack"><h2>Progress by part</h2>${catalog.areas.map(({ id, title }) => html`<h3>${title}</h3><div class="bars">${modulesOf(id).map(moduleBar)}</div>`)}</section>`;

export const render =
  () => html`<section class="stack"><h1>Tracker</h1><p class="lead">Nothing here is automatic. Something counts as covered only when you tick it, in a list or on its page.</p><p class="muted small">${savedNote()}</p></section>
  ${listSection('Needs revision', itemsWithStatus(STATUS.needsRevision), 'Nothing is waiting for revision. If you are unsure about a page, mark it “Needs revision”, and it will appear here.')}
  ${reviewSection()}
  ${listSection('Opened last', recentItems().slice(0, 5), 'Pages that you open appear here.')}
  ${itemsWithStatus(STATUS.inProgress).length > 0 && listSection('In progress', itemsWithStatus(STATUS.inProgress))}
  ${weekSection()}${totalsSection()}${calendarSection()}
  ${Object.keys(PLANS).map(planSection)}
  ${partsSection()}`;

onProgress(() => currentPath() === '/tracker' && refresh());

/** Actions on a plan carry "name,value" and draw the page again. */
const planAction = change => button => {
  const [name, value] = button.dataset.value.split(',');
  change(name, value);
  refresh(button);
};

onClick({
  'confirm-review': button => confirmReview(button.dataset.value),
  'fail-review': button => failReview(button.dataset.value),
  'change-hours': button => {
    changeWeekHours(Number(button.dataset.value));
    refresh(button);
  },
  'plan-amount': planAction((name, step) => changeAmount(name, Number(step))),
  'plan-period': planAction(changePeriod),
  'plan-finish': planAction((name, weeks) => finishInWeeks(name, Number(weeks))),
  'plan-unit': planAction((name, unit) => toggleUnit(name, Number(unit))),
  'show-module': async button => {
    const { value } = button.dataset;
    await navigate(catalog.areas.find(area => area.id === catalog.modules.find(module => module.id === value).area).path);
    jumpTo(`module-${value}`);
  },
});
