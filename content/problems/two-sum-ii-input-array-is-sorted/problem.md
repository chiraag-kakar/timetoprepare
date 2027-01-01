## The problem

You have an array `numbers`, sorted from small to large. Find the two numbers whose sum is `target`, and return their positions, counted from **1**. There is exactly one answer, and you may not use the same position twice.

Use only constant extra memory.

## Examples

### Example 1

[[example 1]]

2 + 7 = 9. They are at positions 1 and 2.

### Example 2

[[example 2]]

2 + 4 = 6. Two times 3 is not allowed, because there is only one 3.

## Limits

- 2 ≤ numbers.length ≤ 30,000
- numbers is sorted
- There is exactly one answer

[[try-first]]

## Understand it first

In the first Two Sum, a hash map gives you the partner. Here the array is sorted, and that is information you have paid for. If the smallest and the largest together are too small, the smallest is useless: nobody is larger than its partner.

## The limit that decides

“Constant extra memory” rules out the hash map, and “sorted” offers the replacement.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try every pair. With 30,000 values that is about 450 million pairs.

```js
function twoSum(numbers, target) {
  for (let i = 0; i < numbers.length; i++)
    for (let j = i + 1; j < numbers.length; j++)
      if (numbers[i] + numbers[j] === target) return [i + 1, j + 1];
}
```

```py
def twoSum(numbers, target):
    for i in range(len(numbers)):
        for j in range(i + 1, len(numbers)):
            if numbers[i] + numbers[j] == target:
                return [i + 1, j + 1]
```

## A better way

[[cost O(n log n) | O(1)]]

For each value search `target - value` with binary search. It uses the order, but throws away what the last search told you.

## The best way: the key idea

[[cost O(n) | O(1)]]

Put one pointer at each end. If the sum is too small, only a larger left value can help, so move left. If the sum is too large, move right. Each step removes one value for good.

## The solution, step by step

1. `left` is the first position, `right` the last.
1. Compare the sum with the target.
1. Too small: `left++`. Too large: `right--`. Equal: return both positions plus one.

## The full code

```js
function twoSum(numbers, target) {
  let left = 0, right = numbers.length - 1;
  while (left < right) {
    const sum = numbers[left] + numbers[right];
    if (sum === target) return [left + 1, right + 1];
    if (sum < target) left++;
    else right--;
  }
}
```

```py
def twoSum(numbers, target):
    left, right = 0, len(numbers) - 1
    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left + 1, right + 1]
        if total < target:
            left += 1
        else:
            right -= 1
```

```cpp
vector<int> twoSum(vector<int>& numbers, int target) {
    int left = 0, right = (int)numbers.size() - 1;
    while (left < right) {
        int sum = numbers[left] + numbers[right];
        if (sum == target) return {left + 1, right + 1};
        if (sum < target) left++;
        else right--;
    }
    return {};
}
```

## Walk through an example

Take `[1, 2, 3, 4, 4, 9, 56, 90]` with target 8.
1. 1 + 90, 1 + 56, 1 + 9 are too large. `right` goes to the second 4.
1. 1 + 4 = 5, 2 + 4 = 6, 3 + 4 = 7 are too small. `left` goes up to the first 4.
1. 4 + 4 = 8. The positions are 4 and 5.

## Why it works, and what it costs

Each step removes one value, so there are at most n - 1 steps. No extra memory.

## What stays true at every step

The answer is always between `left` and `right`, both included. A value is removed only when it cannot be part of any valid pair that is left.

## Common mistakes

- Returning positions from 0. Here they count from 1.
- Using `left <= right`. Then one value could be its own partner.
- Using a hash map. It is right, but it ignores the memory limit and the sorting.

## An input that breaks a tempting shortcut

`numbers = [2, 3, 4]`, `target = 6`. With `left <= right`, both pointers can reach the 3, and 3 + 3 = 6 gives `[2, 2]`. The right answer is **[1, 3]**.

## What the interviewer asks next

- **All pairs, and with duplicates?** After a hit, move both pointers past equal values. This is the inner part of 3Sum.
- **The array does not fit into memory?** Both ends are read in order, so two readers on the file are enough.

## Remember this

Sorted and a pair wanted: start at both ends.

## Similar problems to practise

- [Two Sum](/problems/two-sum) (easy). Not sorted: a hash map finds the partner.
- [3Sum](/problems/3sum) (medium). Fix one value, then do this for the rest.
- [Two Sum Less Than K](https://leetcode.com/problems/two-sum-less-than-k/) (easy). Keep the best sum below a limit.
