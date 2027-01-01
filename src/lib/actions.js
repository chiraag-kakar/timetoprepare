/**
 * One listener per event type for the whole page.
 * Markup names what it does, and the module that owns the action registers it:
 *   html`<button data-action="set-language" data-value="py">`
 *   onClick({ 'set-language': button => setLanguage(button.dataset.value) });
 */
const registry = { click: {}, input: {}, change: {} };
const attribute = { click: 'action', input: 'input', change: 'change' };

for (const type of Object.keys(registry)) {
  document.addEventListener(type, event => {
    const element = event.target.closest?.(`[data-${attribute[type]}]`);
    registry[type][element?.dataset[attribute[type]]]?.(element, event);
  });
}

const register = type => handlers => {
  for (const name in handlers) {
    if (registry[type][name]) throw new Error(`The ${type} action "${name}" is registered twice`);
    registry[type][name] = handlers[name];
  }
};

export const onClick = register('click');
export const onInput = register('input');
export const onChange = register('change');
