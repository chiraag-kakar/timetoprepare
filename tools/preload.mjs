/**
 * Lists the modules that every page needs, so that the browser loads them at once and not one after
 * another. `npm run preload` writes the list into index.html.
 */
import { writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, read } from './lib/files.mjs';

const ENTRY = 'src/main.js';
const DATA = ['lessons', 'problems', 'curriculum', 'practice'].map(name => `/content/catalog/${name}.json`);

/** The entry and everything that it imports statically. */
function modulesFrom(file, found = new Set()) {
  if (found.has(file)) return found;
  found.add(file);
  for (const [, path] of read(file).matchAll(/^(?:import|export)[^;]*? from '(\.[^']+)';/gms))
    modulesFrom(posix.join(posix.dirname(file), path), found);
  return found;
}

export const preloadTags = () =>
  [
    ...[...modulesFrom(ENTRY)].sort().map(file => `<link rel="modulepreload" href="/${file}" />`),
    ...DATA.map(file => `<link rel="preload" href="${file}" as="fetch" crossorigin />`),
  ]
    .map(tag => `    ${tag}`)
    .join('\n');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = read('index.html').replace(
    /(<!-- preload -->\n)[\s\S]*?( *<!-- \/preload -->)/,
    (_, start, end) => `${start}${preloadTags()}\n${end}`,
  );
  writeFileSync(`${ROOT}index.html`, html);
}
