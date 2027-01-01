/**
 * Writes the C++ `main` that tests a solution.
 * C++ cannot run in the browser, so the same tests that run here in JavaScript
 * and Python are written out as a program for an online compiler.
 */

/** A C++ literal for a JSON value of the given C++ type. */
function literal(value, type) {
  if (type === 'ListNode*') return `mkL(${intList(value)})`;
  if (type === 'TreeNode*') return `mkT(${intList(value)})`;
  if (type.startsWith('vector<')) {
    const inner = type.slice(7, -1);
    return `${type}{${value.map(item => literal(item, inner)).join(',')}}`;
  }
  if (type === 'string') return `string(${quote(value)})`;
  if (type === 'char') return `'${value}'`;
  return String(value);
}

/** The printed form of an answer. C++ prints decimals with 12 digits, so they are rounded here too. */
const printed = value =>
  quote(JSON.stringify(value, (_, item) => (typeof item === 'number' && !Number.isInteger(item) ? Number(item.toPrecision(12)) : item)));

const intList = values => `{${values.map(value => value ?? 'NUL').join(',')}}`;
const quote = text => JSON.stringify(text);

/** Arguments of class methods carry no types, so the type is derived from the value. */
function typeOf(value) {
  if (Array.isArray(value)) return `vector<${typeOf(value[0] ?? 0)}>`;
  return { string: 'string', boolean: 'bool' }[typeof value] ?? (Number.isInteger(value) ? 'int' : 'double');
}
const untyped = value => literal(value, typeOf(value));

/** A tree argument given as a number means "the node with this value in the first tree". */
const argument = (value, type) => (type === 'TreeNode*' && typeof value === 'number' ? `findN(a0,${value})` : literal(value, type));

function functionTest(spec, [args, expected]) {
  const { mode = '', types, returns } = spec;
  const declarations = args.map((value, i) => `${types[i]} a${i}=${argument(value, types[i])};`).join('');
  const call = `Solution().${spec.function}(${args.map((_, i) => `a${i}`).join(',')})`;
  const want = printed(expected);

  if (mode === 'in-place') return `${declarations}${call};check(D(a0),${want});`;
  if (mode === 'node-value') return `${declarations}check(D(${call}->val),${want});`;
  if (mode.startsWith('any-order')) {
    const tidy = mode === 'any-order-nested' ? 'tidy2' : 'tidy';
    return `${declarations}auto r=${call};${returns} w=${literal(expected, returns)};${tidy}(r);${tidy}(w);check(D(r),D(w));`;
  }
  if (spec.accepts?.cpp) return `${declarations}string w=${quote(expected)},g=${call};check(fits(a0,g,w)?D(w):D(g),D(w));`;
  return `${declarations}check(D(${call}),${want});`;
}

/** A method whose expected result is null returns nothing in C++. */
function classTest(spec, [[methods, args], expected]) {
  const names = args[0].map((_, i) => `c${i}`).join(',');
  const declarations = args[0].map((value, i) => `${typeOf(value)} c${i}=${untyped(value)};`).join('');
  const steps = methods.slice(1).map((method, i) => {
    const call = `o.${method}(${args[i + 1].map(untyped).join(',')})`;
    return expected[i + 1] === null ? `${call};r+=",null";` : `r+=","+D(${call});`;
  });
  const object = `${declarations}${spec.function} o${names && `(${names})`};`;
  return `string r="[null";${object}${steps.join('')}check(r+"]",${printed(expected)});`;
}

/** Problems with unusual calls bring their own lines, which fill R with one answer per test. */
function scriptTests({ script, tests }) {
  const wanted = tests.map(([, expected]) => printed(expected)).join(',');
  return `  vector<string> R=[]()->vector<string>{vector<string> R;\n  ${script.cpp}\n  return R;}();\n  vector<string> W={${wanted}};for(size_t i=0;i<W.size();i++)check(R[i],W[i]);`;
}

/** `spec` is the content of a problem's tests.json. */
export function cppTestProgram(spec) {
  const write = spec.mode === 'class' ? classTest : functionTest;
  const body = spec.script ? scriptTests(spec) : spec.tests.map(test => `  {${write(spec, test)}}`).join('\n');
  const accepts = spec.accepts?.cpp;
  const rule = accepts
    ? `// Several answers are right, so this checks the rule.\nbool fits(string a,string g,string w){${accepts}}\n\n`
    : '';
  return `${rule}int main(){\n${body}\n  cout<<good<<" of "<<all_<<" passed\\n";\n}`;
}
