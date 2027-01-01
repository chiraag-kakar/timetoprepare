---
tags: ["execution context", "call stack", "hoisting", "temporal dead zone"]
sources: [["MDN: the execution model", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model"]]
---

What happens when JavaScript runs a piece of code? If you know three terms, **execution context**, **hoisting** and **call stack**, you can answer almost every "What does this print?" question.

## Execution context
Whenever a function is called, the engine creates a new working area, the **execution context**. It contains the variables of this call, a connection to the surrounding scope, and the value of `this`. It is created in two phases:

1. **Preparation**: the engine goes through all declarations.
   - A `function` is stored completely.
   - A `var` gets the value `undefined`.
   - A `let` or `const` is noted, but may not be used yet.
2. **Execution**: the lines run from top to bottom, and values are assigned.

This preparation is called **hoisting**. Nothing is really moved upwards. The names are simply already known.

```
console.log(a);        // undefined
console.log(sum(2, 3)); // 5
// console.log(b);     // ReferenceError
var a = 1;
let b = 2;
function sum(x, y) {
  const r = x + y;
  return r;
}
var later = () => 7;   // hoisted as undefined
```

In the example, `a` is already known but still `undefined`. `sum` is stored completely, so it can be called before its line. `b` would cause an error, because it may not be used before its line.

## Call stack
Contexts lie on a pile. A call puts one on top, and `return` removes it. The function below then continues. If an error is thrown, it falls down through the pile until a `catch` catches it.

## What the engine sees, line by line
```
console.log(a);      // undefined
console.log(f());    // 1
console.log(b);      // ReferenceError
var a = 2;
let b = 3;
function f() { return 1; }
```
**First pass (preparation)**: `a` is created with undefined. `f` is created completely. `b` is created, but without a value: until its line, it must not be touched (**temporal dead zone**).
**Second pass (execution)**: line 1 finds undefined, line 2 the finished function, line 3 an entry that is still locked.

**How deep can the stack be?** In Chrome and Node, it is about 1 MB. A simple call needs around 100 bytes, so roughly 10,000 calls deep. A recursion over a list of 100,000 elements ends with "Maximum call stack size exceeded". Rewrite it as a loop with your own list, which lies in the much larger heap.

**The hidden trap**: `Math.max(...numbers)` puts **every** element on the stack as an argument. With 100 it works in the test, with 200,000 it crashes in production. `numbers.reduce((a, b) => Math.max(a, b), -Infinity)` has no such limit.

## Say it in the interview in three sentences
“Before a function runs, the engine creates all its names. Functions are complete, `var` is `undefined`, `let` and `const` are locked until their line. Then it runs from top to bottom.” With these sentences you can solve nearly every “what does this print?” question. Write two columns on paper, **name** and **value**, and go through the code line by line.

## Interview questions
**What is printed: undefined, a value, or an error?** Ask yourself two questions: how was the name declared, and has its line already run? `var` before its line: `undefined`. `function` before its line: works. `let` and `const` before their line: ReferenceError.

**What is the temporal dead zone?** The part from the beginning of the block to the line with `let` or `const`. In this part, the name exists, but access is an error. It protects you: with `var` you would silently get `undefined` and look for the error for a long time.

**What exactly overflows in a stack overflow?** The memory for the call stack. It has a fixed size, often enough for around ten thousand small calls. Recursion without an end puts more and more contexts on it until a `RangeError` occurs. A loop with your own array as a stack avoids this.

**What is the difference between "undefined" and "not defined"?** `undefined` is a value: the name exists, but nothing has been assigned. "Not defined" is a ReferenceError: nobody knows the name.

**Why can you not call an arrow function stored in a var too early?** Because the name is known with the value `undefined`. `undefined()` is a TypeError: not a function.
