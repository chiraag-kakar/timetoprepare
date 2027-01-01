## The problem

You are given an array `nums` with at least one element. Every value appears exactly **twice**, except for one value that appears only **once**. Find this single value and return it.

Your solution should need linear time and only a constant amount of additional memory.

## Examples

### Example 1

[[example 1]]

2 appears twice, and 1 only once.

### Example 2

[[example 2]]

1 and 2 appear twice, and 4 only once.

## Limits

- 1 ≤ nums.length ≤ 30,000

[[try-first]]

## Understand it first

Imagine a box full of socks, in which each sock has a partner except one. You could lay out all the socks and compare. But there is a trick: if two equal socks destroyed each other as soon as they met, only the single one would be left. For numbers there is an operation that does exactly this: **XOR**, written as `^`.

## The limit that decides

All others appear exactly twice. This is why XOR works.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each number, search the array for its partner: O(n²).

```js
function singleNumber(nums) {
  return nums.find((x, i) => !nums.some((y, j) => i !== j && x === y));
}
```

## A better way

[[cost O(n) | O(n)]]

Use a set. If the number is not in it, add it. If it is already in it, remove it. At the end only the single number is left. O(n) time, but also O(n) memory.

```js
function singleNumber(nums) {
  const seen = new Set();
  for (const x of nums) if (!seen.delete(x)) seen.add(x);
  return [...seen][0];
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

XOR compares two numbers bit by bit: equal bits give 0, different bits give 1. From this follow three rules: `x ^ x = 0`, `x ^ 0 = x`, and the order does not matter. So if you combine all numbers with XOR, each pair becomes 0, and only the single number is left, no matter where the partners stand.

## The solution, step by step

1. Set left = 0.
1. For each number x: left = left ^ x.
1. Return left.

## The full code

```js
function singleNumber(nums) {
  let left = 0;
  for (const x of nums) left ^= x;
  return left;
}
```

```py
def singleNumber(nums):
    left = 0
    for x in nums:
        left ^= x
    return left
```

```cpp
int singleNumber(vector<int>& nums) {
    int left = 0;
    for (int x : nums) left ^= x;
    return left;
}
```

## Walk through an example

Take nums = [4, 1, 2, 1, 2].
1. In any order this is 4 ^ (1 ^ 1) ^ (2 ^ 2).
1. This is 4 ^ 0 ^ 0 = 4.

## Why it works, and what it costs

One pass: O(n) time, one variable: O(1) memory.

## What stays true at every step

x XOR x is 0, x XOR 0 is x, and the order does not matter. So all pairs cancel each other, wherever they stand.

## Common mistakes

- Using it when the other values appear three times. Then nothing cancels.
- Writing `^` and thinking of a power. In most programming languages it is XOR.

## An input that breaks a tempting shortcut

If a number appears **three** times and the others too, except for one, it no longer works: x XOR x XOR x is x again. Then you count for each bit how often it is set, modulo 3. The trick depends on "exactly twice".

## What the interviewer asks next

- **All others appear three times?** Count each bit modulo 3.
- **Two numbers appear once?** Divide all by a bit in which the two differ.

## Remember this

XOR deletes pairs. What is left had no partner.

## Similar problems to practise

- [Single Number II](https://leetcode.com/problems/single-number-ii/) (medium). Others appear three times: count each bit modulo 3.
- [Single Number III](https://leetcode.com/problems/single-number-iii/) (medium). Two singles: split by one bit in which they differ.
- [Missing Number](/problems/missing-number) (easy). XOR the indices with the values.
- [Find the Difference](https://leetcode.com/problems/find-the-difference/) (easy). XOR the letters.
- [Sum of Two Integers](/problems/sum-of-two-integers) (medium). Add with XOR and carry.
