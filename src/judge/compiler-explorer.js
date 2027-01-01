/** C++ cannot run here. This makes a whole program with the tests, and a link that opens it in Compiler Explorer. */
import { fetchText } from '../lib/fetcher.js';
import { cppTestProgram } from './cpp-tests.js';

const COMPILER = { id: 'g132', options: '-std=c++17 -O1' };

export async function cppProgram(code, spec) {
  const prelude = await fetchText(new URL('prelude.hpp', import.meta.url).href);
  return `${prelude}\n// ---------- your code\n${code}\n\n// ---------- the tests\n${cppTestProgram(spec)}\n`;
}

export async function compilerExplorerLink(source) {
  const session = {
    id: 1,
    language: 'c++',
    source,
    compilers: [],
    executors: [{ compiler: { id: COMPILER.id, libs: [], options: COMPILER.options } }],
  };
  const stream = new Blob([JSON.stringify({ sessions: [session] })]).stream().pipeThrough(new CompressionStream('deflate'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  const binary = Array.from(bytes, byte => String.fromCharCode(byte)).join('');
  return `https://godbolt.org/clientstate/${encodeURIComponent(btoa(binary))}`;
}
