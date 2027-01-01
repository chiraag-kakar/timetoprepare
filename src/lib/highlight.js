/** Colours for code: comments, texts, numbers and keywords. Small on purpose, and good enough to read. */
import { escapeHtml, raw } from './html.js';

const words = text => new Set(text.split(' '));
const HASH = '#.*';
const SLASHES = '\\/\\/.*|\\/\\*[\\s\\S]*?\\*\\/';
const QUOTED = `'(?:\\\\.|[^'\\\\\\n])*'|"(?:\\\\.|[^"\\\\\\n])*"`;
const TEMPLATE = '`(?:\\\\.|[^`\\\\])*`';

const LANGUAGES = {
  js: {
    comment: SLASHES,
    text: `${QUOTED}|${TEMPLATE}`,
    keywords: words(
      'const let var function return if else for of in while do new class constructor this true false null undefined continue break',
    ),
  },
  py: {
    comment: HASH,
    text: QUOTED,
    keywords: words(
      'def return if elif else for in while not and or is None True False class import from lambda nonlocal continue break pass self',
    ),
  },
  cpp: {
    comment: SLASHES,
    text: QUOTED,
    keywords: words(
      'int long double char bool string void auto const return if else for while do new class struct public private using namespace template true false nullptr continue break vector unordered_map unordered_set map set pair queue stack deque priority_queue include unsigned',
    ),
  },
  sql: {
    comment: `--.*|${HASH}`,
    text: QUOTED,
    ignoreCase: true,
    keywords: words(
      'select from where group by order having join left right inner outer on using as and or not in is null union all distinct case when then else end with recursive over partition limit offset insert update delete set create function returns begin return if like between exists desc asc interval',
    ),
  },
};
LANGUAGES.python = LANGUAGES.py;

for (const language of Object.values(LANGUAGES)) {
  language.pattern = new RegExp(`(${language.comment})|(${language.text})|\\b(\\d[\\w.]*)\\b|([A-Za-z_]\\w*)`, 'g');
}

export const canHighlight = name => name in LANGUAGES;

export function highlight(code, name) {
  const { pattern, keywords, ignoreCase } = LANGUAGES[name];
  let output = '';
  let position = 0;
  for (const match of code.matchAll(pattern)) {
    const [token, comment, text, number, word] = match;
    const isKeyword = word && keywords.has(ignoreCase ? word.toLowerCase() : word);
    const kind = comment ? 'comment' : text ? 'text' : number ? 'number' : isKeyword ? 'keyword' : '';
    output += escapeHtml(code.slice(position, match.index));
    output += kind ? `<span class="code-${kind}">${escapeHtml(token)}</span>` : escapeHtml(token);
    position = match.index + token.length;
  }
  return raw(output + escapeHtml(code.slice(position)));
}
