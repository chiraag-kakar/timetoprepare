/* SQL runs here, in its own thread, so that an endless query can be stopped. The engine is SQLite, compiled for the browser (sql.js). */
importScripts('/vendor/sql-js/sql-wasm.js');
const engine = initSqlJs({ locateFile: file => `/vendor/sql-js/${file}` });

function run(SQL, dataset, query) {
  const database = new SQL.Database();
  try {
    database.run(dataset);
    const last = database.exec(query).at(-1);
    return { columns: last?.columns ?? [], rows: last?.values ?? [] };
  } catch (error) {
    return { error: error.message };
  } finally {
    database.close();
  }
}

/** Runs each query on its data set: [{ dataset, query }] */
onmessage = async ({ data: jobs }) => {
  try {
    const SQL = await engine;
    postMessage({ type: 'ready' });
    postMessage({ type: 'results', results: jobs.map(({ dataset, query }) => run(SQL, dataset, query)) });
  } catch {
    postMessage({ type: 'fatal', error: 'The SQL engine did not load. Check your connection.' });
  }
};
