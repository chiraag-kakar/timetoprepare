---
tags: ["big O", "time", "memory", "amortised"]
sources: [["Python wiki: time complexity of the built-in types", "https://wiki.python.org/moin/TimeComplexity"], ["Big-O cheat sheet", "https://www.bigocheatsheet.com/"]]
---

Ann looks for a name in a list of a million people. Her program needs one second. Ben's program needs three days. Both are right. The difference is not the computer, it is the **number of steps**.

**Big O** says how the number of steps grows when the input grows. It ignores constant factors, because they do not decide whether a program needs a second or a day.

## Steps, in numbers
A normal computer does roughly 100 million simple steps in a second. With this one number you can judge every idea:

| Steps | n = 1,000 | n = 100,000 | n = 1,000,000 |
|---|---|---|---|
| log n | 10 | 17 | 20 |
| n | 1,000 | 100,000 | 1 million |
| n log n | 10,000 | 1.7 million | 20 million |
| n² | 1 million | 10 billion: 100 seconds | 1 trillion: 3 hours |
| 2ⁿ | hopeless | hopeless | hopeless |

So with n = 100,000, two nested loops are too slow, and sorting is fine. That is why the limits stand in the problem. **Read them first.**

## How to count
1. **One after the other: add.** A loop over n, then another loop over n: n + n, which is O(n).
2. **One inside the other: multiply.** For each of n people, look at m tickets: O(n · m). Do not write n² when the sizes differ.
3. **Halving: log n.** A million can be halved only 20 times.
4. **Calls that call themselves: count the calls, times the work in each.** Two calls per step and n steps deep: 2ⁿ.

## The traps
**Hidden loops.** These lines look like one step but walk over the data: `list.includes(x)`, `text + letter` in some languages, `array.slice()`, `list.pop(0)` in Python. Inside a loop they make O(n²).

```
for (const x of a)
  if (b.includes(x)) count++;      // n · m steps

const inB = new Set(b);            // m steps, once
for (const x of a)
  if (inB.has(x)) count++;         // n steps
```

With 100,000 values in both lists, the first version needs up to 10 billion steps. The second needs 200,000.

**A loop in a loop is not always n².** In a sliding window, the inner loop moves the left border. The border only moves forward, n times in total. So both loops together make at most 2n steps.

## Amortised: expensive, but rarely
An array that grows is copied to a place of double size when it is full. Adding 1,000,000 values costs copies of 1 + 2 + 4 + … + 524,288, together 1,048,575. That is about one extra step per value. We say: **amortised O(1)**. A single call can still take long. This matters for a system that must always answer quickly.

## Memory
Count what you keep at the same time. A map with n entries: O(n). Recursion counts too: each waiting call is stored. A tree with 100,000 nodes in one long chain needs 100,000 waiting calls, and the program crashes.

## When big O misleads
For 20 elements, a simple loop over an array beats a hash map. O(1) for a hash map is an average, and in the worst case, when all keys collide, it is O(n). Say “on average” in the interview. This shows that you know it.

## Interview questions
**What is the complexity of your solution?** Name time and memory, say what n is, and give the reason in one sentence: “O(n log n) time because of the sorting, O(n) memory for the map. n is the number of meetings.”

**n is up to 100,000. Which solutions are out?** Everything with n² or more: 10 billion steps take over a minute. Sorting, heaps, hash maps, two pointers and binary search remain.

**Why is adding to a dynamic array O(1), although it is sometimes copied?** Because the size doubles. All copies together cost less than 2n steps for n additions, so on average it is a constant number per addition. A single addition can cost O(n).

**When would you choose the slower algorithm on purpose?** When n is small and will stay small, when the simpler code is easier to check, or when the faster one needs memory that you do not have.
