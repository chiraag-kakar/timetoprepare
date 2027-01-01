const names = (...list) => Object.fromEntries(list.map(name => [name, 'readonly']));
const shared = names(
  'URL',
  'console',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'performance',
  'fetch',
  'structuredClone',
  'queueMicrotask',
);
const browser = names(
  'document',
  'window',
  'location',
  'history',
  'navigator',
  'localStorage',
  'sessionStorage',
  'Worker',
  'Blob',
  'Response',
  'Event',
  'CSS',
  'CompressionStream',
  'IntersectionObserver',
  'addEventListener',
  'getComputedStyle',
  'scrollTo',
  'scrollBy',
  'scrollY',
  'innerHeight',
  'btoa',
);
const worker = names('self', 'importScripts', 'postMessage', 'initSqlJs', 'ListNode', 'TreeNode', 'Node', 'Heap', 'build', 'readBack');

const rules = {
  'no-undef': 'error',
  'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
  'prefer-const': 'error',
  'no-var': 'error',
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  complexity: ['error', 16],
  'max-depth': ['error', 4],
  'max-params': ['error', 4],
};

/** Classic scripts of the workers share their names through importScripts. */
const workerScripts = ['src/judge/{structures,heap,generators}.js', 'src/**/*worker.js'];

export default [
  { ignores: ['vendor/**'] },
  { files: ['src/**/*.js'], ignores: workerScripts, languageOptions: { globals: { ...shared, ...browser } }, rules },
  {
    files: workerScripts,
    languageOptions: { sourceType: 'script', globals: { ...shared, ...worker, state: 'writable', onmessage: 'writable' } },
    rules: { ...rules, 'no-unused-vars': 'off', 'no-redeclare': 'off' },
  },
  { files: ['tools/**/*.mjs', 'tests/**/*.mjs'], languageOptions: { globals: { ...shared, ...names('process', 'Headers') } }, rules },
];
