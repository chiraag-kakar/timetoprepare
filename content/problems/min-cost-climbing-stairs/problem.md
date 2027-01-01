## The problem

A staircase has a price on every step. When you pay the price of a step, you may climb one or two steps from there. You may begin on step 0 or on step 1.

Return the smallest price to reach the top, which is the place **behind** the last step.

## Examples

### Example 1

[[example 1]]

Begin on the 15, pay it, and climb two steps.

### Example 2

[[example 2]]

Use only the 1s. Six of them cost 6.

## Limits

- 2 ≤ cost.length ≤ 1,000
- 0 ≤ cost[i] ≤ 999

[[try-first]]

## Understand it first

Ask backwards: how did I get here? You came from one step below or from two steps below. If you know the cheapest price for both of these, the price for this place is one small comparison.

## The limit that decides

1,000 steps: 2ⁿ is impossible. Few states and repeated questions are the sign of dynamic programming.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

From each step try both ways and take the cheaper one. The same steps are calculated again and again, like in the Fibonacci numbers.

```js
function minCostClimbingStairs(cost) {
  const from = i => i >= cost.length ? 0 : cost[i] + Math.min(from(i + 1), from(i + 2));
  return Math.min(from(0), from(1));
}
```

```py
def minCostClimbingStairs(cost):
    def go(i):
        return 0 if i >= len(cost) else cost[i] + min(go(i + 1), go(i + 2))
    return min(go(0), go(1))
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Go from the bottom to the top and keep the cheapest price to **stand** on each place. To stand on place i you paid either place i - 1 or place i - 2. Only the last two prices are needed.

## The solution, step by step

1. Standing on step 0 or 1 costs nothing yet.
1. For each place from 2 to the top, take the smaller of “stand on i - 1, pay it” and “stand on i - 2, pay it”.
1. The price of the top is the answer.

## The full code

```js
function minCostClimbingStairs(cost) {
  let before = 0, here = 0; // the price to stand on steps i - 1 and i
  for (let i = 2; i <= cost.length; i++)
    [before, here] = [here, Math.min(here + cost[i - 1], before + cost[i - 2])];
  return here;
}
```

```py
def minCostClimbingStairs(cost):
    before = here = 0  # the price to stand on steps i - 1 and i
    for i in range(2, len(cost) + 1):
        before, here = here, min(here + cost[i - 1], before + cost[i - 2])
    return here
```

```cpp
int minCostClimbingStairs(vector<int>& cost) {
    int before = 0, here = 0; // the price to stand on steps i - 1 and i
    for (int i = 2; i <= (int)cost.size(); i++) {
        int next = min(here + cost[i - 1], before + cost[i - 2]);
        before = here;
        here = next;
    }
    return here;
}
```

## Walk through an example

Take `[10, 15, 20]`.
1. Places 0 and 1: price 0.
1. Place 2: the smaller of 0 + 15 and 0 + 10 is 10.
1. Place 3, the top: the smaller of 10 + 20 and 0 + 15 is **15**.

## Why it works, and what it costs

One small step per place: O(n). Two numbers of memory.

## What stays true at every step

At each step, `here` is the smallest price to stand on place i.

## Common mistakes

- Taking the last step for the top. The top is one place behind it.
- Paying for the place where you arrive, and also for the place you leave.
- Always choosing the cheaper next step.

## An input that breaks a tempting shortcut

`cost = [1, 2, 3, 4]`. Always going to the cheaper next step pays 1, then 2, then 3: together 6. The right answer is **4**: 1 and 3.

## What the interviewer asks next

- **Which steps did you use?** Remember for each place where you came from, and walk back.
- **Up to k steps at a time?** Take the smallest of the last k prices. With a deque this stays O(n).

## Remember this

How did I get here? Take the cheapest of the possible places before.

## Similar problems to practise

- [Climbing Stairs](/problems/climbing-stairs) (easy). Count the ways in place of the price.
- [House Robber](/problems/house-robber) (medium). Take or skip.
- [Minimum Falling Path Sum](https://leetcode.com/problems/minimum-falling-path-sum/) (medium). The same idea with three sources in a grid.
