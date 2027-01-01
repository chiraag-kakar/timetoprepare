## The problem

Write `debounce(fn, ms)`. It returns a new function. When this is called, `fn` runs after `ms` milliseconds, but only if no other call comes in the meantime. Each new call starts the waiting again. `fn` gets `this` and the arguments of the **last** call.

The tests use their own clock, so they do not really wait.

## Examples

### Example 1

With 300 ms: calls at 0, 100 and 200 with a, b, c. The function runs once, at 500, with c.

### Example 2

A debounced method is called as `o.f(1, 2)`. The function must get `this = o` and both arguments.

[[try-first]]

## Understand it first

An elevator closes its door three seconds after the last person has entered. Each new person starts the three seconds again. You need one thing between the calls: the timer that is running.

## The limit that decides

“After the last call” is the word that separates debounce from throttle.

## Start simple: brute force

[[cost Wrong results]]

Without debounce, a search field sends a request for every letter. “interview” makes nine requests, and the answers may arrive in the wrong order.

## The best way: the key idea

[[cost O(1) per call | O(1)]]

Keep the timer in a variable outside of the returned function. Every call removes the old timer and starts a new one. Only the last timer survives.

## The solution, step by step

1. `let timer` lies in the outer function.
1. Return a normal function with `...args`.
1. `clearTimeout(timer)`. This is harmless if there is none.
1. Start a new timer that calls `fn.apply(this, args)`.

## The full code

```js
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}
```

## Walk through an example

300 ms, calls at 0, 100, 200.
1. 0: timer for 300.
1. 100: removed. Timer for 400.
1. 200: removed. Timer for 500.
1. 500: fn runs once, with the arguments of the third call.

## Why it works, and what it costs

The timer is the whole memory. The arrow function inside the timer has no own `this`, so it uses that of the returned function. That is exactly what we want.

## What stays true at every step

At every moment at most one timer is waiting, and it belongs to the last call.

## Common mistakes

- `let timer` inside of the returned function. Then every call has its own, and nothing is removed.
- An arrow function as the returned function. Then `this` is lost.
- Calling `fn` without the arguments.

## An input that breaks a tempting shortcut

Two debounced functions side by side. If the timer is a global variable, the second call removes the timer of the first. Both must run: **[1, 2]**.

## What the interviewer asks next

- **Add `cancel()` and `flush()`.** Put them on the returned function: one clears the timer, the other runs at once.
- **Run at the first call, then be silent?** Run if no timer exists, and only remove the lock in the timer. This is the “leading” option.
- **In React?** Create it once, for example with `useMemo`. Otherwise each render makes a new timer.

## Remember this

clearTimeout, setTimeout, apply.

## Similar problems to practise

- [Throttle](/problems/js-throttle) (medium). Run regularly while the calls go on.
