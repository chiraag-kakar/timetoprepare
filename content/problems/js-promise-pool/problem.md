## The problem

`tasks` is a list of functions. Each starts some work and returns a promise. Write `promisePool(tasks, limit)`. It runs all tasks, but never more than `limit` at the same time. It returns the results in the order of the tasks. If a task fails, the whole thing fails with its error.

## Examples

### Example 1

Four tasks with 100, 300, 100 and 100 ms, two at a time. Everything is finished after 300 ms, and the results are in order.

### Example 2

The limit is larger than the number of tasks: all run at once.

[[try-first]]

## Understand it first

A supermarket with two tills and one queue. Whoever is free calls the next person. Nobody waits for the other till to be free as well.

## The limit that decides

The tasks are functions. That is the only reason why you can decide when they begin.

## Start simple: brute force

[[cost Too slow or too much]]

Groups of two: 100 and 300 ms, then 100 and 100 ms. The fast till waits for the slow one: 400 ms in place of 300.

```js
async function promisePool(tasks, limit) {
  const out = [];
  for (let i = 0; i < tasks.length; i += limit)
    out.push(...await Promise.all(tasks.slice(i, i + limit).map(t => t())));
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Start `limit` workers. Each one takes the next number from a shared counter, does the task, and comes back. JavaScript has only one thread, so `next++` is never disturbed.

## The solution, step by step

1. `next = 0`, and a list for the results.
1. A worker: while tasks are left, take `i = next++` and store the result under i.
1. Start min(limit, number of tasks) workers.
1. Wait for all of them.

## The full code

```js
async function promisePool(tasks, limit) {
  const out = new Array(tasks.length);
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const i = next++;
      out[i] = await tasks[i]();
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return out;
}
```

## Walk through an example

100 a, 300 b, 100 c, 100 d, two workers.
1. Worker 1: a until 100, c until 200, d until 300.
1. Worker 2: b until 300.
1. Finished at 300.

## Why it works, and what it costs

There are never more workers than the limit, and each has one task at a time.

## What stays true at every step

Every task below `next` was taken by exactly one worker.

## Common mistakes

- Getting a list of promises in place of functions. Then all of them already run.
- Storing with `push`.
- Reading `next` before and after an `await`.

## An input that breaks a tempting shortcut

Tasks with 100, 300, 100, 100 ms. Groups of two need 400 ms. The right answer is **300**.

## What the interviewer asks next

- **One failure should not stop the others?** Catch inside of the worker and store the error.
- **A limit per second in place of at the same time?** That is a rate limiter: a token bucket.
- **Across ten servers?** The counter moves into a queue or a database.

## Remember this

Some workers, one counter.

## Similar problems to practise

- [Promise.all](/problems/js-promise-all) (medium). Without a limit.
- [Retry with backoff](/problems/js-retry) (medium). What to do when a task fails.
