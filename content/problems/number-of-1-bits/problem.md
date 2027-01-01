## The problem

You are given a positive integer `n`. Imagine it as a binary number, so written only with 0 and 1. Return the number of **1s**. This number is also called the Hamming weight.

## Examples

### Example 1

[[example 1]]

11 is 1011 in binary, so it has three 1s.

### Example 2

[[example 2]]

128 is 10000000 in binary, so it has a single 1.

## Limits

- 1 ≤ n ≤ 2^31 - 1

[[try-first]]

## Understand it first

A computer stores each number as a row of 32 switches, which are on (1) or off (0). You want to know how many are on. You could check each switch. But it is nicer to jump directly from one switch that is on to the next.

## The limit that decides

32 bits, so each way takes a fixed time.

## Start simple: brute force

[[cost O(32) | O(1)]]

Look at all 32 bits: check the last bit with `n & 1`, and then move everything one place to the right. This always takes 32 steps. It is a correct and good solution.

```js
function hammingWeight(n) {
  let count = 0;
  for (let i = 0; i < 32; i++) count += (n >>> i) & 1;
  return count;
}
```

## The best way: the key idea

[[cost O(number of 1s) | O(1)]]

There is a small trick: **`n & (n - 1)` removes the lowest 1**. Why? When you subtract 1, the lowest 1 becomes 0 and all zeros after it become 1. Everything before it stays the same. The AND with the old number then deletes exactly this 1 and everything behind it. Count how often you can do it until 0 is left.

## The solution, step by step

1. Set count = 0.
1. While n is not 0: n = n & (n - 1), and raise count.
1. Return count.

## The full code

```js
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n = n & (n - 1); // removes the lowest 1
    count++;
  }
  return count;
}
```

```py
def hammingWeight(n):
    count = 0
    while n:
        n &= n - 1  # removes the lowest 1
        count += 1
    return count
```

```cpp
int hammingWeight(int n) {
    int count = 0;
    while (n) {
        n &= n - 1; // removes the lowest 1
        count++;
    }
    return count;
}
```

## Walk through an example

Take n = 12, which is 1100.
1. 1100 & 1011 = 1000. Count 1.
1. 1000 & 0111 = 0000. Count 2.
1. n is 0. The answer is 2.

## Why it works, and what it costs

There is one step for each 1: at most 32 steps, so O(1). No additional memory.

## What stays true at every step

`n & (n - 1)` deletes exactly the lowest 1: subtracting 1 turns it into 0 and all zeros below it into 1. So the loop runs exactly as often as there are ones.

## Common mistakes

- Forgetting the brackets. In many languages `n & n - 1 == 0` is read differently from what you mean.
- In JavaScript and Java, moving a negative number to the right with `>>`. The highest bit is copied, and the loop never ends. Use `>>>`.

## An input that breaks a tempting shortcut

n = 2147483648, so only the highest bit. In JavaScript, bit operations calculate with a sign, and this becomes a negative number. If you shift with `>>`, ones move in from the left, and the loop never ends. Use `>>>`, or the trick above.

## What the interviewer asks next

- **Called a billion times?** A table for 8 or 16 bits, or the instruction of the processor.
- **How many bits differ between a and b?** Count the ones in a XOR b.

## Remember this

n & (n - 1) removes the lowest 1.

## Similar problems to practise

- [Counting Bits](/problems/counting-bits) (easy). The answer for every number up to n.
- [Power of Two](https://leetcode.com/problems/power-of-two/) (easy). Exactly one 1.
- [Hamming Distance](https://leetcode.com/problems/hamming-distance/) (easy). XOR first, then count.
- [Total Hamming Distance](https://leetcode.com/problems/total-hamming-distance/) (medium). Count bit by bit over all numbers.
