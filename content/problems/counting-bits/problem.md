## The problem

You are given an integer `n`. Return an array `ans` with n + 1 elements, in which `ans[i]` is the number of **1s** in the binary form of i, for each i from 0 to n.

As an extra task: can you do it in linear time and in one pass?

## Examples

### Example 1

[[example 1]]

0 = 0, 1 = 1, 2 = 10, 3 = 11, 4 = 100, 5 = 101. The numbers of 1s are 0, 1, 1, 2, 1, 2.

### Example 2

[[example 2]]

0, 1 and 10 contain 0, 1 and 1 ones.

## Limits

- 0 ≤ n ≤ 100,000

[[try-first]]

## Understand it first

You could count the bits for each number from scratch. But look at 13 = 1101. If you cover the last digit, you see 110, which is 6. You have counted this number long ago! So 13 has as many 1s as 6, plus the last digit.

## The limit that decides

O(n) in total, so each number must use an earlier one.

## Start simple: brute force

[[cost O(n log n) | O(1)]]

For each number, look at each of its bits: O(n log n).

```js
function countBits(n) {
  const out = [];
  for (let x = 0; x <= n; x++) {
    let count = 0;
    for (let y = x; y > 0; y = y >> 1) count += y & 1;
    out.push(count);
  }
  return out;
}
```

## A better way

[[cost O(n·bits set) | O(1)]]

For each number, use the trick `x & (x - 1)`, which removes the lowest 1, and count the steps. A little faster, because you skip the zeros.

```js
function countBits(n) {
  const out = [];
  for (let x = 0; x <= n; x++) {
    let count = 0;
    for (let y = x; y > 0; y = y & (y - 1)) count++;
    out.push(count);
  }
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use earlier answers: `bits[x] = bits[x >> 1] + (x & 1)`. `x >> 1` means "remove the last binary digit". This number is always smaller than x, so its answer already exists. `x & 1` is the last digit itself, 0 or 1.

## The solution, step by step

1. Set bits[0] = 0.
1. For x from 1 to n: bits[x] = bits[x >> 1] + (x & 1).
1. Return bits.

## The full code

```js
function countBits(n) {
  const bits = [0];
  for (let x = 1; x <= n; x++) bits[x] = bits[x >> 1] + (x & 1);
  return bits;
}
```

```py
def countBits(n):
    bits = [0] * (n + 1)
    for x in range(1, n + 1):
        bits[x] = bits[x >> 1] + (x & 1)
    return bits
```

```cpp
vector<int> countBits(int n) {
    vector<int> bits(n + 1, 0);
    for (int x = 1; x <= n; x++) bits[x] = bits[x >> 1] + (x & 1);
    return bits;
}
```

## Walk through an example

Take n = 5.
1. 1: bits[0] + 1 = 1. 2: bits[1] + 0 = 1. 3: bits[1] + 1 = 2.
1. 4: bits[2] + 0 = 1. 5: bits[2] + 1 = 2.
1. The result is [0, 1, 1, 2, 1, 2].

## Why it works, and what it costs

One step for each number: O(n) time. Besides the output, no memory is needed. This is dynamic programming with bits.

## What stays true at every step

When x is calculated, `x >> 1` is smaller and already known. The two differ only in the last bit, and `x & 1` says exactly this one.

## Common mistakes

- Leaving out the brackets around x & 1. The + is evaluated before the &.
- Creating an array that is one element too short. It needs n + 1 elements.

## An input that breaks a tempting shortcut

n = 0 has to give a list with **one** entry, [0], not an empty one: the list goes from 0 to n and has n + 1 values. And if you divide by 2 without rounding down, you look at place 1.5.

## What the interviewer asks next

- **Another rule?** bits(i) = bits(i with the lowest one removed) + 1.
- **Only the sum up to n?** Count for each bit how often it is on: O(log n).

## Remember this

Cover the last bit: the rest is a number you have already solved.

## Similar problems to practise

- [Number of 1 Bits](/problems/number-of-1-bits) (easy). A single number.
- [Hamming Distance](https://leetcode.com/problems/hamming-distance/) (easy). XOR, then count.
- [Power of Two](https://leetcode.com/problems/power-of-two/) (easy). Exactly one bit: x & (x - 1) is 0.
- [Reverse Bits](/problems/reverse-bits) (easy). Move bits one by one.
- [Bitwise AND of Numbers Range](https://leetcode.com/problems/bitwise-and-of-numbers-range/) (medium). Keep the shared front bits.
