/** A clock for timed work. It only counts: nothing is stopped. */
import { $ } from '../lib/dom.js';
import { html } from '../lib/html.js';
import { onClick } from '../lib/actions.js';

let endsAt = 0;
let interval = 0;

export const timer = minutes =>
  html`<p class="row"><button class="button" data-action="start-timer" data-value="${minutes}">Start ${minutes} minutes</button><b id="time-left" role="timer"></b></p>`;

function show() {
  const output = $('#time-left');
  const seconds = Math.round((endsAt - Date.now()) / 1000);
  if (output)
    output.textContent =
      seconds > 0
        ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')} left`
        : 'Time is up. Say your last sentence, then grade yourself.';
  if (!output || seconds <= 0) clearInterval(interval);
}

function run() {
  clearInterval(interval);
  interval = setInterval(show, 1000);
  show();
}

/** After the page was drawn again, the clock goes on. */
export const resumeTimer = () => endsAt > Date.now() && run();

onClick({
  'start-timer': button => {
    endsAt = Date.now() + Number(button.dataset.value) * 60_000;
    run();
  },
});
