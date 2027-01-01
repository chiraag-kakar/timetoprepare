## The problem

You climb a staircase with `n` steps. With each move you can climb either **1 step or 2 steps**. In how many different ways can you reach the top?

Two ways are different if the order of the moves is different. For example, 1 + 2 and 2 + 1 are two ways to climb three steps.

## Examples

### Example 1

[[example 1]]

1 + 1, or 2.

### Example 2

[[example 2]]

1 + 1 + 1, or 1 + 2, or 2 + 1.

## Limits

- 1 ≤ n ≤ 45

[[try-first]]

## Understand it first

Do not think about the first move, think about the **last** one. How can you arrive at step 5? Either from step 4 with a move of 1, or from step 3 with a move of 2. There is no other way. So the number of ways to step 5 is the number of ways to step 4 plus the number of ways to step 3. This is the basic idea of **dynamic programming**: a large answer is built from smaller answers of the same kind.

## The limit that decides

n is at most 45, because larger results do not fit into 32 bits.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Write this as a recursion: ways(n) = ways(n - 1) + ways(n - 2). It is correct but very slow, because ways(3) is calculated again for each larger number that needs it. For n = 45 this means billions of calls.

```js
function climbStairs(n) {
  const ways = i => (i <= 1 ? 1 : ways(i - 1) + ways(i - 2));
  return ways(n);
}
```

```py
def climbStairs(n):
    if n <= 2:
        return n
    return climbStairs(n - 1) + climbStairs(n - 2)
```

```cpp
int climbStairs(int n) {
    if (n <= 2) return n;
    return climbStairs(n - 1) + climbStairs(n - 2);
}
```

## A better way

[[cost O(n) | O(n)]]

The same recursion with a notebook: store each answer when you calculate it for the first time. Then each step is calculated only once: O(n) time and O(n) memory.

```js
function climbStairs(n) {
  const memo = new Map();
  const ways = i => {
    if (i <= 1) return 1;
    if (!memo.has(i)) memo.set(i, ways(i - 1) + ways(i - 2));
    return memo.get(i);
  };
  return ways(n);
}
```

```py
def climbStairs(n):
    known = {}

    def ways(i):
        if i <= 2:
            return i
        if i not in known:
            known[i] = ways(i - 1) + ways(i - 2)
        return known[i]

    return ways(n)
```

```cpp
int climbStairs(int n) {
    vector<int> known(n + 1, 0);
    function<int(int)> ways = [&](int i) {
        if (i <= 2) return i;
        if (known[i]) return known[i];
        return known[i] = ways(i - 1) + ways(i - 2);
    };
    return ways(n);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Calculate from the bottom to the top. To get the next number, you only need the **last two**. So you do not need a list, only two variables.

## The solution, step by step

1. Set before = 1 (step 0: one way, which is to do nothing) and now = 1 (step 1).
1. For i from 2 to n: the new value is before + now. Move both variables one step on.
1. Return now.

## The full code

```js
function climbStairs(n) {
  let before = 1, now = 1; // ways to reach step 0 and step 1
  for (let i = 2; i <= n; i++) [before, now] = [now, before + now];
  return now;
}
```

```py
def climbStairs(n):
    before = now = 1  # ways to reach step 0 and step 1
    for _ in range(2, n + 1):
        before, now = now, before + now
    return now
```

```cpp
int climbStairs(int n) {
    int before = 1, now = 1; // ways to reach step 0 and step 1
    for (int i = 2; i <= n; i++) {
        int next = before + now;
        before = now;
        now = next;
    }
    return now;
}
```

## Walk through an example

Take n = 5.
1. Step 2: 1 + 1 = 2.
1. Step 3: 1 + 2 = 3.
1. Step 4: 2 + 3 = 5.
1. Step 5: 3 + 5 = 8. There are 8 ways.

## Why it works, and what it costs

One loop: O(n) time and O(1) memory. These numbers are the well-known Fibonacci numbers.

## What stays true at every step

The last step was either 1 or 2 high. These two cases do not overlap and cover everything. So the number for n is the sum of the two before it.

## Common mistakes

- Setting both variables one after the other, so that the second one already uses the new value of the first. Change them at the same time, or use a helper variable.
- Starting with 0 ways for step 0. "Do nothing" counts as one way.

## An input that breaks a tempting shortcut

n = 3 has the answer 3: 1+1+1, 1+2, 2+1. Whoever counts 1+2 and 2+1 as the same finds 2. The **order** counts here. If it did not, it would be a different problem, like the coins, and the loop over the step sizes would have to be outside.

## What the interviewer asks next

- **For n up to 10¹⁸?** Matrix power in O(log n) steps, modulo a number.
- **Steps of 1, 3 or 5?** Add up the ways of all possible steps before.

## Remember this

Think about the last move. Where could you have come from?

## Similar problems to practise

- [Min Cost Climbing Stairs](/problems/min-cost-climbing-stairs) (easy). Take the min instead of the sum.
- [Fibonacci Number](https://leetcode.com/problems/fibonacci-number/) (easy). The same formula.
- [N-th Tribonacci Number](https://leetcode.com/problems/n-th-tribonacci-number/) (easy). Three variables.
- [Decode Ways](/problems/decode-ways) (medium). Each step is allowed only under a condition.
- [Domino and Tromino Tiling](https://leetcode.com/problems/domino-and-tromino-tiling/) (medium). A harder formula, same shape.
