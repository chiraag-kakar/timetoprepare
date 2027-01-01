/** Runs a solution against its tests, in a worker, and compares the answers. */
const WORKERS = { js: 'javascript-worker.js', py: 'python-worker.js' };
const START_LIMIT = { js: 15_000, py: 40_000 };
const TEST_LIMIT = { js: 4000, py: 8000 };
/** The second large input is random: it catches answers that were only right by luck. */
export const RANDOM_SIZE = 800;

const workerFor = language => new Worker(new URL(WORKERS[language], import.meta.url));

/* answers that may come in another order */
const text = value => JSON.stringify(value);
const sorted = values => [...values].sort((a, b) => (text(a) < text(b) ? -1 : 1));
function inFixedOrder(value, mode) {
  if (!Array.isArray(value) || !mode.startsWith('any-order')) return value;
  return sorted(mode === 'any-order-nested' ? value.map(item => (Array.isArray(item) ? sorted(item) : item)) : value);
}

function isSame(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-5;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, i) => isSame(item, b[i]));
  return a === b;
}

/** Some questions have several right answers. Their tests.json brings a rule for them. */
function isAccepted(spec, args, expected, got) {
  if (!spec.accepts?.js || typeof got !== typeof expected) return false;
  return new Function('args', 'expected', 'got', spec.accepts.js)(args, expected, got);
}

function isRight(spec, index, got) {
  if (spec.isLarge && spec.large.anyAnswer) return true;
  const [args, expected] = spec.tests[index];
  return isSame(inFixedOrder(got, spec.mode), inFixedOrder(expected, spec.mode)) || isAccepted(spec, args, expected, got);
}

let running = null;

/**
 * @param spec the content of tests.json
 * @returns { rows: [{ index, isRight, got, error, milliseconds, printed }], fatal, stoppedAt, reads }
 */
export function runTests(language, code, spec, { onProgress = () => {}, limit = TEST_LIMIT[language] } = {}) {
  running?.terminate();
  const worker = (running = workerFor(language));
  return new Promise(resolve => {
    const result = { rows: [] };
    let index = 0;
    let timeout = 0;
    const finish = more => {
      clearTimeout(timeout);
      worker.terminate();
      resolve({ ...result, ...more });
    };
    const allow = milliseconds => {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish({ stoppedAt: index }), milliseconds);
    };
    const handlers = {
      ready: () => allow(limit + 2000),
      start: message => {
        index = message.index;
        allow(limit);
      },
      'many-reads': message => (result.reads = message.reads),
      answer: ({ index: i, value, error, milliseconds, printed }) => {
        result.rows.push({ index: i, isRight: !error && isRight(spec, i, value), got: value, error, milliseconds, printed });
        onProgress(result.rows.length, spec.tests.length);
      },
      fatal: message => finish({ fatal: message.error }),
      end: () => finish(),
    };
    worker.onmessage = ({ data }) => handlers[data.type](data);
    worker.onerror = event => finish({ fatal: event.message || 'The code could not be started.' });
    allow(START_LIMIT[language]);
    worker.postMessage({ spec, code });
  });
}

/** The same problem with one large and maybe one random input. Returns null if there is none. */
export function buildLargeSpec(spec, bestSolution, language) {
  const { large } = spec;
  const size = language === 'py' ? large?.pythonSize : large?.size;
  if (!size) return Promise.resolve(null);

  if (large.script) {
    const script = { js: `const N=${size};${large.script.js}`, py: `N = ${size}\n${large.script.py}` };
    return Promise.resolve({ ...spec, isLarge: true, script, tests: (large.expected ?? [true]).map(expected => [[], expected]) });
  }
  const source = (language === 'py' && large.pythonInput) || large.input;
  const inputs = [{ source, size }, ...(large.randomInput ? [{ source: large.randomInput, size: RANDOM_SIZE }] : [])];
  const worker = workerFor('js');
  return new Promise(resolve => {
    const finish = result => {
      clearTimeout(timeout);
      worker.terminate();
      resolve(result);
    };
    const timeout = setTimeout(() => finish(null), START_LIMIT.js);
    worker.onerror = () => finish(null);
    worker.onmessage = ({ data }) => finish(data.tests ? { ...spec, isLarge: true, tests: data.tests } : null);
    worker.postMessage({ spec, code: bestSolution, inputs });
  });
}
