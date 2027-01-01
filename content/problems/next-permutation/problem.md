## The problem

A permutation of an array is one way to order its numbers. All permutations of `[1, 2, 3]`, sorted like words in a dictionary, are: `[1,2,3]`, `[1,3,2]`, `[2,1,3]`, `[2,3,1]`, `[3,1,2]`, `[3,2,1]`.

You are given an array `nums`. Rearrange it into the permutation that comes directly **after** it in this order. In other words, find the next larger arrangement of the same numbers.

If the array is already the last permutation (completely descending), rearrange it into the first one, which is sorted in ascending order. Change the array in place and use only constant extra memory.

## Examples

### Example 1

[[example 1]]

In the list above, [1,3,2] comes directly after [1,2,3].

### Example 2

[[example 2]]

[3,2,1] is the last permutation, so you start again with the first: [1,2,3].

## Limits

- 1 ≤ nums.length ≤ 100
- 0 ≤ nums[i] ≤ 100

[[try-first]]

## Understand it first

Think of a number such as 1 5 8 4 7 6 5 3 1, and of finding the next larger number with the same digits. You want to change as little as possible, and as far to the right as possible, just like a car's counter turns the last wheels first. A part at the right that is already in descending order cannot get any larger, so the change must happen just before it.

## The limit that decides

In place and in one pass, so generating all orders is out.

## Start simple: brute force

[[cost O(n!·n) | O(n!)]]

Generate all permutations, sort them, find the current one and return the one after it. For only 10 numbers there are already 3.6 million permutations, so this is only useful for understanding the question.

```js
function nextPermutation(nums) {
  const all = new Set();
  const build = (chosen, rest) => {
    if (!rest.length) all.add(JSON.stringify(chosen));
    rest.forEach((x, i) => build([...chosen, x], rest.filter((_, j) => j !== i)));
  };
  build([], nums);
  const sorted = [...all].map(s => JSON.parse(s)).sort((a, b) => {
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
    return 0;
  });
  const at = sorted.findIndex(p => p.every((x, i) => x === nums[i]));
  const next = sorted[(at + 1) % sorted.length];
  next.forEach((x, i) => (nums[i] = x));
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Three moves do it. (1) From the right, find the first number that is smaller than its right neighbour. Call it the **pivot**. Everything to its right is descending and cannot grow. (2) Swap the pivot with the smallest number to its right that is still larger than it. That makes the front part larger, but only just. (3) The part after the pivot is still descending, which is its largest arrangement. **Reverse** it to get the smallest one.

## The solution, step by step

1. Start `i` at the second-last position and move left while `nums[i] >= nums[i + 1]`.
1. If such an `i` exists, start `j` at the end and move left while `nums[j] <= nums[i]`. Swap `nums[i]` and `nums[j]`.
1. Reverse everything after position `i`.
1. If there was no `i`, the array was completely descending, and reversing all of it gives the first permutation.

## The full code

```js
function nextPermutation(nums) {
  let i = nums.length - 2;
  while (i >= 0 && nums[i] >= nums[i + 1]) i--;
  if (i >= 0) {
    let j = nums.length - 1;
    while (nums[j] <= nums[i]) j--;
    [nums[i], nums[j]] = [nums[j], nums[i]];
  }
  // the tail is in descending order, so reversing sorts it
  for (let lo = i + 1, hi = nums.length - 1; lo < hi; lo++, hi--)
    [nums[lo], nums[hi]] = [nums[hi], nums[lo]];
}
```

```py
def nextPermutation(nums):
    i = len(nums) - 2
    while i >= 0 and nums[i] >= nums[i + 1]:
        i -= 1
    if i >= 0:
        j = len(nums) - 1
        while nums[j] <= nums[i]:
            j -= 1
        nums[i], nums[j] = nums[j], nums[i]
    # the tail is in descending order, so reversing sorts it
    nums[i + 1:] = reversed(nums[i + 1:])
```

```cpp
void nextPermutation(vector<int>& nums) {
    int i = (int)nums.size() - 2;
    while (i >= 0 && nums[i] >= nums[i + 1]) i--;
    if (i >= 0) {
        int j = nums.size() - 1;
        while (nums[j] <= nums[i]) j--;
        swap(nums[i], nums[j]);
    }
    // the tail is in descending order, so reversing sorts it
    reverse(nums.begin() + i + 1, nums.end());
}
```

## Walk through an example

Take `[1, 5, 4, 2]`.
1. From the right: 4 ≥ 2, move on. 5 ≥ 4, move on. 1 < 5, so the pivot is 1 at index 0.
1. From the right, the first number larger than 1 is 2. Swap them: `[2, 5, 4, 1]`.
1. Reverse the part after index 0: 5, 4, 1 becomes 1, 4, 5.
1. The result is `[2, 1, 4, 5]`. No arrangement lies between 1 5 4 2 and 2 1 4 5.

## Why it works, and what it costs

Each of the three moves walks over the array at most once, so the time is O(n), and nothing is stored: O(1) memory. The first larger number from the right is also the smallest larger one, because the tail is descending. And after the swap the tail is still descending, so reversing it is enough and sorting is not needed.

## What stays true at every step

Everything to the right of the chosen place falls, so it is already the largest order of these numbers. That is why this place has to grow, and only by as little as possible. After the swap, the rest still falls, so reversing is enough to make it as small as possible.

## Common mistakes

- Using > and < in place of >= and <=. With equal numbers, such as `[1, 5, 1]`, the scan would stop at the wrong place.
- Forgetting to reverse the tail. `[2, 5, 4, 1]` is larger than the start, but it is not the next one.

## An input that breaks a tempting shortcut

`nums = [1,5,1]`. The first 1 has to grow. If you search for its partner with `>=` and not with `>`, you take the last 1, an **equal** number. You then get [1,1,5], which comes earlier and not later. The right answer is **[5,1,1]**.

## What the interviewer asks next

- **The previous permutation?** Turn all comparisons around.
- **The k-th permutation directly?** Use factorials: each first value stands in front of (n - 1)! orders.

## Remember this

Find the first drop from the right, swap it with the next larger number, and reverse the tail.

## Similar problems to practise

- [Next Greater Element III](https://leetcode.com/problems/next-greater-element-iii/) (medium). The same steps on the digits of a number, plus a 32-bit check.
- [Permutations](/problems/permutations) (medium). Generate all orderings instead of just the next.
- [Previous Permutation With One Swap](https://leetcode.com/problems/previous-permutation-with-one-swap/) (medium). Mirror the comparisons and skip the reverse.
- [Permutation Sequence](https://leetcode.com/problems/permutation-sequence/) (hard). Jump straight to the k-th ordering with factorials.
