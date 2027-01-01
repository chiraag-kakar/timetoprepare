---
tags: ["microtask", "then chain", "async function", "error propagation", "concurrency limit"]
sources: [["MDN: using promises", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises"]]
---

A **promise** stands for a result that does not exist yet. It is like the buzzer you get in some restaurants: you do not have your food yet, but you have something that will tell you when it is ready.

## The three states
A promise is **pending**, then either **fulfilled** with a value or **rejected** with an error. After that, it never changes. Whoever asks later still gets the result.

`then` registers a function for later, and returns a **new** promise. So you can build chains:

- If your function returns a value, this is the result of the new promise.
- If it returns a promise, the chain waits for it.
- If it throws an error, the new promise is rejected. The error falls through the chain to the next `catch`.

The most common mistake: forgetting `return` in a `then`. The chain then continues without waiting.

`async` and `await` are a more readable way of writing the same thing. At each `await`, the function pauses and gives the thread back. When the value is there, it continues. A rejected promise becomes a normal error, which `try` can catch.

## Three errors that you find in every project
**1. The forgotten `await`.**
```
try { save(order); } catch (e) { report(e); }      // never catches anything
```
`save` returns a promise immediately, and `try` is over. The error arrives later as an "unhandled rejection", and Node ends the whole program because of it. With `await save(order)` it is caught.

**2. One after the other without need.**
```
for (const id of ids) out.push(await load(id));    // 20 · 100 ms = 2 seconds
const out = await Promise.all(ids.map(load));      // about 100 ms
```
But with 10,000 ids, the second line starts 10,000 requests at once and brings the other side down. So set a limit, for example 10.

**3. `Promise.all` forgets the others.** Three payments run at the same time, the second one fails. You immediately get the error, but the first and the third **continue** and may succeed. Whoever then says "everything failed" is wrong. `Promise.allSettled` waits for all and tells you what became of each one.

| | ends when | gives |
|---|---|---|
| `all` | all good, or first error | values or an error |
| `allSettled` | all finished | a list with the state of each |
| `race` | first one finished, good or bad | its result |
| `any` | first **good** one | its value |

## Interview questions
**Write Promise.all without using it.**

```
function all(items) {
  return new Promise((resolve, reject) => {
    const list = [...items], out = new Array(list.length);
    let left = list.length;
    if (left === 0) return resolve(out);
    list.forEach((p, i) => {
      Promise.resolve(p).then(v => {
        out[i] = v;               // keep the order of the input
        if (--left === 0) resolve(out);
      }, reject);                 // the first failure decides
    });
  });
}
```

Important points: an empty list is fulfilled at once. The results keep the order of the input, and not the order in which they finish. `left` counts how many are missing. The first error rejects the whole thing. `Promise.resolve(p)` also accepts normal values.

**What is the difference between return await and return in a try block?** With `return promise`, the function is left before the promise fails. Your `catch` never sees the error. With `return await promise`, it waits inside the `try`, and the error is caught.

**Run 1,000 requests, but never more than 10 at the same time.** Start ten workers. Each one takes the next number from a common counter, waits for its request, and repeats this until nothing is left:

```
let next = 0;
async function worker() {
  while (next < jobs.length) {
    const i = next++;
    results[i] = await jobs[i]();
  }
}
await Promise.all(Array.from({ length: 10 }, worker));
```

This is safe, because JavaScript has only one thread and `next++` cannot be interrupted.

**Await in a loop or Promise.all?** `await` in a loop runs one after the other. If the tasks do not depend on each other, start all of them and then wait together.

**Can you cancel a promise?** No. You give the work itself an `AbortSignal`, for example `fetch(url, { signal })`. `Promise.race` with a time limit only stops the waiting, and the work continues.

**What happens if nobody catches an error?** The browser reports it in the console. Node ends the program by default.
