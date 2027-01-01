---
sources: [["Python: itertools", "https://docs.python.org/3/library/itertools.html"]]
---

**Backtracking** means: try one possibility, continue, and take it back if it does not lead anywhere. It is used when you really have to go through **all** possibilities.

## The idea
You are in a labyrinth. At each crossing you choose a way. If you come to a dead end, you go back to the last crossing and choose the next way. You need no map, only a good memory of your last crossing.

## The pattern
```
go(state):
    if the state is a complete solution: save a copy, return
    for each possible choice:
        choose it              // do
        go(next state)         // explore
        take it back           // undo
```

The step "take it back" is the heart of it. After the call, everything must look exactly as before, so that the next choice starts from a clean table.

## Example: all subsets of [1, 2]
- Start: [] is a subset.
- Choose 1: [1]. Choose 2: [1, 2]. Take 2 back. Take 1 back.
- Choose 2: [2]. Take 2 back.
- The result is [], [1], [1, 2], [2].

## The three basic types
- **Subsets**: go only forward in the list, call `go(i + 1)`.
- **Combinations with repetition**: the same element may be used again, call `go(i)`.
- **Permutations**: each unused element may come next, so remember which ones are used.

## Pruning: stop early
The number of possibilities grows enormously. What makes backtracking useful is to notice early that a way is hopeless. With the queens problem, you do not fill the board first and check it afterwards. You check each queen immediately. This is called **pruning**, like cutting branches off a tree.

## Common mistakes
- Saving the list itself and not a copy. At the end, all results are empty.
- Forgetting to undo one of several changes.
- Finding the same result several times.


## Calculate the size first

| Task | Number of results | n at which it gets too much |
|---|---|---|
| Subsets | 2ⁿ | about 25 |
| Orders | n! | about 11 |
| Brackets | Catalan number | about 16 |
| k choices at each of n places | kⁿ | depends |

10! is 3.6 million, 12! is 479 million. So the limit in the text tells you whether trying is allowed.

## What pruning brings, in numbers
Eight queens on a board with 8 × 8 fields:

- Choose any 8 fields: 4.4 **billion** ways.
- One queen per row: 8⁸ = 16.8 million.
- One per row and column: 8! = 40,320.
- Stop at the first conflict: about 2,000 positions are visited.

The program is nearly the same each time. Only the check moves further to the front.

## A failure, traced
`result.push(path)` without a copy. At the end, the result holds the **same** list four times, and it is empty, because everything was taken back. You see `[[], [], [], []]`. Write `result.push([...path])`.

**When not to use it:** if only the **number** or the best value is asked for. Then the same partial questions usually come back again and again, and dynamic programming answers them once.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Subsets](/problems/subsets): learn choose, explore, un-choose.
2. [Permutations](/problems/permutations): fill positions by swapping in place.
3. [Combination Sum II](/problems/combination-sum-ii): each number once, each result once.
4. [Palindrome Partitioning](/problems/palindrome-partitioning): cut off a good front piece, then solve the rest.
5. [N-Queens](/problems/n-queens): check rules instantly with used lines.

## The code to know by heart

[[template backtracking]]

## Interview questions
**How do you avoid the same result twice when values are repeated?** Sort first. Then, on each level, skip an element that is equal to the one before it on the same level: `if i > start and a[i] == a[i - 1]: continue`.

**How do you recognise a backtracking problem?** By words such as "all possible", "every combination", or "place the pieces so that...", together with a small limit such as n up to 15 or 20.

**How do you avoid duplicates if the input contains equal numbers?** Sort, and at the **same** level skip a number that is equal to the previous one (`i > start && a[i] === a[i-1]`). At a deeper level it is allowed: [2,2] is valid, but beginning twice with a 2 is not.

**How do you estimate the running time?** Number of leaves times work per leaf, usually copying. Subsets: 2ⁿ · n. Orders: n! · n. For n = 20 subsets are 20 million steps, orders 2.4 · 10¹⁸. So the limit in the question tells you which one is meant.
