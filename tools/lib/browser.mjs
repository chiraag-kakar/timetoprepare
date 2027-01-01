/** Just enough of a browser that the modules of the site run in Node, workers included. */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { read } from './files.mjs';

/** Runs a classic worker script in a context of its own. */
class NodeWorker {
  constructor(url) {
    const path = fileURLToPath(url);
    const run = file => vm.runInContext(readFileSync(file, 'utf8'), this.context, { filename: file });
    this.context = vm.createContext({
      performance,
      setTimeout,
      clearTimeout,
      console: {},
      importScripts: (...names) => names.forEach(name => run(resolve(dirname(path), name))),
      postMessage: data => {
        const copy = structuredClone(data);
        queueMicrotask(() => this.onmessage?.({ data: copy }));
      },
    });
    run(path);
  }
  postMessage(data) {
    this.context.incoming = JSON.stringify(data);
    queueMicrotask(() => vm.runInContext('onmessage({ data: JSON.parse(incoming) })', this.context));
  }
  terminate() {
    this.onmessage = null;
  }
}

globalThis.Worker = NodeWorker;
globalThis.fetch = async path => {
  const text = read(path.replace(/^file:\/\//, '').replace(process.cwd(), ''));
  return { ok: true, headers: new Headers(), json: async () => JSON.parse(text), text: async () => text };
};
