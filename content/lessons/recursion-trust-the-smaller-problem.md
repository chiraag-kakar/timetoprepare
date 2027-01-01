---
tags: ["recursion", "call stack", "base case"]
sources: [["Python: sys.getrecursionlimit", "https://docs.python.org/3/library/sys.html#sys.getrecursionlimit"], ["MDN: too much recursion", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Too_much_recursion"]]
---

You stand in a long queue and want to know your place. You ask the person in front: “Which place are you?” She does not know either, so she asks the next one. The first person says “one”. The answer comes back: two, three, four. Nobody had to know the entire queue. Each one asked **the same question for a smaller problem** and added 1.

This is **recursion**.

## Three questions, in this order
1. **What does the function promise?** One sentence: “`height(node)` returns the height of the tree below this node.”
2. **When is the answer clear at once?** The **base case**: no node has height 0.
3. **If the smaller answers are right, how do I make mine?** One plus the larger of both sides.

```
height(node):
    if node is empty: return 0
    return 1 + max(height(node.left), height(node.right))
```

Do not follow the calls in your head. Check the three sentences. If the base case is right and the step is right, the whole thing is right. This is a proof by induction, and you may say so.

## What really happens: the call stack
Each call waits for the calls that it made. `factorial(4)`:

```
factorial(4) waits for factorial(3)
  factorial(3) waits for factorial(2)
    factorial(2) waits for factorial(1)
      factorial(1) = 1
    2 · 1 = 2
  3 · 2 = 6
4 · 6 = 24
```

Four calls wait at the same time. So the **depth** costs memory. Python stops at about 1,000 waiting calls. In JavaScript it is usually about 10,000, depending on how much each call stores. A list with 100,000 nodes breaks both.

## Three shapes
- **Go to one smaller problem.** Walk down a list, binary search. This is a loop in disguise. Write a loop if it is as clear.
- **Split into parts.** Trees, merge sort. Each part is solved once. The time is usually fine.
- **Try choices.** Each call tries several ways and takes its choice back. This is backtracking.

## When it explodes
`fib(n) = fib(n-1) + fib(n-2)`. For n = 40 this makes 331,160,281 calls, although there are only 41 different questions. The same question is asked again and again. Remember the answers in a map, and only 41 questions remain. This is the entire idea behind dynamic programming.

## How to change recursion into a loop
Keep the waiting calls yourself, on a stack:

```
stack = [root]
while stack is not empty:
    node = take the last
    work with the node
    put its children on the stack
```

Do this when the depth may be large. In the interview, say first: “This is recursive. If the tree can be very deep, I would use my own stack.”

## Common mistakes
- No base case, or one that is never reached: `n - 2` jumps over 0 for odd numbers.
- Changing a shared list without taking the change back.
- Returning nothing from one of the branches.
- Doing the same expensive work in each call, such as copying the list. Ten lines of harmless code become O(n²).

## Interview questions
**How do you convince me that your recursion is right?** Name the promise of the function, show the base case, and show that each call gets a smaller problem. Then the result follows by induction. Following an example is not a proof, but it is a good check.

**What does recursion cost in memory?** As much as the largest number of calls that wait at the same time. For a balanced tree with a million nodes this is about 20, for a chain it is a million.

**When do you prefer a loop?** When the depth can be large, or when the recursion only goes to one smaller problem. For trees and for choices, recursion is usually clearer.

**Your recursive solution is right but too slow. What do you check first?** Whether the same arguments appear more than once. If so, remember the results. Count the different arguments: this number times the work per call is the new running time.
