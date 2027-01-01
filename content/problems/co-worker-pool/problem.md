## The problem

Write a class `WorkerPool(n)`.

- `submit(task)`: `task` is a function that returns a promise. At most n run at the same time. It returns a promise for the result of this task.
- `stop()`: from now on, `submit` fails with the error `closed`. The promise of `stop` ends when everything that was accepted is finished.

A failed task must not disturb the others.

## Examples

### Example 1

Two workers and four tasks; b fails. At 5 ms the pool is told to stop. It still finishes all four, and `stop()` ends at 40.

### Example 2

A task after `stop()` is refused. An empty pool stops at once.

[[try-first]]

## Understand it first

A bank at closing time. The door is locked. Whoever is already inside is still served. Then the staff go home.

## The limit that decides

“Everything that was accepted” is a promise to the callers. It decides about the whole structure.

## Start simple: brute force

[[cost Loses work]]

Ending the program directly. Half-finished orders are lost, and nobody knows which.

## The best way: the key idea

[[cost O(1) per task | O(waiting)]]

Three facts decide: is a worker free, does a task wait, is the door locked? After each task, take the next. And if nothing runs or waits any more, tell those who wait for the end.

## The solution, step by step

1. `submit`: locked? Refuse. Otherwise join the queue and try to begin.
1. `next`: a free worker and a task? Run it, and hand over the result or the error.
1. Afterwards: free the worker, take the next task, and check for the end.
1. `stop`: lock, and wait for the end.

## The full code

```js
class WorkerPool {
  constructor(n) {
    this.free = n;
    this.queue = [];
    this.running = 0;
    this.closed = false;
    this.empty = [];
  }
  submit(task) {
    if (this.closed) return Promise.reject(new Error('closed'));
    return new Promise((ok, no) => {
      this.queue.push([task, ok, no]);
      this.next();
    });
  }
  async next() {
    if (!this.free || !this.queue.length) return;
    const [task, ok, no] = this.queue.shift();
    this.free--;
    this.running++;
    try { ok(await task()); } catch (e) { no(e); }
    this.free++;
    this.running--;
    this.next();
    if (!this.running && !this.queue.length) this.empty.splice(0).forEach(f => f());
  }
  stop() {
    this.closed = true;
    if (!this.running && !this.queue.length) return Promise.resolve();
    return new Promise(go => this.empty.push(go));
  }
}
```

## Walk through an example

a (30) and b (10) begin. At 5: locked. At 10 b fails and c begins. At 20 d begins. At 40 all is done.

## Why it works, and what it costs

Each accepted task is started exactly once, because it leaves the queue at that moment.

## What stays true at every step

Free workers plus running tasks are always n.

## Common mistakes

- Checking for the end **before** the next task begins.
- An error in a task that kills the worker. The pool gets smaller with each error.
- `stop` that waits for ever on an empty pool.

## An input that breaks a tempting shortcut

Without `try`, the error of b ends this worker, and c and d wait for a until 30. The right answer is **40** for the end, with d finished at 40.

## What the interviewer asks next

- **What if a task never ends?** Give `stop` a time limit, then cancel with an AbortSignal and report what was lost.
- **In Kubernetes?** This is the reaction to SIGTERM, with 30 seconds by default. See [graceful shutdown](/lessons/graceful-shutdown).

## Remember this

Lock the door, serve those inside, go home.

## Similar problems to practise

- [Promise pool](/problems/js-promise-pool) (medium). The list is known from the start.
- [Bounded queue](/problems/co-bounded-queue) (medium). Add a limit for those who wait.
