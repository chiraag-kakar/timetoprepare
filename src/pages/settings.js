/** Settings, and starting again. */
import { CLOCKS, LANGUAGES } from '../config.js';
import { html, attr } from '../lib/html.js';
import { plural } from '../lib/format.js';
import { onClick } from '../lib/actions.js';
import { currentClock, currentLanguage, resetSettings, restoreSettings, setClock, snapshotSettings } from '../state/settings.js';
import { markCount, replaceProgress, snapshotProgress } from '../state/progress.js';
import { draftCount, replaceDrafts, snapshotDrafts } from '../state/drafts.js';
import { replacePlans, resetPlans, snapshotPlans } from '../state/plans.js';
import { replaceRecent, snapshotRecent } from '../state/recent.js';
import { redrawDates } from '../components/shell.js';
import { refresh } from '../router.js';
import { savedNote } from './tracker.js';

/** Each part can be reset, and gives back a function that undoes it. */
const PARTS = {
  progress() {
    const [progress, recent] = [snapshotProgress(), snapshotRecent()];
    replaceRecent([]);
    replaceProgress({});
    return () => {
      replaceRecent(recent);
      replaceProgress({ ...progress, ...snapshotProgress() });
    };
  },
  code() {
    const drafts = snapshotDrafts();
    replaceDrafts({});
    return () => replaceDrafts({ ...drafts, ...snapshotDrafts() });
  },
  settings() {
    const [settings, plans] = [snapshotSettings(), snapshotPlans()];
    resetSettings();
    resetPlans();
    redrawDates();
    return () => {
      restoreSettings(settings);
      replacePlans(plans);
      redrawDates();
    };
  },
};

const RESETS = [
  {
    id: 'progress',
    title: 'Reset progress',
    button: 'Reset',
    done: 'Your progress is reset.',
    count: markCount,
    describe: count => (count ? `${count} marks are removed.` : 'Nothing is marked yet.'),
  },
  {
    id: 'code',
    title: 'Clear my code',
    button: 'Clear',
    done: 'Your code is cleared.',
    count: draftCount,
    describe: count =>
      count
        ? `Your own code for ${count} ${plural(count, 'problem', 'problems')} is removed from this browser.`
        : 'You have not written any code here yet.',
  },
  {
    id: 'settings',
    title: 'Reset settings',
    button: 'Reset',
    done: 'Your settings are reset.',
    describe: () => 'Language, time zone, plans and filters go back to how they were.',
  },
  {
    id: 'all',
    title: 'Reset everything',
    button: 'Reset',
    done: 'Everything is reset.',
    describe: () => 'Progress, code and settings. As on the first day.',
  },
];

let asking = '';
/** { text, undo } of the last reset */
let lastReset = null;

const choices = (label, buttons) => html`<div class="choices" role="group" aria-label="${label}">${buttons}</div>`;
const choice = (action, value, label, isPressed) =>
  html`<button data-action="${action}" data-value="${value}" aria-pressed="${String(isPressed)}">${label}</button>`;

function resetRow({ id, title, button, describe, count = () => 1 }) {
  const controls =
    asking === id
      ? html`<div class="row"><button class="button" data-action="reset" data-value="${id}">Yes, reset</button><button class="link-button" data-action="ask-reset" data-value="">Keep</button></div>`
      : html`<button class="link-button" data-action="ask-reset" data-value="${id}"${attr('disabled', !count())}>${button}</button>`;
  return html`<div class="setting-row"><div><b>${title}</b><p class="muted">${describe(count())}</p></div>${controls}</div>`;
}

export const render = () => html`<section class="stack"><h1>Settings</h1>
    <div class="field"><h3>Language for code</h3>${choices(
      'Language',
      Object.entries(LANGUAGES).map(([id, { name }]) => choice('set-language', id, name, currentLanguage() === id)),
    )}</div>
    <div class="field"><h3>Dates and times</h3>${choices(
      'Dates and times',
      Object.entries(CLOCKS).map(([id, { label }]) => choice('set-clock', id, label, currentClock() === id)),
    )}<p class="muted small">This also decides when a new day begins in the tracker.</p></div>
  </section>
  <section class="stack"><h2>Where your progress is</h2><p>${savedNote()}</p></section>
  <section class="stack"><h2>What the marks mean</h2><p>There are three: <b>In progress</b>, <b>Needs revision</b> and <b>Covered</b>. Only Covered counts in the tracker.</p></section>
  <section class="stack"><h2>Start again</h2>
    ${lastReset && html`<div class="callout" role="status"><p>${lastReset.text}</p><button class="link-button" data-action="undo-reset">Undo</button></div>`}
    ${RESETS.map(resetRow)}
  </section>`;

onClick({
  'set-clock': button => {
    setClock(button.dataset.value);
    redrawDates();
    refresh(button);
  },
  'ask-reset': button => {
    asking = button.dataset.value;
    refresh();
  },
  reset: button => {
    const id = button.dataset.value;
    const undos = (id === 'all' ? Object.keys(PARTS) : [id]).map(part => PARTS[part]());
    lastReset = { text: RESETS.find(entry => entry.id === id).done, undo: () => undos.forEach(undo => undo()) };
    asking = '';
    refresh();
  },
  'undo-reset': () => {
    lastReset.undo();
    lastReset = null;
    refresh();
  },
});
