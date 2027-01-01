/** Puts plain functions into the class `Solution`, as LeetCode expects it. */
const indent = (text, spaces) => text.replace(/^(?=.)/gm, ' '.repeat(spaces));

function wrapPython(code) {
  const names = [...code.matchAll(/^def (\w+)\(/gm)].map(match => match[1]);
  const call = new RegExp(`(?<![\\w.])(${names.join('|')})\\(`, 'g');
  const start = code.search(/^def /m);
  const imports = code.slice(0, start).trim();
  const methods = code
    .slice(start)
    .split('\n')
    .map(line =>
      line.startsWith(' ') && !line.trim().startsWith('def ')
        ? line.replace(call, 'self.$1(')
        : line.replace(/^def (\w+)\(/, 'def $1(self, '),
    )
    .join('\n');
  return `${imports && `${imports}\n\n`}class Solution:\n${indent(methods, 4)}`;
}

export function wrapInSolution(code, language) {
  if (language === 'py') return wrapPython(code);
  if (language === 'cpp') return `class Solution {\npublic:\n${indent(code, 4)}\n};`;
  return code;
}
