/** A local server that behaves like Netlify: files as they are, every other address gets index.html. */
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
  try {
    send(path, await readFile(join(ROOT, path)));
  } catch {
    send('index.html', await readFile(join(ROOT, 'index.html')));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://127.0.0.1:${PORT}`));
