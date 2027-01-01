---
tags: ["call stack", "microtask", "macrotask", "promise"]
sources: [["MDN: the event loop", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model"]]
---

JavaScript in the browser has only **one thread** for your code. Nevertheless it can wait for ten answers from the network, react to clicks, and run timers. The **event loop** makes this possible.

## The parts
- The **call stack**: what is running at the moment. Only one thing at a time.
- The **browser** in the background: it waits for the network and for timers.
- **Two queues** for finished work:
  - **Microtasks**: promises and everything after an `await`.
  - **Macrotasks** (tasks): timers, clicks, messages.

## The rule
1. Run the current task until the stack is empty.
2. Then run **all** microtasks, including new ones that are added on the way.
3. The browser may now draw the page.
4. Take **one** macrotask, and begin again at 1.

## Example
```
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
```

The output is **A, D, C, B**. A and D run directly. The promise is a microtask, so it runs next. The timer is a macrotask and comes last, even with a waiting time of 0.

## A page that freezes, and two repairs
```
button.onclick = () => {
  status.textContent = 'Working…';
  for (const row of rows) calculate(row);     // 100,000 rows, 2 seconds
};
```
"Working…" never appears. The browser only draws **between** two tasks, and this one takes 2 seconds.

**Repair 1: in pieces.**
```
for (let i = 0; i < rows.length; i++) {
  calculate(rows[i]);
  if (i % 500 === 499) await new Promise(r => setTimeout(r));   // 10 ms, then a break
}
```
Each `setTimeout` ends the task. The browser draws, accepts clicks and continues. But `await Promise.resolve()` would **not** help: this is a microtask, and all of them run before anything is drawn. An endless chain of microtasks freezes the page just like an endless loop.

**Repair 2: in a Web Worker.** The calculation gets its own thread. The price: data is copied. 100 MB takes about 100 ms, unless you hand over an `ArrayBuffer` completely.

**Measure**: tasks over 50 ms count as long. The developer tools mark them with a red corner. In operation, a `PerformanceObserver` for `longtask` reports them.

## Order exercise with await
```
async function f() { console.log(1); await null; console.log(2); }
console.log(3); f(); console.log(4);
setTimeout(() => console.log(5)); Promise.resolve().then(() => console.log(6));
```
Output: **3, 1, 4, 2, 6, 5**. Until the first `await`, an async function runs like any other. What follows becomes a microtask and lines up: 2 before 6, because it was added first. The timer comes last.

**When a worker does not help:** if the time is lost while waiting for the network, or while the browser calculates the layout. Measure first where it goes.

## Interview questions
**What does this print: a log, a setTimeout of 0, a resolved promise, another log?** First the two logs, then the promise, then the timer. The reason is above.

**Why does a long loop freeze the page?** Because it occupies the only thread. As long as it runs, no click can be processed, and nothing can be drawn. Divide the work into small pieces with pauses, or move it to a **Web Worker**, which has its own thread. As a rule, no task should take longer than 50 milliseconds.

**Explain async and await.** An `async` function runs normally until the first `await`. There it is paused and gives the thread back. When the promise is finished, the rest of the function goes into the microtask queue, and continues when the stack is empty. It looks like waiting, but nothing is blocked.

**Is JavaScript parallel?** Your code is not. Several things can be **in progress** at the same time, but only one runs at any moment. Workers are truly parallel.

**Promise.all or Promise.allSettled?** `all` fails as soon as one promise fails. `allSettled` waits for all and tells you for each whether it succeeded. Use `allSettled` when partial results are useful.
