/**
 * Opens pages and keeps the history.
 * A page module exports `render(params, data)` and, if it needs something first, `load(params)`.
 * With `mounted(view)` it can touch the page after it was drawn.
 */
import { SITE_NAME } from './config.js';
import { $, $$, focusHeading, focusOn, keepFocus } from './lib/dom.js';
import { html } from './lib/html.js';
import { readStorage, writeStorage } from './lib/storage.js';
import { onClick } from './lib/actions.js';
import { findRoute } from './routes.js';

const SKELETON_DELAY = 150;
const POSITIONS = 'ttp:positions';
const view = $('#view');
const listeners = { leave: [], open: [], draw: [] };

/** { path, page, params, data } of what is on screen */
let current = null;
let opening = 0;

/** Scroll positions of this tab, by place in the history. */
const visit = { index: history.state?.index ?? 0, positions: readStorage(POSITIONS, sessionStorage) ?? [0] };

/** `leave(path, position)`, `open(path)` and `draw(path)`, after each drawing. */
export const onRouter = (event, listener) => listeners[event].push(listener);
const emit = (event, ...values) => listeners[event].forEach(listener => listener(...values));

export const currentPath = () => current?.path ?? location.pathname;
export const canGoBack = () => visit.index > 0;
export const canGoForward = () => visit.index < visit.positions.length - 1;

const skeleton = html`<section class="stack" aria-busy="true">
  <div class="skeleton is-title"></div>
  <div class="skeleton"></div>
</section>`;

const failure = html`<section class="stack">
  <h1>This page did not load</h1>
  <p>Check your connection. <button class="link-button" data-action="retry">Try again</button></p>
</section>`;

function draw() {
  view.innerHTML = current.page.render(current.params, current.data);
  current.page.mounted?.(view);
  emit('draw', current.path);
}

/** Folds that were open are open again after `redraw`. */
function keepFolds(redraw) {
  const open = $$('details', view).map(fold => fold.open);
  redraw();
  const folds = $$('details', view);
  if (folds.length === open.length) folds.forEach((fold, i) => (fold.open = open[i]));
}

/** Draws the same page again after something changed. Focus, open folds and the place on screen stay. */
export function refresh(origin = document.activeElement) {
  if (!current) return;
  const top = origin?.isConnected && view.contains(origin) ? origin.getBoundingClientRect().top : null;
  const before = scrollY;
  focusOn(origin);
  keepFocus(view, () => keepFolds(draw));
  const now = document.activeElement;
  if (top !== null && view.contains(now)) scrollBy(0, now.getBoundingClientRect().top - top);
  else scrollTo(0, before);
}

async function open(path, position = 0) {
  const request = ++opening;
  const isFirst = !current;
  const waiting = setTimeout(() => request === opening && (view.innerHTML = skeleton), isFirst ? 0 : SKELETON_DELAY);
  const { route, params } = findRoute(path);
  try {
    const page = await route.page();
    const data = await page.load?.(params);
    if (request !== opening) return;
    current = { path, page, params, data };
    draw();
  } catch (error) {
    if (request !== opening) return;
    console.error(error);
    view.innerHTML = failure;
  } finally {
    clearTimeout(waiting);
  }
  const heading = $('h1', view);
  document.title = path === '/' ? SITE_NAME : `${heading?.textContent ?? 'Page'} · ${SITE_NAME}`;
  scrollTo(0, position);
  if (!isFirst) focusHeading(heading);
  emit('open', path);
}

const keepPosition = () => {
  visit.positions[visit.index] = scrollY;
  emit('leave', currentPath(), scrollY);
};

export function navigate(path, position = 0) {
  if (path === location.pathname) return scrollTo(0, 0);
  keepPosition();
  visit.index++;
  visit.positions = [...visit.positions.slice(0, visit.index), position];
  history.pushState({ index: visit.index }, '', path);
  return open(path, position);
}

export function startRouter(path, position) {
  history.scrollRestoration = 'manual';
  history.replaceState({ index: visit.index }, '', path);
  addEventListener('popstate', event => {
    keepPosition();
    visit.index = event.state?.index ?? 0;
    open(location.pathname, visit.positions[visit.index] ?? 0);
  });
  addEventListener('pagehide', () => {
    keepPosition();
    writeStorage(POSITIONS, visit.positions, sessionStorage);
  });
  return open(path, position ?? visit.positions[visit.index] ?? 0);
}

/** Our own links change the page here. New tabs, downloads and other sites stay with the browser. */
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  const isOurs = link?.origin === location.origin && !link.target && !link.hasAttribute('download') && !link.hash;
  if (!isOurs || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  navigate(link.pathname, Number(link.dataset.position ?? 0));
});

onClick({
  'go-back': () => history.back(),
  'go-forward': () => history.forward(),
  retry: () => open(location.pathname),
});

/** Puts the reader at a heading or a part of the page. */
export function jumpTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: 'instant' });
  focusHeading(target.matches('h1, h2, h3') ? target : $$('h1, h2, h3', target)[0]);
}
