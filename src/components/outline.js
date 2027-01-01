/** "On this page": the headings, beside the calendar on wide screens and in a fold on small ones. */
import { $, $$ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { onClick } from '../lib/actions.js';
import { jumpTo, onRouter } from '../router.js';

let observer = null;

function headingsOf(view) {
  const headings = $$('h2, .track .module-head h3', view).filter(heading => !heading.closest('.answer, .page-outline'));
  return headings.length ? headings : $$('.answer > summary', view);
}

function entriesOf(view, headings) {
  const title = $('h1', view);
  title.id ||= 'page-title';
  headings.forEach((heading, i) => (heading.id ||= `part-${i}`));
  return [
    { id: title.id, text: 'Top of the page' },
    ...headings.map(heading => ({ id: heading.id, text: heading.textContent, isSub: heading.tagName === 'H3' })),
  ];
}

function addFold(view, links) {
  const fold = document.createElement('details');
  fold.className = 'page-outline';
  fold.innerHTML = html`<summary>On this page</summary><nav aria-label="On this page">${links}</nav>`;
  const header = $('.story > header', view);
  const title = $('h1', view);
  const lead = title.nextElementSibling?.matches('.lead') ? title.nextElementSibling : title;
  if (header) header.append(fold);
  else lead.after(fold);
}

/** Marks the part that is being read. */
function followReading(headings) {
  const markCurrent = () => {
    const line = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-height')) + 40;
    const isAtEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const passed = headings.filter(heading => heading.getBoundingClientRect().top < line);
    const id = (isAtEnd ? headings : passed).at(-1)?.id ?? 'page-title';
    for (const button of $$('#outline button')) {
      const isCurrent = button.dataset.value === id;
      if (isCurrent === button.hasAttribute('aria-current')) continue;
      button.toggleAttribute('aria-current', isCurrent);
      const box = button.parentElement;
      if (isCurrent) box.scrollTop = button.offsetTop - box.offsetTop - box.clientHeight / 2;
    }
  };
  observer = new IntersectionObserver(markCurrent, { rootMargin: '-90px 0px -50% 0px', threshold: [0, 1] });
  headings.forEach(heading => observer.observe(heading));
  markCurrent();
}

function drawOutline(path) {
  observer?.disconnect();
  const view = $('#view');
  const side = $('#outline');
  side.innerHTML = '';
  if (path === '/' || !$('h1', view)) return;
  const headings = headingsOf(view);
  const links = entriesOf(view, headings).map(
    ({ id, text, isSub }) => html`<button data-action="jump" data-value="${id}" class="${isSub && 'is-sub'}">${text}</button>`,
  );
  side.innerHTML = html`<p><b>On this page</b></p><div>${links}</div>`;
  addFold(view, links);
  followReading(headings);
}

export const startOutline = () => onRouter('draw', drawOutline);

onClick({
  jump: button => {
    button.closest('details')?.removeAttribute('open');
    jumpTo(button.dataset.value);
  },
});
