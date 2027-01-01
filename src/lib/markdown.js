/**
 * The part of Markdown that the content uses, and two additions:
 *   [[name argument]]  on a line of its own calls the slot with this name
 *   ```name            calls the block with this name, if the page brings one
 */
import { escapeHtml, html, join, raw } from './html.js';
import { canHighlight, highlight } from './highlight.js';

/** Text with only `code` in it, for titles and short questions. */
export const inlineCode = text => raw(escapeHtml(text).replace(/`([^`]+)`/g, '<code>$1</code>'));

const externalAttributes = url => (url.startsWith('/') ? '' : ' target="_blank" rel="noopener"');

const formatText = text =>
  text
    .replace(/\[([^\]]+)\]\((\/[\w/-]*|https:\/\/[^)\s]+)\)/g, (_, label, url) => `<a href="${url}"${externalAttributes(url)}>${label}</a>`)
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\*)/g, '$1<i>$2</i>')
    .replace(/\^(\d+(?:\.\d+)?)/g, '<sup>$1</sup>');

/** One line of text: code, links, bold, italics and powers. */
export function inline(text) {
  const parts = String(inlineCode(text)).split(/(<code>.*?<\/code>)/);
  const formatted = parts.map((part, i) => (i % 2 ? part : formatText(part))).join('');
  return raw(formatted.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));
}

const SLOT = /^\[\[([\w-]+) ?(.*)\]\]$/;
const BLOCK_START = /^(- |\d+\. |#|```|\[\[|\|)/;

class Reader {
  constructor(source) {
    this.lines = source.split('\n');
    this.at = 0;
  }
  get line() {
    return this.lines[this.at];
  }
  get isOpen() {
    return this.at < this.lines.length;
  }
  takeWhile(test) {
    const start = this.at;
    while (this.isOpen && test(this.line)) this.at++;
    return this.lines.slice(start, this.at);
  }
}

function list(reader, marker, tag) {
  const items = [];
  while (reader.isOpen) {
    const { line } = reader;
    if (marker.test(line)) items.push({ text: line.replace(marker, ''), children: [] });
    else if (items.length && /^\s{2,}\S/.test(line)) items.at(-1).children.push(line.trim().replace(/^- /, ''));
    else break;
    reader.at++;
  }
  const nested = children => children.length > 0 && html`<ul>${children.map(child => html`<li>${inline(child)}</li>`)}</ul>`;
  const rows = items.map(item => html`<li>${inline(item.text)}${nested(item.children)}</li>`);
  return tag === 'ol' ? html`<ol>${rows}</ol>` : html`<ul>${rows}</ul>`;
}

function table(reader) {
  const [head, , ...body] = reader
    .takeWhile(line => line.startsWith('|'))
    .map(line =>
      line
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map(cell => cell.trim()),
    );
  const headCell = text => (text ? html`<th scope="col">${inline(text)}</th>` : html`<td></td>`);
  const bodyCell = (text, column) => (column ? html`<td>${inline(text)}</td>` : html`<th scope="row">${inline(text)}</th>`);
  return html`<div class="table-scroll" tabindex="0" role="region" aria-label="Table">
    <table class="${head.length > 3 ? 'is-wide' : ''}">
      ${head.some(Boolean) && html`<thead><tr>${head.map(headCell)}</tr></thead>`}
      <tbody>${body.map(row => html`<tr>${row.map(bodyCell)}</tr>`)}</tbody>
    </table>
  </div>`;
}

function fence(reader) {
  const language = reader.line.slice(3).trim();
  reader.at++;
  const code = reader.takeWhile(line => !line.startsWith('```')).join('\n');
  reader.at++;
  return { language, code };
}

/** Fences that stand directly below each other, such as the same solution in three languages. */
function fenceGroup(reader) {
  const group = [fence(reader)];
  while (reader.isOpen) {
    const next = reader.lines.slice(reader.at).findIndex(line => line.trim());
    if (next < 0 || !/^```\w/.test(reader.lines[reader.at + next])) break;
    reader.at += next;
    group.push(fence(reader));
  }
  return group;
}

const plainCode = ({ language, code }) => html`<pre tabindex="0">${canHighlight(language) ? highlight(code, language) : code}</pre>`;

function heading(reader) {
  const [, marks, text] = reader.lines[reader.at++].match(/^(##+) (.*)/);
  return raw(`<h${marks.length}>${inline(text)}</h${marks.length}>`);
}

function slot(reader, { slots }) {
  const [, name, argument] = reader.lines[reader.at++].match(SLOT);
  return slots[name]?.(argument) ?? '';
}

function code(reader, { blocks, codeGroup }) {
  if (codeGroup) return codeGroup(Object.fromEntries(fenceGroup(reader).map(({ language, code: text }) => [language, text])));
  const block = fence(reader);
  return blocks[block.language]?.(block.code) ?? plainCode(block);
}

function paragraph(reader) {
  const first = reader.lines[reader.at++];
  const lines = [first, ...reader.takeWhile(line => line.trim() && !BLOCK_START.test(line))];
  return html`<p>${join(lines.map(inline), '<br>')}</p>`;
}

/** The kinds of blocks, in the order in which they are tried. */
const BLOCKS = [
  [SLOT, slot],
  [/^##+ /, heading],
  [/^```/, code],
  [/^\|/, table],
  [/^- /, reader => list(reader, /^- /, 'ul')],
  [/^\d+\. /, reader => list(reader, /^\d+\. /, 'ol')],
  [/\S/, paragraph],
];

/**
 * @param slots  functions for [[name argument]]
 * @param blocks functions for fences with a name of their own, called with their text
 * @param codeGroup draws fences that belong together, called with { js, py, cpp }
 */
export function markdown(source, { slots = {}, blocks = {}, codeGroup } = {}) {
  const reader = new Reader(source);
  const output = [];
  while (reader.isOpen) {
    const [, read] = BLOCKS.find(([pattern]) => pattern.test(reader.line)) ?? [];
    if (read) output.push(read(reader, { slots, blocks, codeGroup }));
    else reader.at++;
  }
  return html`${output}`;
}

/** The header of a content file: lines of `name: value`, where each value is JSON. */
export function splitFrontMatter(source) {
  const match = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) return { data: {}, body: source };
  const data = Object.fromEntries(
    match[1].split('\n').map(line => {
      const colon = line.indexOf(':');
      return [line.slice(0, colon), JSON.parse(line.slice(colon + 1))];
    }),
  );
  return { data, body: source.slice(match[0].length) };
}

/** Divides a text at its second-level headings: [{ title, body }]. Text before the first one has no title. */
export function splitSections(source) {
  const [intro, ...sections] = source.split(/^## /m);
  const parsed = sections.map(section => {
    const end = section.indexOf('\n');
    return end < 0 ? { title: section, body: '' } : { title: section.slice(0, end), body: section.slice(end + 1).trim() };
  });
  return intro.trim() ? [{ title: '', body: intro.trim() }, ...parsed] : parsed;
}

/** The fences of a text by language: { js, py, cpp }. */
export const codeIn = source =>
  Object.fromEntries([...source.matchAll(/^```(\w+)\n([\s\S]*?)\n```/gm)].map(([, language, code]) => [language, code]));
