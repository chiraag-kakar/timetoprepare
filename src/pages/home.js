/** The start page: one screen with the next step and the areas. */
import { STATUS } from '../config.js';
import { html, raw } from '../lib/html.js';
import { fetchText } from '../lib/fetcher.js';
import { formatMinutes, plural } from '../lib/format.js';
import { catalog, itemsOf } from '../catalog.js';
import { isCovered, itemsWithStatus, markCount } from '../state/progress.js';
import { positionOf, recentItems, whereToContinue } from '../state/recent.js';
import { coveredSummary } from '../components/shell.js';

export const load = () => fetchText('/assets/hero.svg');

function nextCard(hasBegun) {
  const next = whereToContinue();
  if (!next) return html`<p class="next-card">You have covered everything here.</p>`;
  const { item, isResumed } = next;
  const label = isResumed ? 'Continue where you left off' : hasBegun ? 'Next for you' : 'Begin here';
  return html`<a class="next-card" href="${item.path}" data-position="${isResumed ? positionOf(item.key) : 0}"><small>${label}</small><b>${item.title}</b><span>${item.module.fullTitle} · ${formatMinutes(item.minutes)}</span></a>`;
}

const tile = (path, title, text) => html`<a class="card" href="${path}"><b>${title}</b><small>${text}</small></a>`;

function areaTile({ id, path, shortTitle }) {
  const items = itemsOf(id);
  return tile(path, shortTitle, `${items.filter(item => isCovered(item.key)).length} of ${items.length} covered`);
}

function revisionSummary() {
  const count = itemsWithStatus(STATUS.needsRevision).length;
  return count ? html`<b>${count}</b> ${plural(count, 'page needs', 'pages need')} revision.` : 'Nothing is waiting for revision.';
}

export function render(_, hero) {
  const hasBegun = recentItems().length > 0 || markCount() > 0;
  return html`<section class="home">
    <div class="home-head">
      <div><h1>Time to prepare</h1><p class="lead">${hasBegun ? 'Welcome back.' : 'For mid-level, senior and staff engineering interviews.'}</p></div>
      <div class="hero">${raw(hero)}</div>
    </div>
    ${nextCard(hasBegun)}
    <nav class="tiles" aria-label="Areas">${catalog.areas.map(areaTile)}${tile('/practice', 'Practice', 'SQL, drills, mocks')}</nav>
    <div class="home-foot">
      <p>${coveredSummary()} ${revisionSummary()}</p>
      <p class="row"><a class="link-button" href="/goal-paths">Choose a goal path</a><a class="link-button" href="/pages">Find a page</a><a class="link-button" href="/settings">Settings</a><a class="link-button" href="/quality">How it is checked</a></p>
    </div>
  </section>`;
}
