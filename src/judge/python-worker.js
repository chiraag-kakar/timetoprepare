/* Python in the browser: Brython 3.15.1 (BSD-3-Clause, https://brython.info) with a reduced standard library */
self.window = self;
const PRINT_LIMIT = 40;
let printed = [];
console.log = (...values) => {
  if (printed.length < PRINT_LIMIT) printed.push(values.join(' ').replace(/\n$/, ''));
};
for (const method of ['error', 'warn', 'info', 'debug']) console[method] = () => {};

importScripts('/vendor/brython/brython.js', '/vendor/brython/stdlib.js');
const python = self.__BRYTHON__;
let index = 0;

/** Python types, and not JavaScript ones, for everything that comes from outside. */
function toPython(value) {
  if (Array.isArray(value)) return python.$list(value.map(toPython));
  if (value === null || value === undefined) return python.builtins.None;
  return typeof value === 'number' && !Number.isInteger(value) ? python.fast_float(value) : value;
}

/** The last line of a traceback, with the line number in the reader's code. */
function describeError(error) {
  let trace;
  try {
    trace = python.error_trace(python.exception(error));
  } catch {
    trace = String(error?.message ?? error);
  }
  const lines = trace.trim().split('\n');
  const place = lines.findLast(line => line.includes('solution.py'))?.match(/line (\d+)/)?.[1];
  const message = lines.findLast(line => /^\w[\w.]*(Error|Exception|Interrupt|Iteration)?\b.*/.test(line)) ?? lines.at(-1);
  return place ? `Line ${place}: ${message}` : message;
}

/* what harness.py calls */
self.hasStarted = false;
self.reportReady = () => postMessage({ type: 'ready' });
self.begin = i => {
  index = i;
  printed = [];
  postMessage({ type: 'start', index });
};
self.reportReads = reads => postMessage({ type: 'many-reads', reads });
self.report = (i, json, milliseconds) =>
  postMessage({ type: 'answer', index: i, value: JSON.parse(json), milliseconds, printed: [...printed] });

onmessage = async ({ data: { spec, code } }) => {
  self.code = code;
  const options = {
    function: spec.function,
    mode: spec.mode,
    types: spec.types ?? [],
    returns: spec.returns ?? '',
    counted_reads: spec.isLarge ? (spec.large.countedReads ?? 0) : 0,
    script: spec.script?.py?.replaceAll('$F', 'F') ?? '',
  };
  self.getSpec = () => {
    const dict = python.empty_dict();
    for (const name in options) python.$setitem(dict, name, toPython(options[name]));
    return dict;
  };
  self.getTests = () => toPython(spec.tests.map(([input]) => input));
  try {
    const harness = await (await fetch('/src/judge/harness.py')).text();
    python.runPythonSource(harness, 'frame');
  } catch (error) {
    const text = describeError(error);
    postMessage(self.hasStarted ? { type: 'answer', index, error: text, printed: [...printed] } : { type: 'fatal', error: text });
  }
  postMessage({ type: 'end' });
};
