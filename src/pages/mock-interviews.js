import { html } from '../lib/html.js';
import { catalog } from '../catalog.js';
import { row } from '../components/item-list.js';
import { parentLink } from '../components/page-frame.js';

const interviewRow = ({ id, title, summary, level, minutes }) =>
  row({ path: `/mock-interviews/${id}`, title, subtitle: summary, aside: html`${level}<small>${minutes} min</small>` });

export const render = () => html`<section class="stack">${parentLink('/practice', 'Practice')}<h1>Mock interviews</h1>
    <p class="lead">Do these aloud, with a clock, best with a friend who reads the interviewer's lines. Afterwards fill in the grading sheet honestly.</p>
  </section>
  <section>${catalog.practice.mockInterviews.map(interviewRow)}</section>`;
