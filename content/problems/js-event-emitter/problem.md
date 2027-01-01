## The problem

Write a class `EventEmitter`.

- `on(name, fn)` adds a listener and returns a function that removes it.
- `off(name, fn)` removes it, also if it was added with `once`.
- `once(name, fn)` listens to a single event.
- `emit(name, ...args)` calls all listeners of this name in order and returns whether there was one.

## Examples

### Example 1

Two listeners for x. After one has left, only the other is called.

### Example 2

A `once` listener is called for the first event only. It can be removed before that, with the original function.

[[try-first]]

## Understand it first

A newspaper has subscribers. New issue: everybody on the list gets it. The difficult moment is when somebody cancels while the issues are being handed out.

## The limit that decides

“Returns a function that removes it” makes cleaning up easy. Forgotten listeners are a common memory leak.

## Start simple: brute force

[[cost O(n) per event | O(n)]]

One list with pairs of name and function works, but each event then searches everything.

## The best way: the key idea

[[cost O(listeners) per event | O(n)]]

Use a map from name to a list of functions. `once` is an ordinary listener that removes itself and then calls the original. So that `off` finds it, the wrapper remembers the original function. And `emit` walks over a **copy** of the list.

## The solution, step by step

1. `on`: make the list if needed, add, return a function to leave.
1. `off`: find the function or its wrapper, remove one.
1. `once`: wrap, mark, add.
1. `emit`: copy the list, call each.

## The full code

```js
class EventEmitter {
  constructor() {
    this.listeners = new Map();
  }
  on(name, fn) {
    if (!this.listeners.has(name)) this.listeners.set(name, []);
    this.listeners.get(name).push(fn);
    return () => this.off(name, fn);
  }
  off(name, fn) {
    const list = this.listeners.get(name) || [];
    const i = list.findIndex(f => f === fn || f.original === fn);
    if (i >= 0) list.splice(i, 1);
  }
  once(name, fn) {
    const wrapped = (...args) => {
      this.off(name, fn);
      fn(...args);
    };
    wrapped.original = fn;
    return this.on(name, wrapped);
  }
  emit(name, ...args) {
    const list = [...(this.listeners.get(name) || [])]; // a copy: someone may leave
    for (const fn of list) fn(...args);
    return list.length > 0;
  }
}
```

## Walk through an example

Listeners a and b, and a removes itself when called.
1. emit: the copy is [a, b]. a runs and leaves. b runs, because the copy still has it.
1. The next emit calls only b.

## Why it works, and what it costs

Each event costs as much as it has listeners.

## What stays true at every step

The list holds the listeners in the order in which they came.

## Common mistakes

- Walking over the real list. When a leaves, b moves to its place and is skipped.
- `once` that cannot be removed.
- One listener throws an error, and the others are never called. Decide what you want.

## An input that breaks a tempting shortcut

a removes itself during `emit`. With `for (i…)` over the real list, b is skipped in the first event. The right answer is **a, b, b**.

## What the interviewer asks next

- **What if a listener fails?** Catch the error for each one and report it, so that the others still run.
- **Listeners for all events?** A special name `*`.
- **Between servers?** Then it is publish and subscribe with a broker. Now you need answers about lost and repeated messages.

## Remember this

Emit over a copy.

## Similar problems to practise

- [Memoize](/problems/js-memoize) (medium). Another function that remembers.
- [Design Hit Counter](https://leetcode.com/problems/design-hit-counter/) (medium). A small class with a clear interface.
