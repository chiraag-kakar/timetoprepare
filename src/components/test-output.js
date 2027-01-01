/** Inputs and answers of tests as the reader sees them. */
export const printValue = value => JSON.stringify(value)?.replace(/,/g, ', ') ?? 'nothing';

const printCall = (method, args) => `${method}(${args.map(value => JSON.stringify(value)).join(', ')})`;

/** "nums = [1, 2]", or the calls on an object. Empty for problems whose tests are a script. */
export function describeInput({ mode, params }, input) {
  if (mode !== 'class') return input.map((value, i) => `${params?.[i]} = ${JSON.stringify(value)}`).join('\n');
  const [methods, args] = input;
  return Array.isArray(methods) ? methods.map((method, i) => printCall(method, args[i])).join(', ') : '';
}
