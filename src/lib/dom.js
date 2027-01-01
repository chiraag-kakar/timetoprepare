export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const focusOn = element => element?.focus({ preventScroll: true });

/** Headings cannot be focused by themselves. Screen readers start to read where the focus is. */
export function focusHeading(heading) {
  if (!heading) return;
  heading.tabIndex = -1;
  focusOn(heading);
}

/** A selector that finds "the same" control again after its surroundings were drawn anew. */
function selectorOf(element) {
  if (element?.id) return `#${CSS.escape(element.id)}`;
  const { action, value, change } = element?.dataset ?? {};
  if (action) return `[data-action="${action}"]${value === undefined ? '' : `[data-value="${CSS.escape(value)}"]`}`;
  return change ? `[data-change="${change}"]` : null;
}

/** Runs `redraw` and puts the focus back on the control that had it. */
export function keepFocus(root, redraw) {
  const active = root.contains(document.activeElement) ? document.activeElement : null;
  const selector = selectorOf(active);
  const index = selector ? $$(selector, root).indexOf(active) : -1;
  redraw();
  if (index >= 0) focusOn($$(selector, root)[index]);
}

export const whenIdle = task => (window.requestIdleCallback ?? (run => setTimeout(run, 400)))(task);
