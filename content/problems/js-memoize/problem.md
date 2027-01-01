## The problem

Write `memoize(fn)`. It returns a function with the same results. If it is called again with the same arguments in the same order, `fn` does not run again. “The same” means: equal as keys of a `Map`, so objects are compared by identity. Any number of arguments is possible, and the result may be `undefined`.

## Examples

### Example 1

`f(1, 2)` twice: calculated once. `f(2, 1)` is a new question.

### Example 2

A function that returns `undefined` is also calculated only once. Two different objects count as different arguments.

[[try-first]]

## Understand it first

A clerk writes each answer on a card. Next time he looks at the card. The question is: what stands on the card as the title? It must be different for different questions.

## The limit that decides

“Any number of arguments” and “undefined is possible” break most short versions.

## Start simple: brute force

[[cost O(size of the arguments) per call]]

`JSON.stringify(args)` as a key is quick to write. But it is slow for large objects, fails on circles, drops functions, and makes `NaN` and `null` equal.

```js
function memoize(fn) {
  const cache = {};
  return (...args) => cache[JSON.stringify(args)] ??= fn(...args);
}
```

## The best way: the key idea

[[cost O(number of arguments) per call | O(results)]]

Use a tree of maps. The first argument chooses a branch, the second a branch below it, and so on. At the end stands the result, under a key that no argument can have: a symbol.

## The solution, step by step

1. Begin at the root.
1. For each argument, go to its branch or make it.
1. If there is no result here, calculate and store it.
1. Return it.

## The full code

```js
function memoize(fn) {
  const root = new Map(), RESULT = Symbol('result');
  return function (...args) {
    let node = root;
    for (const arg of args) {
      if (!node.has(arg)) node.set(arg, new Map());
      node = node.get(arg);
    }
    if (!node.has(RESULT)) node.set(RESULT, fn.apply(this, args));
    return node.get(RESULT);
  };
}
```

## Walk through an example

`f(1, 2)`: root → 1 → 2 → store 3. `f(1)` would end at root → 1, where no result is stored yet. So `f(1)` and `f(1, 2)` are not confused.

## Why it works, and what it costs

A call costs one step for each argument. Objects are keys by identity, without looking inside.

## What stays true at every step

Each path in the tree belongs to exactly one list of arguments.

## Common mistakes

- Testing for a stored result with `if (value)`. Results like 0 or undefined are then calculated again.
- `args.join()` as the key: `("a,b")` and `("a", "b")` become equal.
- Memory without a limit.

## An input that breaks a tempting shortcut

`y(1)` and `y("1")`. With an object as cache and `String(x)` as key, both are the same. The right answers are **number** and **string**.

## What the interviewer asks next

- **Limit the memory.** Combine it with an LRU cache.
- **Functions that return promises?** Store the promise itself. Then two calls at the same time share one request. Remove it if it fails.
- **When must you not memoize?** When the function depends on time, chance or a changing object.

## Remember this

The key decides. Everything else is easy.

## Similar problems to practise

- [Deep clone](/problems/js-deep-clone) (medium). A map from object to result again.
- [LRU Cache](/problems/lru-cache) (medium). Limit the memory.
