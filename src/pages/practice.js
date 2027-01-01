import { html } from '../lib/html.js';

const PRACTICE = [
  ['/goal-paths', 'Goal paths', 'Five plans with hours: what to read, week by week'],
  ['/mock-interviews', 'Mock interviews', 'Six timed scripts with a grading sheet'],
  ['/module-tests', 'Module tests', 'Five questions and one unseen task for every module'],
  ['/sql', 'SQL problems', 'Write the query here and run it on a real database'],
  ['/javascript', 'JavaScript and concurrency', 'debounce, Promise.all, a lock, a worker pool and more'],
  ['/drills/estimation', 'Estimation drills', 'Traffic, storage and cost in your head'],
  ['/drills/behavioural-questions', 'Behavioural questions', 'With a weak and a strong answer for each'],
  ['/drills/api-design', 'API design drills', 'From a product sentence to endpoints'],
  ['/drills/schema-design', 'Schema design drills', 'From a product sentence to tables and indexes'],
];

export const render = () => html`<section class="stack">
    <h1>Practice</h1>
    <p class="lead">Reading shows you the way. Practice shows you whether you can go it alone. Start with a path, then use the tests and the mock interviews to find what is missing.</p>
  </section>
  <section class="stack"><div class="card-grid">${PRACTICE.map(([path, title, text]) => html`<a class="card" href="${path}"><b>${title}</b><small>${text}</small></a>`)}</div></section>`;
