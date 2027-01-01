/**
 * HTML as tagged templates. Every value is escaped unless it is already markup:
 *   html`<b>${title}</b>`            text is escaped
 *   html`<ul>${items.map(row)}</ul>` lists are joined
 *   html`${isOpen && html`<p/>`}`    false, null and undefined print nothing
 */
class Markup {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ENTITIES[char]);

function print(value) {
  if (value instanceof Markup) return value.text;
  if (Array.isArray(value)) return value.map(print).join('');
  return value === null || value === undefined || value === false ? '' : escapeHtml(value);
}

/** Marks text as finished HTML. Only for output of our own code, never for input of a reader. */
export const raw = text => new Markup(text);

export const html = (strings, ...values) => raw(String.raw({ raw: strings }, ...values.map(print)));

export const join = (items, separator) => raw(items.map(print).join(separator));

/** `attr('disabled', isFull)` prints the attribute or nothing. */
export const attr = (name, isOn) => (isOn ? raw(` ${name}`) : '');
