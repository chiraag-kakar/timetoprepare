---
tags: ["lexical environment", "closure", "this", "bind", "stale closure"]
sources: [["MDN: closures", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures"]]
---

A **closure** is a function that remembers the variables of the place where it was written, even if the outer function has long been finished.

## The idea
```
function counter() {
  let n = 0;
  return () => ++n;
}
const next = counter();
next(); // 1
next(); // 2
```

`counter` has finished. Nevertheless, `n` is still alive, because the inner function still needs it. Think of a backpack: when a function is created, it packs the variables around it, and carries them with it. It carries the **variable itself**, not a copy of its value at that time.

To find a name, the engine first looks in the function itself, then in the function around it, and so on outwards. "Around" means where the code was **written** and not from where it was called.

## The memory that a closure holds
```
function setup() {
  const big = new Array(1_000_000).fill('x');   // about 8 MB
  const size = big.length;
  button.addEventListener('click', () => console.log(size));
  window.debug = () => big[0];
}
```
The click function only needs `size`. But all functions from **one** call of `setup` share the same surroundings. Because `debug` uses `big`, it lies there, and the click function keeps it alive, too, even after `window.debug = null`. If `setup` runs each time a page is opened, after 100 pages 800 MB are gone.

**What helps**: remove the listener when leaving the page (`AbortController` for many at once), and put large data into a function of its own.

**The old value in React.** The same thing, seen from the other side:
```
useEffect(() => {
  const t = setInterval(() => setCount(count + 1), 1000);
  return () => clearInterval(t);
}, []);                                  // stays at 1 for ever
```
The function was created once, and **its** `count` is always 0. With `setCount(c => c + 1)`, it asks for the current value and does not need its own.

## Who is `this`? Four questions in this order
1. Called with `new`? The new object.
2. With `call`, `apply` or `bind`? What was given.
3. As `x.f()`? `x`.
4. Otherwise: `undefined` in strict mode, or the global object.

An **arrow function** skips all four and takes the `this` of its surroundings. That is why it is good as a callback and wrong as a method.

## Interview questions
**What does this loop with var and setTimeout print? Name two solutions.**

```
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2

function once(fn) {
  let done = false, result;
  return function (...args) {
    if (!done) {
      done = true;
      result = fn.apply(this, args);
    }
    return result;
  };
}
```

With `var`, there is only **one** variable `i` for the entire loop. The three functions run after the loop, and by then `i` is 3. So: 3 3 3. Solution 1: `let`, because then each round gets its own variable. Solution 2: pass the value as an argument, `setTimeout(console.log, 0, i)`, or wrap it in a function.

**Write a function once(fn) that runs fn only the first time.** See the second part of the code. The variables `done` and `result` are in the backpack of the returned function. Nobody outside can reach them. With `apply(this, args)`, all arguments and `this` are passed on.

**What determines the value of this?** Not where the function was written, but **how it is called**:

- `obj.f()`: `this` is obj.
- `f()`: `undefined` in strict mode.
- `new F()`: the new object.
- `f.call(x)` or `f.bind(x)`: x.
- An **arrow function** has no `this` of its own. It takes the one from around it.

**Why does obj.method no longer work as a callback?** Because only the function is passed on, without the object. Write `() => obj.method()` or `obj.method.bind(obj)`.

**How can closures cause a memory leak?** An event listener or a timer that is never removed keeps everything in its backpack alive, for example a large list. Remove it when you no longer need it.

**What is a stale closure in React?** A function that was created in an earlier rendering still sees the state from that time. List the values in the dependencies, or use the form `setN(n => n + 1)`.
