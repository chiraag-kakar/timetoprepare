## The problem

You are given an unsorted array of integers `nums`. It may contain negative numbers, zeros, very large numbers and duplicates.

Return the **smallest positive integer** (1, 2, 3, ...) that does not appear in the array.

Your algorithm must run in O(n) time and use only O(1) extra memory. You are allowed to change the given array.

## Examples

### Example 1

[[example 1]]

1 and 2 are in the array, 3 is not, so the answer is 3.

### Example 2

[[example 2]]

1 is there, but 2 is not. So the answer is 2, even though 3 and 4 are present.

## Limits

- 1 ≤ nums.length ≤ 100,000
- -2^31 ≤ nums[i] ≤ 2^31 - 1

[[try-first]]

## Understand it first

First ask how large the answer can be. An array with n numbers can contain at most the values 1 to n. If all of them are there, the answer is n + 1. Otherwise one of them is missing. So the answer is always **between 1 and n + 1**. All other values, such as negative ones and those larger than n, can be ignored.

## The limit that decides

O(1) memory and O(n) time: only the array itself is left as storage.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Search the array for 1, then for 2, then for 3, until one is missing. Each search reads the entire array, so this is O(n²).

```js
function firstMissingPositive(nums) {
  let want = 1;
  while (nums.includes(want)) want++;
  return want;
}
```

## A better way

[[cost O(n) | O(n)]]

Put all values in a set and then ask for 1, 2, 3 and so on. Each question takes one step, so the time is O(n). But the set needs O(n) memory, which the question does not allow.

```js
function firstMissingPositive(nums) {
  const values = new Set(nums);
  let want = 1;
  while (values.has(want)) want++;
  return want;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use the array itself as the set. There are n places and the interesting values are 1 to n, so give each value its own seat: **value v belongs at index v - 1**. Move the values to their seats by swapping. Afterwards, walk through the seats. The first seat with the wrong value tells you which number is missing.

## The solution, step by step

1. For each index i, look at the value v = `nums[i]`.
1. As long as v is between 1 and n and its seat `nums[v - 1]` does not already hold v, swap v into its seat. A new value arrives at index i, so check again.
1. Then walk from index 0. At the first index where `nums[i]` is not i + 1, return i + 1.
1. If all seats are correct, return n + 1.

## The full code

```js
function firstMissingPositive(nums) {
  const n = nums.length;
  for (let i = 0; i < n; i++) {
    while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] !== nums[i]) {
      const home = nums[i] - 1;
      [nums[i], nums[home]] = [nums[home], nums[i]];
    }
  }
  for (let i = 0; i < n; i++) if (nums[i] !== i + 1) return i + 1;
  return n + 1;
}
```

```py
def firstMissingPositive(nums):
    n = len(nums)
    for i in range(n):
        while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
            home = nums[i] - 1
            nums[i], nums[home] = nums[home], nums[i]
    for i in range(n):
        if nums[i] != i + 1:
            return i + 1
    return n + 1
```

```cpp
int firstMissingPositive(vector<int>& nums) {
    int n = nums.size();
    for (int i = 0; i < n; i++)
        while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i])
            swap(nums[i], nums[nums[i] - 1]);
    for (int i = 0; i < n; i++)
        if (nums[i] != i + 1) return i + 1;
    return n + 1;
}
```

## Walk through an example

Take `[3, 4, -1, 1]`, so n = 4.
1. i = 0: 3 belongs at index 2. Swap: `[-1, 4, 3, 1]`. Now -1 is here, which has no seat. Move on.
1. i = 1: 4 belongs at index 3. Swap: `[-1, 1, 3, 4]`. Now 1 is here and belongs at index 0. Swap: `[1, -1, 3, 4]`. -1 has no seat. Move on.
1. i = 2 and i = 3: 3 and 4 already sit correctly.
1. Check: index 0 holds 1, correct. Index 1 holds -1 and not 2. Return 2.

## Why it works, and what it costs

There is a loop inside a loop, but each swap puts one value into its final seat, and it never leaves. So there are at most n swaps in total, and the time is O(n). Only a few variables are used: O(1) memory.

## What stays true at every step

After the loop, a value v between 1 and n lies in slot v - 1, if it exists at all. Each swap puts at least one value into its final slot, and a value that is right is never moved again. So there are at most n swaps in total, although a `while` stands inside a `for`.

## Common mistakes

- Using `if` and not `while`. The value that arrives through the swap may also need to move.
- Comparing the index only and not the value. With two equal numbers, such as `[1, 1]`, you would swap them forever. Stop when the seat already holds the right value.
- Swapping with `nums[nums[i] - 1]` after `nums[i]` has already changed. Save the target index in a variable first.

## An input that breaks a tempting shortcut

`nums = [1,1]`. If you compare the value with its **index** (`nums[i] !== i + 1`) and not with the value at the target, two equal values are swapped for ever, because the slot already holds the same number. The right condition is `nums[nums[i] - 1] !== nums[i]`. The answer here is **2**.

## What the interviewer asks next

- **May you not change the array?** Then you need a set, or O(n log n) time with counting by halves.
- **Why is the answer at most n + 1?** n values can cover at most the numbers 1 to n.

## Remember this

If the values are 1 to n, the array can be its own hash table: every value has a seat.

## Similar problems to practise

- [Missing Number](/problems/missing-number) (easy). Range is 0..n with one gap: use sum or XOR.
- [Find All Duplicates in an Array](https://leetcode.com/problems/find-all-duplicates-in-an-array/) (medium). Mark a visited slot by making its value negative.
- [Find All Numbers Disappeared in an Array](https://leetcode.com/problems/find-all-numbers-disappeared-in-an-array/) (easy). Same sign trick, report the unmarked slots.
- [Find the Duplicate Number](/problems/find-the-duplicate-number) (medium). Array is read-only, so treat it as a linked list with a cycle.
- [Couples Holding Hands](https://leetcode.com/problems/couples-holding-hands/) (hard). Swap things into their right place and count the swaps.
