## The problem

You are given an array `nums` with `n` different numbers. All of them are from the range 0 to n. This range contains n + 1 numbers, so **exactly one is missing** in the array. Return the missing number.

## Examples

### Example 1

[[example 1]]

The numbers from 0 to 3 are expected. 2 is missing.

### Example 2

[[example 2]]

The numbers from 0 to 2 are expected. 2 is missing.

## Limits

- 1 ≤ n ≤ 10,000

[[try-first]]

## Understand it first

You know exactly which numbers should be there. So you can compare "what should be there" with "what is there". The difference is the missing number. You can do this comparison with a sum or with XOR.

## The limit that decides

The numbers 0 to n with exactly one missing.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Search for 0 in the array, then for 1, then for 2, and so on: O(n²).

```js
function missingNumber(nums) {
  let want = 0;
  while (nums.includes(want)) want++;
  return want;
}
```

## A better way

[[cost O(n) | O(n)]]

Put all numbers into a set and check for each number from 0 to n whether it is there: O(n) time and memory.

```js
function missingNumber(nums) {
  const have = new Set(nums);
  for (let x = 0; ; x++) if (!have.has(x)) return x;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Two short ways. **Sum:** the numbers from 0 to n have the sum n · (n + 1) / 2. Subtract the actual sum, and the missing number is left. **XOR:** combine all expected numbers and all existing numbers with XOR. Each number that is there appears twice and disappears. The missing one appears only once and is left. The code uses XOR, because no large sum can overflow.

## The solution, step by step

1. Set left = n, because the indexes only go up to n - 1.
1. For each index i: left = left ^ i ^ nums[i].
1. Return left.

## The full code

```js
function missingNumber(nums) {
  let left = nums.length;
  for (let i = 0; i < nums.length; i++) left ^= i ^ nums[i];
  return left;
}
```

```py
def missingNumber(nums):
    left = len(nums)
    for i, x in enumerate(nums):
        left ^= i ^ x
    return left
```

```cpp
int missingNumber(vector<int>& nums) {
    int left = nums.size();
    for (int i = 0; i < (int)nums.size(); i++) left ^= i ^ nums[i];
    return left;
}
```

## Walk through an example

Take nums = [3, 0, 1], n = 3.
1. The expected numbers are 3, 0, 1, 2 (n and the indexes). The existing ones are 3, 0, 1.
1. The pairs of 3, 0 and 1 cancel each other. 2 is left.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory.

## What stays true at every step

Every number from 0 to n appears once as an index (n is added). All that exist in the list appear a second time. So only the missing one is left.

## Common mistakes

- Forgetting n itself. The case in which n is missing would be wrong.
- With the sum in C++ or Java and very large n: the sum can overflow.

## An input that breaks a tempting shortcut

`nums = [0,1]`. Nothing is missing in between, but the **last** number, n, is. Whoever compares only the places inside the list finds nothing. The right answer is **2**.

## What the interviewer asks next

- **Sum or XOR?** Both are right. XOR cannot overflow.
- **Two are missing?** Sum and sum of squares, or divide into two groups by a bit.

## Remember this

Compare what should be there with what is there. XOR deletes everything that is in both.

## Similar problems to practise

- [Single Number](/problems/single-number) (easy). The same cancelling.
- [First Missing Positive](/problems/first-missing-positive) (hard). Values are not limited to a range.
- [Find the Difference](https://leetcode.com/problems/find-the-difference/) (easy). One extra letter.
- [Set Mismatch](https://leetcode.com/problems/set-mismatch/) (easy). One missing and one repeated.
