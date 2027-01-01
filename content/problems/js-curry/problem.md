## The problem

Write `curry(fn)`. The returned function can be called with the arguments in any portions. As soon as there are as many as `fn` declares (`fn.length`), `fn` runs and its result is returned. Half-filled functions can be used several times.

## Examples

### Example 1

`sum(1)(2)(3)`, `sum(1, 2)(3)` and `sum(1, 2, 3)` all give 6.

### Example 2

`two = sum(1)(2)` can be used again and again: `two(3)` is 6, `two(10)` is 13.

[[try-first]]

## Understand it first

You fill in a form with three fields. You may hand it in only when all three are filled. Until then you get the form back, with your entries so far.

## The limit that decides

`fn.length` is the only way to know when to stop.

## Start simple: brute force

[[cost Fixed number]]

For exactly three arguments you can write `a => b => c => fn(a, b, c)`. This does not allow two at once.

## The best way: the key idea

[[cost O(arguments) | O(arguments)]]

The function knows how many arguments it needs: `fn.length`. Enough: call. Not enough: return a function that takes more and asks the same question again, with the longer list.

## The solution, step by step

1. `next(...args)`: enough arguments, so call `fn`.
1. Otherwise return a function.
1. It calls `next` with the old and the new arguments together.

## The full code

```js
function curry(fn) {
  return function next(...args) {
    if (args.length >= fn.length) return fn.apply(this, args);
    return (...more) => next.apply(this, [...args, ...more]);
  };
}
```

## Walk through an example

`s(1)(2, 3)`.
1. next(1): one of three. Returns a function.
1. It gets 2, 3 and calls next(1, 2, 3). Enough: 6.

## Why it works, and what it costs

Each portion makes a **new** list. So a half-filled function never changes, and you can use it again.

## What stays true at every step

`args` holds all arguments given on this way, and no others.

## Common mistakes

- One shared list with `push`. The second use of a half-filled function then begins with too many arguments.
- `fn.length` does not count `...rest` or arguments with a default value.
- Losing `this`.

## An input that breaks a tempting shortcut

`two = s(1)(2)`, then `two(3)` and `two(10)`. With a shared list, the second call sees 1, 2, 3, 10 and returns 6. The right answer is **13**.

## What the interviewer asks next

- **Placeholders, as in lodash?** `f(_, 2)(1)`. Fill the gaps first, then add.
- **What is it good for?** Small prepared functions for `map` and `filter`. In everyday code, an arrow function is often clearer.

## Remember this

Enough? Call. Otherwise wait with a longer list.

## Similar problems to practise

- [Function bind](/problems/js-bind) (medium). Fix some arguments in advance.
