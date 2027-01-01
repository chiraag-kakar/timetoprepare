/* Runs JavaScript solutions in a thread of its own, so that an endless loop can be stopped. */
importScripts('structures.js', 'heap.js', 'generators.js');

/** More reads than this in one call means that a sorted list was not searched in halves. */
const MANY_READS = 2000;
const PRINT_LIMIT = 40;
const SANDBOX = ['ListNode', 'TreeNode', 'Node', 'build', 'readBack', 'Heap'];
const sandbox = [ListNode, TreeNode, Node, build, readBack, Heap];

const printed = [];
console.log = (...values) => {
  if (printed.length < PRINT_LIMIT)
    printed.push(values.map(value => (typeof value === 'string' ? value : JSON.stringify(value))).join(' '));
};

const describeError = error => (error?.message ? `${error.name}: ${error.message}` : String(error));
const orNull = value => (value === undefined ? null : value);

/** Evaluates the code and returns its function or class. */
function compile(spec, code) {
  const { function: name, mode } = spec;
  const names = /class Heap\b/.test(code) ? SANDBOX.slice(0, -1) : SANDBOX;
  const find =
    mode === 'class'
      ? name
      : `typeof ${name} === 'function' ? ${name} : typeof Solution === 'function' ? (...args) => new Solution().${name}(...args) : null`;
  const solution = new Function(...names, `${code}\n;return ${find}`)(...sandbox);
  if (!solution) throw new Error(`There is no function called ${name}`);
  return solution;
}

function toArgument(value, type, first) {
  if (type === 'ListNode*') return build.list(value);
  if (type === 'TreeNode*') return typeof value === 'number' ? build.nodeWith(first, value) : build.tree(value);
  if (type === 'vector<ListNode*>') return value.map(build.list);
  return value;
}

function toResult(value, type, mode) {
  if (mode === 'node-value') return value && value.val;
  if (type === 'ListNode*') return readBack.list(value);
  if (type === 'TreeNode*') return readBack.tree(value);
  return value;
}

/** Counts how many items of a list the code reads. */
function counted(list, counter) {
  return new Proxy(list, {
    get(target, key) {
      if (typeof key === 'string' && /^\d/.test(key)) counter.reads++;
      return Reflect.get(target, key);
    },
  });
}

/** Plays one test and returns the answer as plain data. */
function play(spec, solution, input, counter) {
  const { mode, types = [], returns, large } = spec;
  if (mode === 'class') {
    const [methods, args] = input;
    const object = new solution(...args[0]);
    return [null, ...methods.slice(1).map((method, i) => orNull(object[method](...args[i + 1])))];
  }
  const args = [];
  for (const [i, value] of input.entries()) args.push(toArgument(value, types[i], args[0]));
  const isCounted = i => counter && i < (large?.countedReads ?? 0);
  const result = solution(...args.map((value, i) => (isCounted(i) ? counted(value, counter) : value)));
  return orNull(mode === 'in-place' ? toResult(args[0], types[0]) : toResult(result, returns, mode));
}

/** Problems with unusual calls bring a script that returns one answer per test. */
async function runScript(spec, solution) {
  postMessage({ type: 'start', index: 0 });
  try {
    const names = [...SANDBOX, spec.function, '$F'];
    const answers = await new Function(...names, spec.script.js)(...sandbox, solution, solution);
    answers.forEach((value, index) => postMessage({ type: 'answer', index, value: orNull(value), printed }));
  } catch (error) {
    postMessage({ type: 'answer', index: 0, error: describeError(error), printed });
  }
}

function runTests(spec, solution) {
  for (const [index, [input]] of spec.tests.entries()) {
    postMessage({ type: 'start', index });
    printed.length = 0;
    const counter = spec.isLarge && index === 0 ? { reads: 0 } : null;
    const start = performance.now();
    try {
      const value = play(spec, solution, input, counter);
      if (counter?.reads > MANY_READS) postMessage({ type: 'many-reads', reads: counter.reads });
      postMessage({ type: 'answer', index, value, milliseconds: performance.now() - start, printed: [...printed] });
    } catch (error) {
      postMessage({ type: 'answer', index, error: describeError(error), printed: [...printed] });
    }
  }
}

/** Large inputs are generated here, and the best solution of this site says what is right. */
function buildLargeTests(spec, solution, inputs) {
  return inputs.map(({ source, size }) => {
    const make = () => {
      state = 7;
      return new Function('n', `return ${source}`)(size);
    };
    return [make(), play(spec, solution, make())];
  });
}

onmessage = async ({ data: { spec, code, inputs } }) => {
  let solution;
  try {
    solution = compile(spec, code);
    if (inputs) return postMessage({ type: 'large-tests', tests: buildLargeTests(spec, solution, inputs) });
  } catch (error) {
    return postMessage({ type: 'fatal', error: describeError(error) });
  }
  if (spec.script) await runScript(spec, solution);
  else runTests(spec, solution);
  postMessage({ type: 'end' });
};
