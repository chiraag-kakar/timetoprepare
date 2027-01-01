/** How much the reader wants to do: for DSA, for everything else, and per week in hours. */
import { PLANS, WEEK_HOURS } from '../config.js';
import { clamp, sumOf } from '../lib/format.js';
import { addDays, mondayOf, today } from '../lib/dates.js';
import { stored } from '../lib/storage.js';
import { catalog } from '../catalog.js';
import { STATUS } from '../config.js';
import { coveredOn, isCovered, itemsWithStatus, statusOf } from './progress.js';

const LIMIT = { day: 20, week: 140 };
const plans = stored('plans', {});

/** { units: [0, 1], amount: 3, per: 'day' | 'week' } */
const planOf = name => ({ units: PLANS[name].units, amount: PLANS[name].amount, per: 'day', ...plans.value[name] });
const change = (name, values) => plans.update({ [name]: { ...planOf(name), ...values } });

const itemsInPlan = name => catalog.items.filter(item => item.module.plan === name && planOf(name).units.includes(item.module.unit));
const openIn = name => itemsInPlan(name).filter(item => !isCovered(item.key));

export function toggleUnit(name, unit) {
  const { units } = planOf(name);
  change(name, { units: units.includes(unit) ? units.filter(other => other !== unit) : [...units, unit].sort((a, b) => a - b) });
}

export function changeAmount(name, step) {
  const { amount, per } = planOf(name);
  change(name, { amount: clamp(amount + step, 1, LIMIT[per]) });
}

export function changePeriod(name, per) {
  const plan = planOf(name);
  if (plan.per === per) return;
  change(name, { per, amount: per === 'week' ? plan.amount * 7 : Math.max(1, Math.round(plan.amount / 7)) });
}

/** "I want to be finished in eight weeks." */
export function finishInWeeks(name, weeks) {
  const open = openIn(name).length;
  const perDay = open / (weeks * 7);
  change(name, perDay < 1 ? { per: 'week', amount: Math.max(1, Math.ceil(open / weeks)) } : { per: 'day', amount: Math.ceil(perDay) });
}

/** What the plan means today: how much is left, and when it ends. */
export function forecast(name) {
  const plan = planOf(name);
  const items = itemsInPlan(name);
  const open = openIn(name);
  const now = today();
  const doneNow = items.filter(({ key }) => (plan.per === 'day' ? coveredOn(key) === now : coveredOn(key) >= mondayOf(now))).length;
  const days = Math.ceil(open.length / (plan.per === 'day' ? plan.amount : plan.amount / 7));
  return { ...plan, items, open, doneNow, leftNow: Math.max(0, plan.amount - doneNow), finishOn: addDays(now, Math.max(0, days - 1)) };
}

export const weekHours = () => plans.value.weekHours ?? WEEK_HOURS.initial;
export const changeWeekHours = step => plans.update({ weekHours: clamp(weekHours() + step, WEEK_HOURS.min, WEEK_HOURS.max) });

/** Fills the hours of this week: first what needs revision, then the next pages of both plans in turn. */
export function weekByTime() {
  const monday = mondayOf(today());
  const minutesDone = sumOf(
    catalog.items.filter(item => coveredOn(item.key) >= monday),
    item => item.minutes,
  );
  const room = weekHours() * 60 - minutesDone;
  const chosen = [];
  let minutes = 0;
  const fits = item => item && minutes + item.minutes <= room;
  const take = item => {
    chosen.push(item);
    minutes += item.minutes;
  };

  for (const item of itemsWithStatus(STATUS.needsRevision)) if (chosen.length < 8 && fits(item)) take(item);

  const queues = Object.keys(PLANS).map(name => openIn(name).filter(item => statusOf(item.key) !== STATUS.needsRevision));
  for (let turn = 0, misses = 0; misses < queues.length && chosen.length < 40; turn++) {
    const queue = queues[turn % queues.length];
    if (fits(queue[0])) {
      take(queue.shift());
      misses = 0;
    } else misses++;
  }
  return { minutesDone, room, items: chosen, minutes };
}

export const snapshotPlans = () => plans.value;
export const replacePlans = value => (plans.value = value);
export const resetPlans = () => plans.reset();
