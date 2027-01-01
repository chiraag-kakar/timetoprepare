/** Files of the site, each loaded once. A file that failed is tried again at the next request. */
const requests = new Map();

function load(path, read) {
  if (!requests.has(path)) {
    const request = fetch(path).then(response => {
      const isMissing = !response.ok || response.headers.get('content-type')?.includes('text/html');
      if (isMissing) throw new Error(`${path} did not load`);
      return read(response);
    });
    request.catch(() => requests.delete(path));
    requests.set(path, request);
  }
  return requests.get(path);
}

export const fetchJson = path => load(path, response => response.json());
export const fetchText = path => load(path, response => response.text());
