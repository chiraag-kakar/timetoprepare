/**
 * A local server that behaves like GitHub Pages: a file, then the same name with .html, and index.html for all others.
 * `npm start` serves the sources. `node tools/serve.mjs 8125 dist` serves what is published.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.argv[3] ?? fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.argv[2] ?? 8123);
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown',
  '.wasm': 'application/wasm',
};

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  const send = (file, body) => {
    response.writeHead(200, { 'content-type': `${TYPES[extname(file)] ?? 'text/plain'}; charset=utf-8`, 'cache-control': 'no-store' });
    response.end(body);
  };
  for (const file of [path, `${path}.html`, 'index.html']) {
    try {
      return send(file, await readFile(join(ROOT, file)));
    } catch {
      /* not a file: try the next name */
    }
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}`));
