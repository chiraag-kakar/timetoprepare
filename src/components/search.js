/** The search box: pages, topics, lists, companies, lessons and problems. */
import { PROBLEM_LISTS } from '../config.js';
import { $, $$, focusOn } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { fetchJson } from '../lib/fetcher.js';
import { onClick, onInput } from '../lib/actions.js';
import { ROUTES } from '../routes.js';
import { onRouter } from '../router.js';
import { areaOf, catalog } from '../catalog.js';
import { nextUncovered } from '../state/recent.js';

const RESULTS_PER_GROUP = 5;
/** Matches in a title come before matches in the sentence below it, and those before keywords. */
const WEIGHT = { title: 0, summary: 3, keywords: 6 };
const GROUPS = { page: 'Pages, topics and lists', next: 'Next for you', lesson: 'Lessons', problem: 'Core problems: fully explained' };

const dialog = $('#search');
const input = $('input', dialog);
const list = $('ul', dialog);
let opener = null;
let entries = [];

const page = (title, path, label = 'Page') => ({ title, path, label, group: 'page' });

/** Topics and companies are only needed here, so they are loaded at the first search. */
async function buildEntries() {
  const [concepts, companies] = await Promise.all([
    fetchJson('/content/toolkit/concepts.json'),
    fetchJson('/content/catalog/companies.json'),
  ]);
  return [
    ...ROUTES.filter(route => route.title).map(route => page(route.title, route.path)),
    page('Which pattern is it?', '/toolkit'),
    ...catalog.lessons.map(({ title, path, summary, keywords, ...item }) => ({
      title,
      path,
      summary,
      keywords,
      label: areaOf(item).title,
      group: 'lesson',
    })),
    ...concepts.map(concept => page(concept.name, `/topics/${concept.id}`, 'Topic')),
    ...catalog.problems.map(({ title, path }) => ({ title, path, label: 'Problem', group: 'problem' })),
    ...Object.entries(PROBLEM_LISTS).map(([id, name]) => page(name, `/lists/${id}`, 'List')),
    ...companies.names.map((name, id) => page(name, `/lists/${id}`, 'Company')),
  ];
}

/** 0 at the beginning of the text, 1 at the beginning of a word, 2 inside a word. */
function rankOf(text, query) {
  const at = text?.toLowerCase().indexOf(query) ?? -1;
  if (at < 0) return Infinity;
  if (at === 0) return 0;
  return /[ .]/.test(text[at - 1]) ? 1 : 2;
}

function find(query) {
  if (!query) {
    const next = nextUncovered();
    const start = entries.slice(1, 6);
    return next ? [{ ...next, label: 'Next', group: 'next' }, ...start] : start;
  }
  const fields = query.length > 3 ? Object.keys(WEIGHT) : ['title'];
  const ranked = entries
    .map(entry => ({ entry, rank: Math.min(...fields.map(field => rankOf(entry[field], query) + WEIGHT[field])) }))
    .filter(({ rank }) => rank < Infinity)
    .sort((a, b) => a.rank - b.rank || a.entry.title.length - b.entry.title.length);
  return ranked.map(({ entry }) => entry);
}

function draw() {
  const groups = new Map();
  const seen = new Set();
  for (const entry of find(input.value.trim().toLowerCase())) {
    const group = groups.get(entry.group) ?? [];
    if (seen.has(entry.path) || group.length >= RESULTS_PER_GROUP) continue;
    seen.add(entry.path);
    groups.set(entry.group, [...group, entry]);
  }
  const option = entry =>
    html`<a role="option" aria-selected="false" href="${entry.path}"><b>${entry.title}</b><span class="small muted">${entry.label}</span></a>`;
  const block = ([id, results]) =>
    html`<li role="group" aria-labelledby="results-${id}"><p class="result-kind" id="results-${id}">${GROUPS[id]}</p>${results.map(option)}</li>`;
  list.innerHTML = groups.size ? html`${[...groups].map(block)}` : html`<li class="muted no-results">Nothing found.</li>`;
  $$('[role="option"]', list).forEach((element, i) => (element.id = `result-${i}`));
  select(0);
}

function select(index) {
  const options = $$('[role="option"]', list);
  options.forEach((option, i) => option.setAttribute('aria-selected', String(i === index)));
  options[index]?.scrollIntoView({ block: 'nearest' });
  input.setAttribute('aria-activedescendant', options[index]?.id ?? '');
}

function moveSelection(step) {
  const options = $$('[role="option"]', list);
  const index = options.findIndex(option => option.ariaSelected === 'true');
  if (options.length) select((index + step + options.length) % options.length);
}

async function openSearch() {
  if (dialog.open || !catalog.items.length) return;
  opener = document.activeElement;
  input.value = '';
  dialog.showModal();
  input.focus();
  entries = entries.length ? entries : await buildEntries();
  draw();
}

/** A chosen result moves the focus to the new page. Otherwise it goes back to where it was. */
function closeForNewPage() {
  opener = null;
  dialog.close();
}

const KEYS = {
  ArrowDown: () => moveSelection(1),
  ArrowUp: () => moveSelection(-1),
  Enter: () => $('[aria-selected="true"]', list)?.click(),
};

export function startSearch() {
  dialog.addEventListener('close', () => focusOn(opener));
  dialog.addEventListener('click', event => event.target === dialog && dialog.close());
  onRouter('leave', () => dialog.open && closeForNewPage());
  document.addEventListener('keydown', event => {
    const isTyping = event.target.matches('input, select, textarea');
    const isShortcut = (event.key === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !isTyping);
    const run = isShortcut ? openSearch : dialog.open && KEYS[event.key];
    if (!run) return;
    event.preventDefault();
    run();
  });
}

onClick({ 'open-search': openSearch });
onInput({ search: draw });
