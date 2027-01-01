## The problem

Write `throttle(fn, ms)`. The first call runs `fn` at once. After that, `fn` may run again only when `ms` milliseconds have passed. If calls come too early, remember only the **last** one and run it at the end of the interval. Hand on `this` and the arguments.

## Examples

### Example 1

300 ms, calls every 100 ms with 0 to 9. It runs at 0, 300, 600 and 900. At 300 it gets the value 3, which came at the same moment.

### Example 2

Three calls within 3 ms. The first runs at once, the last one after the interval. The one in the middle is dropped.

[[try-first]]

## Understand it first

A bus leaves every ten minutes, no matter how many people arrive. The last state matters: if you scroll and stop, the page must know where you stopped. So you may drop the middle, but not the end.

## The limit that decides

“At most once per interval” and “the last call is not lost” together make this more than three lines.

## Start simple: brute force

[[cost Wrong results]]

Only ignore calls while the lock is closed. It is short, but the final position of the scroll is lost.

## The best way: the key idea

[[cost O(1) per call | O(1)]]

Two variables: is the lock closed, and is someone waiting? When the interval ends, run the one who waits and close the lock again. If nobody waits, open it.

## The solution, step by step

1. Locked: store `this` and the arguments, overwriting older ones.
1. Not locked: lock, run, and start a timer.
1. When the timer ends: somebody waits, so run it and start the timer again. Otherwise unlock.

## The full code

```js
function throttle(fn, ms) {
  let locked = false, waiting = null;
  const unlock = () => {
    if (!waiting) { locked = false; return; }
    const [self, args] = waiting;
    waiting = null;
    fn.apply(self, args);
    setTimeout(unlock, ms);
  };
  return function (...args) {
    if (locked) { waiting = [this, args]; return; }
    locked = true;
    fn.apply(this, args);
    setTimeout(unlock, ms);
  };
}
```

## Walk through an example

300 ms, calls at 0, 100, 200.
1. 0: runs. Locked until 300.
1. 100 and 200 wait. Only 200 is kept.
1. 300: runs with the arguments of 200. Locked until 600.
1. 600: nobody waits. Unlocked.

## Why it works, and what it costs

Between two runs there is always a full interval, because each run starts a new timer.

## What stays true at every step

While a timer is running, the lock is closed.

## Common mistakes

- Losing the last call.
- Unlocking after the waiting call without a new interval. Then two runs can follow directly.
- Comparing `Date.now()` only. That is fine for the first run, but it cannot run the last call later.

## An input that breaks a tempting shortcut

Calls at 1, 2 and 3 ms with an interval of 50. If you ignore early calls, only the first runs. The right answer is **first and last**.

## What the interviewer asks next

- **For drawing?** Use `requestAnimationFrame` in place of a fixed time.
- **How is this related to a rate limiter?** It is one: one token per interval, and a queue with one place.

## Remember this

Lock for the interval, and one place for the one who waits.

## Similar problems to practise

- [Debounce](/problems/js-debounce) (easy). Wait for silence.
