## The problem

Write a class `Semaphore(n)`. `acquire()` returns a promise that ends when you get one of the n places. `release()` gives a place back. The one who has waited longest comes first. n may be 0.

## Examples

### Example 1

Two places; tasks with 30, 10, 10 and 10 ms. b ends at 10, c at 20, a and d at 30. Never more than two at the same time.

### Example 2

With n = 0, the first one waits until somebody calls `release`. So a semaphore can also be a signal.

[[try-first]]

## Understand it first

A car park with n places and a barrier. Whoever finds a place drives in. The others queue. When a car leaves, the first one in the queue gets its place.

## The limit that decides

n = 0 is allowed. It turns the semaphore into a signal.

## Start simple: brute force

[[cost Wrong]]

Counting alone is not enough: you must also know whom to wake.

## The best way: the key idea

[[cost O(1) per call | O(waiting)]]

Count the free places. When giving one back, first look at the queue. If somebody waits, he gets the place directly, and the number stays the same.

## The solution, step by step

1. `acquire`: a place is free? Count down. Otherwise join the queue.
1. `release`: somebody waits? Wake him. Otherwise count up.

## The full code

```js
class Semaphore {
  constructor(n) {
    this.free = n;
    this.waiting = [];
  }
  async acquire() {
    if (this.free > 0) { this.free--; return; }
    await new Promise(go => this.waiting.push(go));
  }
  release() {
    const next = this.waiting.shift();
    if (next) next();
    else this.free++;
  }
}
```

## Walk through an example

2 places. a and b enter, c and d wait. b leaves at 10: c enters. c leaves at 20: d enters.

## Why it works, and what it costs

Holders plus free places are always n.

## What stays true at every step

If somebody waits, no place is free.

## Common mistakes

- Counting up **and** waking somebody. Then there is one place too many.
- Calling `release` without `acquire`. The semaphore grows.

## An input that breaks a tempting shortcut

`release() { this.free++; next?.() }`: after the first release, free is 1 although c already has the place. Another task slips in, and three run at once. The right answer is **at most 2**.

## What the interviewer asks next

- **With a time limit for waiting?** Remove the waiting one from the queue when the time is over.
- **Where do you use it?** Connections to a database, calls to a service with a limit.

## Remember this

A lock with a number.

## Similar problems to practise

- [Mutex](/problems/co-mutex) (easy). The case n = 1.
- [Promise pool](/problems/js-promise-pool) (medium). The same limit for a list of tasks.
