/**
 * Prepares the folder `dist` for GitHub Pages: `npm run build`.
 * Pages serves files only, so every address gets a small file with its own title. All of them
 * are index.html, and the modules draw the page. Nothing else is changed or compiled.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SITE_NAME } from '../src/config.js';
import { escapeHtml } from '../src/lib/html.js';
import { ROUTES } from '../src/routes.js';
import { ROOT, read } from './lib/files.mjs';
import { loadSite } from './lib/site.mjs';

const OUTPUT = join(ROOT, 'dist');
const FOLDERS = ['assets', 'content', 'src', 'styles', 'vendor'];

const { addresses, findItem } = await loadSite();
const index = read('index.html');

/** Search engines and shared links show the title and the sentence below it. */
function documentFor(address) {
  const item = findItem(address);
  const title = item?.title ?? ROUTES.find(route => route.path === address)?.title;
  if (!title || address === '/') return index;
  const page = index.replace(/<title>.*?<\/title>/, () => `<title>${escapeHtml(title)} · ${SITE_NAME}</title>`);
  return item ? page.replace(/(name="description"\s+content=")[^"]*/, (_, start) => start + escapeHtml(item.question)) : page;
}

function write(path, text) {
  const file = join(OUTPUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

rmSync(OUTPUT, { recursive: true, force: true });
for (const folder of FOLDERS) cpSync(join(ROOT, folder), join(OUTPUT, folder), { recursive: true });
for (const address of addresses) {
  if (address === '/') write('index.html', index);
  else {
    write(`${address}.html`, documentFor(address));
    // An address that is also a folder, such as /sql, may be served from inside it.
    write(`${address}/index.html`, documentFor(address));
  }
}
// Old and wrong addresses: the site itself finds the new one or says that there is none.
write('404.html', index);
console.log(`${addresses.size} addresses in dist`);
