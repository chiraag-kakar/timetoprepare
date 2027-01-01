---
sources: [["CP-Algorithms: introduction to dynamic programming", "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html"]]
---

**Dynamic programming** (DP) means: solve small versions of a problem first, write down their answers, and use them for the larger ones. The name sounds difficult, but the idea is simple: **never calculate the same thing twice**.

## Example: the stairs
You may climb 1 or 2 steps at a time. In how many ways can you reach step 5? You can reach step 5 only from step 4 or from step 3. So:

ways(5) = ways(4) + ways(3)

With the start ways(0) = 1 and ways(1) = 1 you get 2, 3, 5, 8. The answer is 8.

## The recipe in four steps
**1. The state.** Say in one full sentence what a stored value means: "ways[i] is the number of ways to reach step i." If you cannot say this sentence, do not write any code yet.

**2. The transition.** How does the value follow from smaller ones? Think about the **last decision**: where could you have come from?

**3. The start.** Which smallest cases do you know without calculating?

**4. The order.** Calculate so that everything you need is already finished, usually from small to large.

## From slow to fast
- **Recursion** without memory: correct, but often exponential.
- **Memoization**: the same recursion, but store each result in a map. This is the easiest way to begin.
- **Table**: a loop from small to large, without recursion.
- **Less memory**: if you need only the last two values, two variables are enough.

## Common types
- Take it or skip it: `best[i] = max(best[i-1], best[i-2] + value)` (House Robber).
- Continue or start again: `here = max(x, here + x)` (Maximum Subarray).
- Try all last steps: `fewest[a] = 1 + min(fewest[a - coin])` (Coin Change).

## Common mistakes
- A state that is missing something. If the answer also depends on whether you hold a share, this belongs to the state.
- Wrong starting values, especially for 0.


## From the slow to the fast version, in numbers
Coin change for 100 cents with coins 1, 5, 10, 25:

- Recursion without memory: the same rest is asked for again and again, millions of calls.
- With memory: 101 different rests · 4 coins = **404 steps**.

**Number of states · work per state** is always the running time. Say this sentence in the interview.

## A failure, traced
Coins 3 and 5, amount 7. A table is filled with 0 at the start to mean “not reachable”. Then `best[1] = 0`, and `best[4] = best[1] + 1 = 1`: one coin for 4 cents. Wrong. Later, 7 = 4 + 3 gives 2. The right answer is **-1**. Use infinity for “impossible”, and turn it into -1 only at the very end.

## Each item once, or as often as you like?

| | Loop over the sums |
|---|---|
| Each item once (subset sum) | from large to **small** |
| As often as you like (coins) | from small to **large** |

Why: going upwards, `best[s - x]` may already contain this item. That is exactly right for coins, and wrong if there is only one.

**When not to use it:** if a local choice is provably safe. Then greedy is shorter and faster.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Climbing Stairs](/problems/climbing-stairs): go from recursion to memo to two variables.
2. [Min Cost Climbing Stairs](/problems/min-cost-climbing-stairs): the cheapest way here came from one of two places.
3. [House Robber](/problems/house-robber): choose between take and skip.
4. [Coin Change](/problems/coin-change): reach a total with the fewest pieces.
5. [Longest Increasing Subsequence](/problems/longest-increasing-subsequence): keep the best ending for every length.
6. [Word Break](/problems/word-break): build a whole from known pieces.

## The code to know by heart

[[template dp-top-down]]

## Interview questions
**How do you recognise DP?** Two signs: the same smaller questions come back many times, and the best complete solution contains the best solutions of its parts. Typical words are "how many ways", "the smallest number of" and "the largest possible".

**Greedy or DP?** Greedy takes the best choice at the moment and never looks back. It is faster, but it is correct only if you can **show** that this choice never does harm. For the coins 1, 3, 4 and the amount 6, greedy takes 4 + 1 + 1, but 3 + 3 is better. If you cannot prove it, use DP.

**How do you find the state?** Ask: "What do I have to know about the past in order to decide the rest?" Everything else is superfluous. For the robber: only whether the previous house was robbed. If your state contains the entire list so far, it is still backtracking.

**How do you get the solution itself, and not only its value?** Remember for each state which choice was the best one, and go back from the end. This needs the whole table, so the trick with two variables is no longer possible. Say this before you save memory.
