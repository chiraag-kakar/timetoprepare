---
tags: ["closures", "promises", "timers", "this"]
sources: [["MDN: closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"], ["MDN: Promise.all", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all"], ["MDN: structuredClone", "https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone"]]
---

“Write `debounce`.” It is six lines. But these six lines ask about closures, timers, `this` and arguments at once. This is why this kind of round is so popular: short to write, and every gap shows.

## The five ideas behind almost all tasks

**1. A closure keeps a variable alive.** The inner function remembers what the outer one had.

```
function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) { done = true; result = fn.apply(this, args); }
    return result;
  };
}
```

`done` belongs to this one function. Nobody outside can change it.

**2. `this` depends on the call.** If you wrap a method, hand on `this` with `fn.apply(this, args)`. An arrow function has no own `this`, so the returned function must be a normal one.

**3. Timers only promise “not before”.** `setTimeout(f, 100)` means: after at least 100 ms, when the thread is free.

**4. A promise is settled once.** In `Promise.all`, count the results. Store each under its **index**, because they arrive in any order.

**5. Know the types.** `typeof null` is `'object'`. An array is an object, too. `NaN` is not equal to itself.

## Debounce or throttle?

| | Debounce | Throttle |
|---|---|---|
| Runs | after a pause | at most once per interval |
| Good for | search while typing, saving a draft | scrolling, resizing, games |
| Ten events in one second, 300 ms | 1 call, at the end | 4 calls |

**Trace of debounce with 300 ms.** Typing at 0, 100 and 200 ms. At 0 a timer for 300 starts. At 100 it is removed, a new one for 400 starts. At 200 again, for 500. Nothing more comes. At 500 the function runs **once**, with the last arguments.

## How to work in the round
1. Write the call first: `const search = debounce(load, 300)`. Ask about the arguments and the return value.
2. Write the version for the simple case and run it.
3. Say the special cases aloud: an empty list, a value that is no promise, an error, a second call at the same time.
4. Offer one extension: `cancel()`, a limit for the memory of `memoize`.

**When not to write it yourself:** in real work. Use a tested library, or the platform: `structuredClone` copies deeply, `AbortController` cancels, `Array.prototype.flat` flattens. Say this at the end. It shows judgement.

## Common mistakes
- Losing `this` or the arguments in the wrapper.
- `Promise.all` that never ends for an empty list.
- A deep copy that runs forever on an object that contains itself. Keep a map from original to copy.
- `memoize` with `JSON.stringify` as key: `{a: 1, b: 2}` and `{b: 2, a: 1}` become different, and functions disappear.
- Comparing with `==`.

## Interview questions
**What is the difference between debounce and throttle?** Debounce waits for silence and then runs once. Throttle runs regularly, at most once per interval. Search while typing: debounce. Position while scrolling: throttle.

**Why does your Promise.all store results by index?** The promises finish in any order, but the result must have the order of the input. With `push` the fastest answer would come first.

**What is missing in your deep copy?** Dates, maps, sets, functions, prototypes, and objects that contain themselves. I would handle circles with a WeakMap and for real code use `structuredClone`, which cannot copy functions.

**How do you limit to three requests at the same time?** Keep an index into the list and start three workers. Each takes the next task when its last one is finished. All stop when the list is empty. The order of the results is kept by index.
