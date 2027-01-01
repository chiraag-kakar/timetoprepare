/* Helpers for the large inputs in tests.json. The same numbers come at every run. */
let state = 7;
const random = limit => (state = (state * 48271) % 2147483647) % limit;
const array = (length, valueAt) => Array.from({ length }, (_, i) => valueAt(i));
const letter = i => String.fromCharCode(97 + (i % 26));
const text = (length, charAt = () => letter(random(26))) => array(length, charAt).join('');

function mixed(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/** Calls on an object: calls('LRUCache', [2], ['get', [1]], [['put', [1, 1]], …]) */
function calls(className, constructorArgs, ...steps) {
  const methods = [className];
  const args = [constructorArgs];
  for (const step of steps) {
    for (const [method, values] of typeof step[0] === 'string' ? [step] : step) {
      methods.push(method);
      args.push(values);
    }
  }
  return [methods, args];
}

/** The level order of a full search tree with this many levels. */
const searchTree = levels =>
  array(2 ** levels - 1, i => {
    const depth = 31 - Math.clz32(i + 1);
    return (2 * (i + 1 - 2 ** depth) + 1) * 2 ** (levels - depth - 1);
  });
