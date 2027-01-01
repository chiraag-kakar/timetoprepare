/**
 * The reader's marks as they appear on pages: a box to tick, a flag, the panel and "3 of 12 covered".
 * Each one names its kind and its key in the markup, and is drawn again when a mark changes.
 */
import { STATUS, STATUS_NAMES } from '../config.js';
import { $$, keepFocus } from '../lib/dom.js';
import { html, attr } from '../lib/html.js';
import { onChange, onClick } from '../lib/actions.js';
import { today } from '../lib/dates.js';
import { coveredOn, isCovered, onProgress, setStatus, statusOf } from '../state/progress.js';

const FLAG_CLASS = { [STATUS.inProgress]: 'is-in-progress', [STATUS.needsRevision]: 'is-needs-revision' };
const countedKeys = new Map();

function panelContent(key) {
  const status = statusOf(key);
  const button = (name, value) =>
    html`<button data-action="set-status" data-value="${value}" aria-pressed="${String(status === value)}">${name}</button>`;
  return html`<p><b>Your progress on this page</b></p>
    <div class="choices" role="group" aria-label="Your progress">${STATUS_NAMES.map(button)}</div>
    ${
      status === STATUS.covered
        ? html`<p class="muted small">Covered on <label><span class="visually-hidden">Day covered</span><input type="date" data-change="covered-day" value="${coveredOn(key)}" max="${today()}"></label></p>`
        : html`<p class="muted small">Only your click changes this. Opening or reading a page never marks it.</p>`
    }`;
}

function countContent(id) {
  const { keys, hasBar } = countedKeys.get(id);
  const covered = keys.filter(isCovered).length;
  const width = keys.length ? (covered / keys.length) * 100 : 0;
  return html`${hasBar && html`<i class="progress-bar"><u style="width:${width}%"></u></i>`}<span class="count">${covered} of ${keys.length} covered</span>`;
}

const CONTENT = {
  box: (key, name) => html`<input type="checkbox" data-change="covered"${attr('checked', isCovered(key))} aria-label="Covered: ${name}">`,
  flag: key => FLAG_CLASS[statusOf(key)] && html`<span class="${FLAG_CLASS[statusOf(key)]}">${STATUS_NAMES[statusOf(key)]}</span>`,
  panel: panelContent,
  count: countContent,
};

const mark = (kind, className, key, name = '') =>
  html`<span class="${className}" data-mark="${kind}" data-key="${key}" data-name="${name}">${CONTENT[kind](key, name)}</span>`;

export const markBox = item => mark('box', 'mark-box', item.key, item.title);
export const markFlag = item => mark('flag', 'mark-flag', item.key);
export const markPanel = item => html`<div class="mark-panel" data-mark="panel" data-key="${item.key}">${panelContent(item.key)}</div>`;

/** "3 of 12 covered", with a bar if wanted. The id names this counter on the page. */
export function coveredCount(id, items, { hasBar = false } = {}) {
  countedKeys.set(id, { keys: items.map(item => item.key), hasBar });
  return mark('count', 'covered-count', id);
}

onProgress(() => {
  for (const element of $$('[data-mark]')) {
    const { mark: kind, key, name } = element.dataset;
    keepFocus(element, () => (element.innerHTML = html`${CONTENT[kind](key, name)}`));
  }
});

const keyOf = element => element.closest('[data-mark]').dataset.key;

onClick({ 'set-status': button => setStatus(keyOf(button), Number(button.dataset.value)) });
onChange({
  covered: box => setStatus(keyOf(box), box.checked ? STATUS.covered : STATUS.notStarted),
  'covered-day': input => input.value && input.value <= today() && setStatus(keyOf(input), STATUS.covered, input.value),
});
