## The problem

Write a class `Mutex` with `lock()`, `unlock()` and `run(task)`. `lock()` returns a promise that ends when you hold the lock. Whoever waits longest gets it next. `run` takes the lock, waits for the task, and always opens the lock again, also after an error.

## Examples

### Example 1

The account holds 100. A takes 80, B wants 80, C takes 20. With the lock: A ok, B no, C ok.

### Example 2

A task that throws an error must still open the lock.

[[try-first]]

## Understand it first

JavaScript has one thread, so why a lock? Because every `await` is a door through which others come in. Read the balance, wait for the network, write the balance: in between somebody else has read the old value.

## The limit that decides

One thread does not protect you. Every `await` is a place at which others run.

## Start simple: brute force

[[cost Wrong]]

A flag and “try again in 10 ms” wastes time, and who comes first is a matter of luck.

## The best way: the key idea

[[cost O(1) per call | O(waiting)]]

Keep a list of the waiting ones: the functions that end their promises. When unlocking, call the first one. The lock is **handed over** without ever being open in between, so nobody can push in.

## The solution, step by step

1. `lock`: free? Take it. Otherwise join the list.
1. `unlock`: somebody waits? Call him and leave the lock closed. Otherwise open it.
1. `run`: lock, `try` the task, unlock in `finally`.

## The full code

```js
class Mutex {
  constructor() {
    this.locked = false;
    this.waiting = [];
  }
  async lock() {
    if (!this.locked) { this.locked = true; return; }
    await new Promise(go => this.waiting.push(go));
  }
  unlock() {
    const next = this.waiting.shift();
    if (next) next(); // the lock stays closed, it only changes hands
    else this.locked = false;
  }
  async run(task) {
    await this.lock();
    try { return await task(); } finally { this.unlock(); }
  }
}
```

## Walk through an example

A locks. B and C join the list. A is done at 10 and hands over to B, who sees 20 and refuses. At 20 it is C’s turn.

## Why it works, and what it costs

At each moment either nobody holds the lock, or exactly one.

## What stays true at every step

If `waiting` is not empty, the lock is closed.

## Common mistakes

- Opening the lock first and then calling the next one. A newcomer can slip in.
- No `finally`. After one error everybody waits for ever.
- Forgetting `await` in `return await task()`. The lock then opens before the task has finished.

## An input that breaks a tempting shortcut

`return task()` without `await`. The lock opens at once, A and B both read 100, and 160 are paid out. The right answer is **A ok, B no, C ok**.

## What the interviewer asks next

- **On two servers?** This lock lives in one process. Use the database, or a lock with a number. See [leases](/lessons/distributed-locks-leases-and-fencing-tokens).
- **What if somebody calls lock twice?** He waits for himself. That is a deadlock.

## Remember this

Hand over, do not open.

## Similar problems to practise

- [Semaphore](/problems/co-semaphore) (medium). More than one at a time.
