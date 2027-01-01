/** Everything at a glance, with filters. They stay when you come back from a page. */
import { DIFFICULTY, IMPORTANCE, LEVELS, STATUS_NAMES } from '../config.js';
import { $, keepFocus } from '../lib/dom.js';
import { html, attr } from '../lib/html.js';
import { formatMinutes, sumOf } from '../lib/format.js';
import { onChange, onClick, onInput } from '../lib/actions.js';
import { catalog } from '../catalog.js';
import { isCovered, statusOf } from '../state/progress.js';
import { filters, NO_FILTERS } from '../state/settings.js';
import { navigate, refresh } from '../router.js';
import { moduleSection } from '../components/item-list.js';

const levelOf = item => {
  if (item.type === 'problem') return item.difficulty;
  return item.kind === 'case-study' ? 'case-study' : item.level;
};

/** One test for each filter. An empty filter lets everything through. */
const TESTS = {
  area: (item, value) => item.module.area === value,
  module: (item, value) => item.module.id === value,
  importance: (item, value) => item.importance === Number(value),
  level: (item, value) => levelOf(item) === value,
  progress: (item, value) => (value === 'open' ? !isCovered(item.key) : statusOf(item.key) === Number(value)),
  text: (item, value) =>
    [item.title, item.summary, item.question, item.keywords, ...(item.type === 'problem' ? item.tags : [])]
      .join(' ')
      .toLowerCase()
      .includes(value.trim().toLowerCase()),
};
const fits = item => Object.entries(filters.value).every(([name, value]) => !value || TESTS[name](item, value));
const hasFilters = () => Object.values(filters.value).some(Boolean);

function results() {
  const modules = catalog.modules.map(module => ({ module, items: module.items.filter(fits) })).filter(({ items }) => items.length);
  const items = modules.flatMap(entry => entry.items);
  const summary = hasFilters()
    ? `${items.length === 1 ? '1 page fits' : `${items.length} pages fit`}, about ${formatMinutes(sumOf(items, item => item.minutes))}`
    : `${items.length} pages`;
  return html`<p class="row" role="status"><span class="muted">${summary}</span>${hasFilters() && html`<button class="link-button" data-action="clear-filters">Clear the filters</button>`}</p>
    ${modules.length ? modules.map(({ module, items: found }) => moduleSection(module, { items: found, title: module.listTitle, summary: '' })) : html`<p>Nothing fits. Remove a filter or try a shorter word.</p>`}`;
}

function selects() {
  const { area } = filters.value;
  const modules = catalog.modules.filter(module => module.items.length && (!area || module.area === area));
  const option =
    name =>
    ([value, label]) =>
      html`<option value="${value}"${attr('selected', filters.value[name] === value)}>${label}</option>`;
  const select = (name, label, options) =>
    html`<label><span>${label}</span><select data-change="filter" id="filter-${name}" name="${name}">${[['', 'All'], ...options].map(option(name))}</select></label>`;
  return html`${[
    select(
      'area',
      'Area',
      catalog.areas.map(({ id, title }) => [id, title]),
    ),
    select(
      'module',
      'Topic',
      modules.map(module => [module.id, module.listTitle]),
    ),
    select('importance', 'Importance', Object.entries(IMPORTANCE)),
    select('level', 'Level', [...Object.entries(DIFFICULTY), ...Object.entries(LEVELS), ['case-study', 'Case study']]),
    select('progress', 'Progress', [...STATUS_NAMES.map((name, status) => [String(status), name]), ['open', 'Not covered yet']]),
  ]}`;
}

export const render = () => html`<section class="stack">
    <h1>Everything at a glance</h1>
    <p class="lead">Every page here is a <b>full lesson</b>: explained from the start, with examples and questions.</p>
    <input type="search" id="filter-text" data-input="filter-text" value="${filters.value.text}" placeholder="Search: graph, Kafka, RAG, Netflix…" aria-label="Search in all pages" autocomplete="off" spellcheck="false">
    <div class="filters" id="filters">${selects()}</div>
  </section>
  <div id="filter-results">${results()}</div>`;

const drawResults = () => ($('#filter-results').innerHTML = results());

onInput({
  'filter-text': input => {
    filters.update({ text: input.value });
    drawResults();
  },
});
onChange({
  filter: select => {
    filters.update({ [select.name]: select.value, ...(select.name === 'area' && { module: '' }) });
    const box = $('#filters');
    keepFocus(box, () => (box.innerHTML = selects()));
    drawResults();
  },
});
onClick({
  'clear-filters': () => {
    filters.reset();
    refresh();
    $('#filter-text').focus({ preventScroll: true });
  },
});

export function openWithArea(area) {
  filters.value = { ...NO_FILTERS, area };
  navigate('/pages');
}
