## The problem

A peak is a value that is larger than its left and its right neighbour. Before the first and after the last place, imagine minus infinity. Neighbours are never equal.

Return the position of a peak in O(log n) steps. In general there can be several, and any is fine. In the tests here there is one.

## Examples

### Example 1

[[example 1]]

3 at position 2 is larger than 2 and 1.

### Example 2

[[example 2]]

8 at position 3.

## Limits

- 1 ≤ nums.length ≤ 1,000
- Neighbours are never equal
- Outside of the array everything is minus infinity
- In the tests here there is exactly one peak

[[try-first]]

## Understand it first

You stand on a mountain in the fog and want to reach a top. You cannot see it, but you can feel which way is up. If you always go up, you must reach a top, because beyond the ends it only goes down.

## The limit that decides

O(log n) in an array that is not sorted. This contradiction is the hint: you need a test that says in which half an answer must be.

## Start simple: brute force

[[cost O(n) | O(1)]]

Walk from the left. The first value that is larger than the next one is a peak.

```py
def findPeakElement(nums):
    return nums.index(max(nums))
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Compare the middle with its right neighbour. If the right one is larger, there is a peak on the right side. If not, there is one at the middle or on its left.

## The solution, step by step

1. `low = 0`, `high = n - 1`.
1. While they differ, take the middle.
1. It rises: `low = mid + 1`. It falls: `high = mid`.
1. Where they meet is a peak.

## The full code

```js
function findPeakElement(nums) {
  let low = 0, high = nums.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (nums[mid] < nums[mid + 1]) low = mid + 1; // it still rises
    else high = mid;
  }
  return low;
}
```

```py
def findPeakElement(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < nums[mid + 1]:  # it still rises
            low = mid + 1
        else:
            high = mid
    return low
```

```cpp
int findPeakElement(vector<int>& nums) {
    int low = 0, high = (int)nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < nums[mid + 1]) low = mid + 1; // it still rises
        else high = mid;
    }
    return low;
}
```

## Walk through an example

Take `[1, 4, 6, 8, 7, 2]`.
1. mid 2: 6 < 8, it rises. low = 3.
1. mid 4: 7 > 2, it falls. high = 4.
1. mid 3: 8 > 7. high = 3.
1. They meet at 3.

## Why it works, and what it costs

The range halves each time: O(log n). `mid + 1` is always inside, because `mid < high`.

## What stays true at every step

There is always a peak between `low` and `high`: it rises on the way in from the left and falls on the way out to the right.

## Common mistakes

- Believing that binary search needs a sorted array.
- `high = mid - 1` when it falls. The middle may be the peak itself.

## An input that breaks a tempting shortcut

`nums = [2, 1]`. With `high = mid - 1` the range becomes empty and you lose the peak at position 0. The right answer is **0**.

## What the interviewer asks next

- **Neighbours may be equal?** Then no direction is known, and the worst case is O(n).
- **In a grid?** Take the largest value of the middle column and go to its larger neighbour: O(m log n).

## Remember this

Go up. There must be a top.

## Similar problems to practise

- [Peak Index in a Mountain Array](https://leetcode.com/problems/peak-index-in-a-mountain-array/) (medium). There is exactly one peak.
- [Find Minimum in Rotated Sorted Array](/problems/find-minimum-in-rotated-sorted-array) (medium). Another search in an array that is not fully sorted.
