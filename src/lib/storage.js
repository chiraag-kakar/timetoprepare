/** Values that stay in this browser. Private windows may refuse to store, so nothing depends on it. */
const PREFIX = 'ttp:';

export function readStorage(key, storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? undefined;
  } catch {
    return undefined;
  }
}

export function writeStorage(key, value, storage = localStorage) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* full or forbidden: the value lives until the page is closed */
  }
}

const all = [];

/** A stored value: `const plan = stored('plan', {})`, then `plan.value` and `plan.update({...})`. */
export function stored(name, initial, { session = false } = {}) {
  const storage = session ? sessionStorage : localStorage;
  let value = readStorage(PREFIX + name, storage) ?? initial;
  const entry = {
    name,
    get value() {
      return value;
    },
    set value(next) {
      value = next;
      writeStorage(PREFIX + name, value, storage);
    },
    update(change) {
      entry.value = { ...value, ...change };
    },
    remove(key) {
      const { [key]: _removed, ...rest } = value;
      entry.value = rest;
    },
    reset() {
      entry.value = initial;
    },
    reload() {
      value = readStorage(PREFIX + name, storage) ?? initial;
    },
  };
  all.push(entry);
  return entry;
}

/** After old data was moved to the current names, everything that was read too early is read again. */
export const reloadStored = () => all.forEach(entry => entry.reload());
