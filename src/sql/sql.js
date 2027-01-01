/** Runs queries on SQLite in a worker, and compares results. */
const START_LIMIT = 30_000;
const QUERY_LIMIT = 5000;
const NOT_STARTED = 'The SQL engine did not start. Check your connection.';
const TOO_SLOW = 'Stopped after 5 seconds. Does a recursive part never end, or is a join condition missing?';
let running = null;

/** @returns { results: [{ columns, rows } | { error }] } or { fatal } */
export function runQueries(jobs) {
  running?.terminate();
  const worker = (running = new Worker(new URL('worker.js', import.meta.url)));
  return new Promise(resolve => {
    const finish = result => {
      clearTimeout(timeout);
      worker.terminate();
      resolve(result);
    };
    let timeout = setTimeout(() => finish({ fatal: NOT_STARTED }), START_LIMIT);
    worker.onerror = event => finish({ fatal: event.message || NOT_STARTED });
    worker.onmessage = ({ data }) => {
      if (data.type === 'results') return finish({ results: data.results });
      if (data.type === 'fatal') return finish({ fatal: data.error });
      clearTimeout(timeout);
      timeout = setTimeout(() => finish({ fatal: TOO_SLOW }), QUERY_LIMIT);
    };
    worker.postMessage(jobs);
  });
}

const roundNumbers = (_, value) => (typeof value === 'number' ? Math.round(value * 1e4) / 1e4 : value);

export function sameRows(got, wanted, isOrdered) {
  const lines = ({ rows }) => {
    const texts = rows.map(row => JSON.stringify(row, roundNumbers));
    return isOrdered ? texts : texts.sort();
  };
  return JSON.stringify(lines(got)) === JSON.stringify(lines(wanted));
}

/**
 * Checks a query on the data that the reader sees and on a second set that stays hidden.
 * @returns { verdict, got, wanted } or { error }
 */
export async function checkQuery(query, solution, dataset, isOrdered) {
  const { visible, hidden } = dataset;
  const { results, fatal } = await runQueries(
    [visible, hidden].flatMap(data => [
      { dataset: data, query },
      { dataset: data, query: solution },
    ]),
  );
  if (fatal) return { error: fatal };
  const [got, wanted, hiddenGot, hiddenWanted] = results;
  if (got.error) return { error: `The database says: ${got.error}` };
  const isSame = sameRows(got, wanted, isOrdered) && got.columns.length === wanted.columns.length;
  const verdict = isSame
    ? !hiddenGot.error && sameRows(hiddenGot, hiddenWanted, isOrdered)
      ? 'right'
      : 'wrong-on-hidden'
    : got.columns.length !== wanted.columns.length
      ? 'wrong-columns'
      : isOrdered && sameRows(got, wanted, false)
        ? 'wrong-order'
        : 'wrong';
  return { verdict, got, wanted };
}
