## The problem

An array was sorted from small to large, and then it was **rotated**: some elements were taken from the front and put at the end, in the same order. For example, `[0, 1, 2, 4, 5]` may become `[4, 5, 0, 1, 2]`. It may also have been rotated so often that it looks the same as before.

You are given the rotated array `nums`. All its values are different. Return the smallest value. Your algorithm must run in O(log n) time.

## Examples

### Example 1

[[example 1]]

The original array was [1, 2, 3, 4, 5]. The smallest value is 1.

### Example 2

[[example 2]]

The original array was [0, 1, 2, 4, 5, 6, 7], rotated by four places.

## Limits

- 1 ≤ nums.length ≤ 5000
- all values are distinct

[[try-first]]

## Understand it first

Draw the values as a line. It rises, falls once sharply, and rises again. The smallest value is directly after the fall. So the question is not "where is the smallest number?" but "on which side of the middle is the fall?"

## The limit that decides

All values are different. This makes the comparison clear.

## Start simple: brute force

[[cost O(n) | O(1)]]

Go through all the numbers and remember the smallest. That is O(n), and it is correct, but slower than required.

```js
function findMin(nums) {
  return Math.min(...nums);
}
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Compare the middle with the **right end**. If the middle value is larger than the right end, the line must have fallen somewhere between them, so the minimum is to the right of the middle. If the middle value is smaller, the part from the middle to the end rises normally, so the minimum is the middle itself or lies to its left. In both cases, half of the array is gone.

## The solution, step by step

1. Set lo = 0 and hi = last index.
1. While lo < hi: calculate mid.
1. If `nums[mid] > nums[hi]`, set lo = mid + 1.
1. Otherwise set hi = mid. The middle may be the minimum, so keep it.
1. When lo = hi, only one element is left. Return it.

## The full code

```js
function findMin(nums) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1; // the drop is to the right
    else hi = mid;
  }
  return nums[lo];
}
```

```py
def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:  # the drop is to the right
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]
```

```cpp
int findMin(vector<int>& nums) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1; // the drop is to the right
        else hi = mid;
    }
    return nums[lo];
}
```

## Walk through an example

Take `[4, 5, 6, 7, 0, 1, 2]`.
1. lo 0, hi 6, mid 3: 7 > 2, so the fall is to the right. lo = 4.
1. lo 4, hi 6, mid 5: 1 < 2, so the minimum is here or to the left. hi = 5.
1. lo 4, hi 5, mid 4: 0 < 1, so hi = 4.
1. lo = hi = 4. The value is 0.

## Why it works, and what it costs

The range is halved in each step: O(log n) time, O(1) memory.

## What stays true at every step

The minimum always lies between `lo` and `hi`. If the middle is larger than the right end, the jump lies to the right of the middle. Otherwise the middle itself can still be the minimum, so it must stay in.

## Common mistakes

- Comparing with the left end. In an array that is not rotated, such as [1, 2, 3], the middle is larger than the left end, and you would search on the wrong side.
- Setting hi = mid - 1. The middle may be the minimum you are looking for.

## An input that breaks a tempting shortcut

`nums = [1,2,3]`. The list is not rotated. If you compare with the **left** end, middle > left also holds here, and you go to the right, away from the 1. The right answer is **1**. The comparison with the right end works in both cases.

## What the interviewer asks next

- **With equal values?** If the middle equals the right end, drop one. In the worst case this is O(n).
- **How often was it rotated?** The position of the minimum is the answer.

## Remember this

In a rotated array, compare the middle with the right end to see where the fall is.

## Similar problems to practise

- [Search in Rotated Sorted Array](/problems/search-in-rotated-sorted-array) (medium). Find a target instead of the minimum.
- [Find Minimum in Rotated Sorted Array II](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array-ii/) (hard). With repeats, shrink by one when equal.
- [Find Peak Element](/problems/find-peak-element) (medium). Compare with the neighbour.
- [Peak Index in a Mountain Array](https://leetcode.com/problems/peak-index-in-a-mountain-array/) (medium). The same flip, at the top.
