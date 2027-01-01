## The problem

Write a class `BoundedQueue(size)`. `put(x)` returns a promise that ends when x is in the queue. If it is full, it waits. `take()` returns a promise for the oldest value. If the queue is empty, it waits. The order is always kept: first in, first out.

## Examples

### Example 1

Two places. 1 and 2 go in at once. 3 waits until somebody takes 1 at 10 ms, and 4 until 20 ms.

### Example 2

Two people wait at an empty queue. The one who came first gets the first value.

[[try-first]]

## Understand it first

A kitchen and a counter with two places. If the counter is full, the cook waits. If it is empty, the waiter waits. This is **back-pressure**: the fast side is slowed down by the slow one, and nothing piles up.

## The limit that decides

The limit is the point: without it this would be an ordinary array.

## Start simple: brute force

[[cost Wrong]]

An array without a limit works until the consumer is slower. Then the memory fills up.

## The best way: the key idea

[[cost O(1) per call | O(size + waiting)]]

Three lists: values, waiting putters with their value, and waiting takers. Whoever makes something possible wakes the one who waited for it.

## The solution, step by step

1. `put`: a taker waits? Give him the value. Is there room? Add it. Otherwise wait with the value.
1. `take`: empty? Wait. Otherwise take the oldest. Then let the first waiting putter move in.

## The full code

```js
class BoundedQueue {
  constructor(size) {
    this.size = size;
    this.items = [];
    this.putters = [];
    this.takers = [];
  }
  async put(x) {
    const taker = this.takers.shift();
    if (taker) return taker(x); // hand it over directly
    if (this.items.length < this.size) { this.items.push(x); return; }
    await new Promise(go => this.putters.push([x, go]));
  }
  async take() {
    if (!this.items.length) return new Promise(go => this.takers.push(go));
    const x = this.items.shift(), next = this.putters.shift();
    if (next) { this.items.push(next[0]); next[1](); }
    return x;
  }
}
```

## Walk through an example

Size 2. 1 and 2 are in, 3 waits. At 10, 1 is taken. 3 moves in, and its `put` ends.

## Why it works, and what it costs

Takers wait only if the queue is empty, putters only if it is full. So never both at the same time.

## What stays true at every step

If a putter waits, the queue is full. If a taker waits, it is empty.

## Common mistakes

- After `take`, forgetting to let a waiting putter in. He waits for ever.
- A new value that overtakes a waiting one.

## An input that breaks a tempting shortcut

`take` removes a value but wakes nobody. 3 never goes in, and the program stands still after “got 2”. The right answer is **four values**.

## What the interviewer asks next

- **How do you end it?** Put in one end mark for each consumer.
- **With real threads?** A lock and two conditions, and `while` around each wait. See [eight concurrency problems](/lessons/eight-concurrency-problems).

## Remember this

Whoever makes room wakes the one who waited for room.

## Similar problems to practise

- [Semaphore](/problems/co-semaphore) (medium). It can also be built with two semaphores.
- [Design Circular Queue](/problems/design-circular-queue) (medium). The same limit, without waiting.
