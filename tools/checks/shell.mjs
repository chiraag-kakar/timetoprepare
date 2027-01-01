/** The frame of the site: modules, styles, addresses, and links inside the content. */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, filesIn, read } from '../lib/files.mjs';
import { preloadTags } from '../preload.mjs';

const LINK = /\]\((\/[^)\s]*)\)/g;
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export function checkShell({ catalog, addresses, contentFiles }, { need }) {
  const index = read('index.html');
  need(index.includes(preloadTags()), 'index.html', 'has an old list of modules. Run: npm run preload');
  need(
    /from = "\/\*"\s+to = "\/index.html"\s+status = 200/.test(read('netlify.toml')),
    'netlify.toml',
    'does not serve the page addresses',
  );
  for (const [, path] of index.matchAll(/(?:href|src)="(\/[^"]+\.\w+)"/g))
    need(existsSync(join(ROOT, path)), 'index.html', `uses the missing file ${path}`);

  for (const file of filesIn('src').filter(name => name.endsWith('.js'))) {
    for (const [, path] of read(file).matchAll(/href="(\/[\w/-]*)"/g)) need(addresses.has(path), file, `links to the missing page ${path}`);
  }
  for (const file of contentFiles.filter(name => /\.(md|json)$/.test(name))) {
    for (const [, path] of read(file).matchAll(LINK)) need(addresses.has(path), file, `links to the missing page ${path}`);
  }

  const seen = new Set();
  for (const item of catalog.items) {
    need(SLUG.test(item.slug), item.key, 'has no readable address');
    need(!seen.has(item.key), item.key, 'appears twice in the order of the site');
    seen.add(item.key);
  }
  for (const item of [...catalog.lessons, ...catalog.problems])
    need(seen.has(item.key), item.key, 'is in no module, so nobody can find it');
}
