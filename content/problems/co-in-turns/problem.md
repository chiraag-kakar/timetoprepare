## The problem

Write `inTurns(texts, times, print)`. For each text there is one worker. All of them run at the same time, but they must call `print` in turns: first text, second, third, then the first again, `times` rounds in all. `print` returns a promise. The next may begin only when it has ended.

## Examples

### Example 1

Three workers, two rounds. A needs 30 ms, B 1 ms and C 10 ms. Still A B C A B C.

### Example 2

A single worker wakes himself.

[[try-first]]

## Understand it first

A relay race. Nobody looks at the clock. Each waits until the baton is in his hand, runs, and hands it on.

## The limit that decides

`print` takes time. Without waiting for it, the order of the output would be wrong although the order of the calls is right.

## Start simple: brute force

[[cost O(waste)]]

Asking “is it my turn?” in a loop blocks the only thread, or wastes time with pauses.

## The best way: the key idea

[[cost O(1) per turn | O(workers)]]

Each worker has his own signal. At the beginning only the first is given. After printing, each gives the signal of the next one.

## The solution, step by step

1. Make one signal for each worker.
1. Each worker waits for his signal and makes a **new** one for the next round.
1. He prints, waits for the end, and wakes the next.
1. Give the first signal.

## The full code

```js
async function inTurns(texts, times, print) {
  const n = texts.length, signal = [], open = [];
  const renew = i => signal[i] = new Promise(go => open[i] = go);
  for (let i = 0; i < n; i++) renew(i);
  const worker = async i => {
    for (let k = 0; k < times; k++) {
      await signal[i];
      renew(i);
      await print(texts[i]);
      open[(i + 1) % n]();
    }
  };
  const all = texts.map((_, i) => worker(i));
  if (n) open[0]();
  await Promise.all(all);
}
```

## Walk through an example

The signal of A is given. A prints for 30 ms and wakes B. B wakes C. C wakes A, whose new signal was made in time.

## Why it works, and what it costs

There is exactly one baton. So at most one prints.

## What stays true at every step

At most one signal is open at any time.

## Common mistakes

- Using the same promise twice. It stays fulfilled, and the worker no longer waits.
- Renewing the signal only after printing. With one worker the wake-up call is lost.

## An input that breaks a tempting shortcut

One worker, three rounds. If you renew after waking the next, you throw away your own call, and it stops after “x”. The right answer is **xxx**.

## What the interviewer asks next

- **With threads?** One semaphore for each worker, the first with 1, the others with 0.
- **Why not simply one loop?** In real code, exactly that. This is an exercise about waking.

## Remember this

One signal for each, and hand it on.

## Similar problems to practise

- [Semaphore](/problems/co-semaphore) (medium). One semaphore per worker does the same.
