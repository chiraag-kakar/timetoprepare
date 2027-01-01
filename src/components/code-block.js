/** Code with a language switch and a copy button. */
import { LANGUAGES } from '../config.js';
import { $ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { highlight } from '../lib/highlight.js';
import { fetchText } from '../lib/fetcher.js';
import { onClick } from '../lib/actions.js';
import { currentLanguage, isLanguageFixed, setLanguage } from '../state/settings.js';
import { wrapInSolution } from '../judge/wrap.js';
import { refresh } from '../router.js';

const needsHeap = (code, language) => language === 'js' && /new Heap\(/.test(code) && !/class Heap/.test(code);

export function languageSwitch() {
  if (isLanguageFixed()) return html`<span class="small"><b>JavaScript only</b></span>`;
  const button = ([id, { short }]) =>
    html`<button data-action="set-language" data-value="${id}" aria-pressed="${String(currentLanguage() === id)}">${short}</button>`;
  return html`<div class="segments" role="group" aria-label="Language for code">${Object.entries(LANGUAGES).map(button)}</div>`;
}

/**
 * The same code in several languages, shown in the chosen one. Nothing, if it does not exist there.
 * @param code { js, py, cpp }
 * @param wrapAs name of the function, if copying should put it into the class `Solution`
 * @param copyPrefix lines that only the copy gets, such as the C++ includes
 */
export function codeBlock(code, { wrapAs, copyPrefix = '' } = {}) {
  const language = currentLanguage();
  const text = code[language];
  if (!text) return '';
  return html`<div class="code-block" data-language="${language}" data-wrap="${wrapAs}" data-prefix="${copyPrefix}">
      <div class="code-head">${languageSwitch()}<button class="link-button" data-action="copy-code">Copy</button></div>
      <pre tabindex="0"><code>${highlight(text, language)}</code></pre>
    </div>
    ${needsHeap(text, language) && html`<p class="small muted">JavaScript has no heap of its own. Copy adds a small Heap class for you.</p>`}`;
}

async function copyCode(button) {
  const block = button.closest('.code-block');
  const { language, wrap, prefix } = block.dataset;
  const shown = $('code', block).textContent;
  const code = wrap ? wrapInSolution(shown, language) : shown;
  const heap = needsHeap(shown, language) ? `\n\n${await fetchText('/src/judge/heap.js')}` : '';
  await navigator.clipboard.writeText(prefix + code + heap);
}

/** Shows for a moment whether copying worked. */
export async function reportCopy(button, copy) {
  const label = button.textContent;
  button.textContent = await copy().then(
    () => 'Copied',
    () => 'Select and copy by hand',
  );
  setTimeout(() => (button.textContent = label), 1600);
}

onClick({
  'copy-code': button => reportCopy(button, () => copyCode(button)),
  'set-language': button => {
    setLanguage(button.dataset.value);
    refresh(button);
  },
});
