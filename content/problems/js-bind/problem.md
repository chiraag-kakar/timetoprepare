## The problem

Write `bind(fn, self, ...first)` without using `bind`. It returns a function that calls `fn` with `this = self`. The arguments are first those given in advance, then those of the call. If the returned function is called with `new`, it makes an object of `fn`, and `self` is ignored.

## Examples

### Example 1

`b = bind(who, {n: 1}, "x")`. Then `b("y")` runs `who` with `this.n = 1` and the arguments x, y. This is also true when `b` is called as a method of another object.

### Example 2

A bound constructor can be used with `new`. Then the fixed `this` is ignored, but the first arguments stay.

[[try-first]]

## Understand it first

A method is a function without a memory of its object. If you hand it to a button, it forgets where it came from. `bind` gives it a note with the name of its owner.

## The limit that decides

The sentence about `new` separates people who have used `bind` from those who know it.

## Start simple: brute force

[[cost Wrong with new]]

An arrow function that remembers `fn`, `self` and the first arguments. In 99 of 100 cases this is enough. But an arrow function cannot be called with `new`.

```js
function bind(fn, self, ...first) {
  return (...rest) => fn.apply(self, [...first, ...rest]);
}
```

## The best way: the key idea

[[cost O(arguments) | O(arguments)]]

Return an ordinary function. Inside, `new.target` tells you whether it was called with `new`. If so, build an object with `fn` as the constructor. Otherwise call `fn` with the fixed `self`.

## The solution, step by step

1. Remember `fn`, `self` and the first arguments.
1. Called with `new`: `Reflect.construct(fn, all arguments)`.
1. Otherwise: `fn.apply(self, all arguments)`.

## The full code

```js
function bind(fn, self, ...first) {
  function bound(...rest) {
    const made = new.target !== undefined; // called with new?
    return made ? Reflect.construct(fn, [...first, ...rest]) : fn.apply(self, [...first, ...rest]);
  }
  return bound;
}
```

## Walk through an example

`b = bind(who, {n: 1}, "x")`, called as `o.f("z")`. The call would set `this = o`, but `bound` does not look at it. It uses `self`: n is 1.

## Why it works, and what it costs

The note is made once. Later calls cannot change it. So binding a bound function again has no effect on `this`.

## What stays true at every step

`self` and `first` never change after binding.

## Common mistakes

- `fn.call(self, first, rest)` hands over two lists in place of single arguments.
- Using `this` of the call.
- Forgetting `new`.

## An input that breaks a tempting shortcut

`bind(bind(who, {n: 1}), {n: 9})()`. One might expect 9. The right answer is **1**: the inner function already has its note.

## What the interviewer asks next

- **Why are class methods lost in React class components?** `onClick={this.save}` hands over the function alone. Bind it, or use an arrow function as a field.
- **How does `call` work without `apply` and `bind`?** Put the function on the object under a unique symbol, call it there, and delete it.

## Remember this

Remember the owner, join the arguments.

## Similar problems to practise

- [Curry](/problems/js-curry) (medium). Arguments in portions.
