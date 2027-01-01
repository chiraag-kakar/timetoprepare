## The problem

Write `singleFlight(load)`. It returns a function `get(key)`. If nobody is loading this key, it calls `load(key)`. If a load is already running, everybody gets **its** result. As soon as it has ended, well or badly, the next caller starts a new load.

## Examples

### Example 1

Three ask for a at 0, 5 and 10. It is loaded once, and all get the answer at 20. At 50 nothing is running any more, so it is loaded anew.

### Example 2

A failed load goes to everybody who waits. The next caller tries again.

[[try-first]]

## Understand it first

Ten colleagues want to know when the train leaves. One calls, and the others wait next to him. Nobody calls ten times.

## The limit that decides

“As soon as it has ended” means: this is not a cache, it only joins what happens at the same time.

## Start simple: brute force

[[cost n loads]]

“Look into the cache, otherwise load” has a gap. Between looking and storing lies the entire loading time. All who come during it find nothing and load, too.

```js
function singleFlight(load) {
  const cache = new Map();
  return async key => {
    if (!cache.has(key)) cache.set(key, await load(key));
    return cache.get(key);
  };
}
```

## The best way: the key idea

[[cost O(1) per call | O(running)]]

Store the **promise** at once, before the loading has ended. Whoever comes later finds it. When it has ended, remove it.

## The solution, step by step

1. Is a promise stored for this key? Return it.
1. Otherwise start the loading, and store the promise in the same step.
1. Remove it at the end, with `finally`.

## The full code

```js
function singleFlight(load) {
  const running = new Map();
  return key => {
    if (running.has(key)) return running.get(key);
    const job = Promise.resolve().then(() => load(key)).finally(() => running.delete(key));
    running.set(key, job);
    return job;
  };
}
```

## Walk through an example

At 0 the promise for a is stored. At 5 and 10 it is found. At 20 all three get A, and it is removed. At 50 a new load begins.

## Why it works, and what it costs

Between looking and storing there is no `await`. So nobody can come in between.

## What stays true at every step

The map contains exactly the loads that are running.

## Common mistakes

- `await` before storing.
- Keeping a failed promise. Then the key is broken for ever.

## An input that breaks a tempting shortcut

With `cache.set(key, await load(key))`, the callers at 5 and 10 find nothing: three loads for a. The right answer is **one**.

## What the interviewer asks next

- **Together with a cache?** First the cache, then this. So an expired popular key asks the database once.
- **On 50 servers?** Then at most 50 loads in place of 50,000. That is usually enough.

## Remember this

Put the promise into the map, not the value.

## Similar problems to practise

- [Memoize](/problems/js-memoize) (medium). Keep the result for ever.
- [TTL cache](/problems/ttl-cache) (medium). Keep it for a while.
