## The problem

Write a class `Barrier(n)`. `wait()` returns a promise. It ends when `n` calls have arrived. Then all n go on together, and the barrier is ready for the next round of n.

## Examples

### Example 1

Three arrive at 10, 30 and 20 ms. All go on at 30. In the second round the slowest needs until 50.

### Example 2

With n = 1 nobody waits. With n = 2 and a single participant, he waits for ever.

[[try-first]]

## Understand it first

A hiking group meets at each hut. Nobody goes on before the last one is there. At the next hut it begins anew.

## The limit that decides

“Again and again” makes the difference to `Promise.all`.

## Start simple: brute force

[[cost Waste]]

Asking “are we complete?” in a loop.

## The best way: the key idea

[[cost O(1) per call | O(n)]]

Collect those who wait. The n-th replaces the list by an empty one and wakes everybody from the old list.

## The solution, step by step

1. Join the list.
1. Are there fewer than n? Wait.
1. Otherwise: put an empty list in place, then wake all from the old one.

## The full code

```js
class Barrier {
  constructor(n) {
    this.n = n;
    this.round = [];
  }
  wait() {
    return new Promise(go => {
      this.round.push(go);
      if (this.round.length < this.n) return;
      const all = this.round;
      this.round = []; // ready for the next meeting
      all.forEach(f => f());
    });
  }
}
```

## Walk through an example

a at 10, c at 20: two wait. b at 30 is the third. New list, all three go on. Second round: c at 31, a at 35, b at 50.

## Why it works, and what it costs

Each round has its own list, so the rounds do not mix.

## What stays true at every step

Fewer than n are waiting at any time.

## Common mistakes

- A counter that is never set back. From the second round on nobody waits.
- Waking first and replacing afterwards. Whoever arrives again at once lands in the old list.

## An input that breaks a tempting shortcut

Without a new list, the second round begins with 3 entries. Everybody goes through at once: times 31, 35, 50. The right answer is **50, 50, 50**.

## What the interviewer asks next

- **One participant dies?** All others wait for ever. Add a time limit and report an error to everybody.
- **Where is it used?** Training a model on many GPUs: after each step all exchange their results.

## Remember this

The last one opens, and prepares the next round.

## Similar problems to practise

- [Semaphore](/problems/co-semaphore) (medium). A place instead of a meeting.
- [Promise.all](/problems/js-promise-all) (medium). One waits for many.
