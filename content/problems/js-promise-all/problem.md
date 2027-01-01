## The problem

Write `promiseAll(items)` without using `Promise.all`. It returns a promise.

- It resolves with a list of all results, in the order of the input.
- It fails as soon as one of them fails, with the same error.
- Items may be ordinary values. An empty list resolves with an empty list.

## Examples

### Example 1

`[300 ms: a, 100 ms: b, the value c]` gives `[a, b, c]` after 300 ms. The order is that of the input.

### Example 2

One promise fails after 50 ms. The result fails at 50 ms, without waiting for the other one.

[[try-first]]

## Understand it first

You send five friends to five shops. They come back in any order. Each puts the shopping on the place with his number. When nobody is missing, you can cook.

## The limit that decides

“In the order of the input” is the small sentence that most first versions break.

## Start simple: brute force

[[cost Too slow]]

`for … await` is right about the values. The promises are usually already running, so it is often not even slower. But if the second fails while you wait for the first, you learn about it too late, and the error counts as not handled.

```js
async function promiseAll(items) {
  const out = [];
  for (const item of items) out.push(await item);
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Start to listen to all at the same time. Store each result under its **index**. Count down. At zero everything is there. An error goes directly to `reject`. Only the first call of `resolve` or `reject` counts, so you need no extra flag.

## The solution, step by step

1. Copy the input into a list, since it may be any iterable.
1. Empty: resolve at once.
1. For each item: `Promise.resolve(item)` turns values into promises.
1. Store under `i`, count down, resolve at 0.
1. Pass `reject` as the second function.

## The full code

```js
function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const list = [...items], out = new Array(list.length);
    let open = list.length;
    if (!open) resolve(out);
    list.forEach((item, i) => {
      Promise.resolve(item).then(value => {
        out[i] = value;
        if (--open === 0) resolve(out);
      }, reject);
    });
  });
}
```

## Walk through an example

Results: a after 300, b after 100, c at once.
1. c: place 2, open 2.
1. b: place 1, open 1.
1. a: place 0, open 0. Resolve with [a, b, c].

## Why it works, and what it costs

Every item is listened to exactly once. The time is that of the slowest.

## What stays true at every step

`open` is the number of items that have not finished successfully.

## Common mistakes

- `out.push(value)`. Then the order is that of arrival.
- `out.length === n` as the end. Writing to the last index already sets the length.
- Forgetting the empty list: the promise then never ends.

## An input that breaks a tempting shortcut

`[slow a, fast b]` with `out.length === list.length` as the end. When b arrives first, `out[1] = b` makes the length 2, and you resolve with a hole. The right answer is **[a, b]**.

## What the interviewer asks next

- **`allSettled`?** Catch each error and store `{status, reason}`. Never reject.
- **`any`?** Turn it around: resolve at the first success, collect the errors.
- **Are the others stopped after an error?** No. A promise cannot be cancelled. Use an AbortController for that.

## Remember this

Index for the order, counter for the end.

## Similar problems to practise

- [Promise pool](/problems/js-promise-pool) (medium). Not all at once.
- [Retry with backoff](/problems/js-retry) (medium). Try again in place of failing.
