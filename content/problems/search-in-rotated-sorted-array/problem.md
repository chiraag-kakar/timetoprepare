## The problem

An array of different integers was sorted from small to large. Then it may have been rotated at an unknown place, so that `[0, 1, 2, 4, 5, 6, 7]` could become `[4, 5, 6, 7, 0, 1, 2]`.

You are given the array `nums` after this possible rotation, and an integer `target`. Return the index of `target` in `nums`, or `-1` if it is not in the array. Your algorithm must run in O(log n) time.

## Examples

### Example 1

[[example 1]]

The value 0 stands at index 4.

### Example 2

[[example 2]]

The value 3 is not in the array.

## Limits

- 1 ≤ nums.length ≤ 5000
- all values are distinct

[[try-first]]

## Understand it first

Normal binary search needs a completely sorted array, and here there is one fall in it. But look at the middle: the fall can only be on **one** side of it. So the other side is always sorted normally. And for a sorted half, you can tell immediately whether the target is in it, by comparing with its two ends.

## The limit that decides

All values are different and O(log n) is asked for.

## Start simple: brute force

[[cost O(n) | O(1)]]

Look at each element until you find the target: O(n).

```js
function search(nums, target) {
  return nums.indexOf(target);
}
```

```py
def search(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1
```

```cpp
int search(vector<int>& nums, int target) {
    for (int i = 0; i < nums.size(); i++)
        if (nums[i] == target) return i;
    return -1;
}
```

## A better way

[[cost O(log n) | O(1)]]

Search twice. First find the position of the smallest value, as in the problem before. It tells you how far the array was rotated. Then do a normal binary search and shift each index by this amount. It is O(log n) and safe, with a bit more code.

```js
function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo < hi) { // find the smallest value
    const mid = (lo + hi) >> 1;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid;
  }
  const shift = lo, n = nums.length;
  lo = 0;
  hi = n - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, real = (mid + shift) % n;
    if (nums[real] === target) return real;
    if (nums[real] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1;
}
```

```py
def search(nums, target):
    n = len(nums)
    lo, hi = 0, n - 1
    while lo < hi:  # find the smallest value
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    start = lo
    lo, hi = 0, n - 1
    while lo <= hi:  # search as if the list were not turned
        mid = (lo + hi) // 2
        real = (mid + start) % n
        if nums[real] == target:
            return real
        if nums[real] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

```cpp
int search(vector<int>& nums, int target) {
    int n = nums.size(), lo = 0, hi = n - 1;
    while (lo < hi) { // find the smallest value
        int mid = (lo + hi) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    int start = lo;
    lo = 0, hi = n - 1;
    while (lo <= hi) { // search as if the list were not turned
        int mid = (lo + hi) / 2, real = (mid + start) % n;
        if (nums[real] == target) return real;
        if (nums[real] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

In a single binary search, ask two questions at each step. **Which half is sorted?** The left half is sorted if its first value is not larger than the middle value. **Is the target inside the sorted half?** If yes, continue there. If no, it can only be in the other half.

## The solution, step by step

1. While lo ≤ hi: calculate mid. If the middle is the target, return mid.
1. If `nums[lo] <= nums[mid]`, the left half is sorted. If the target lies between `nums[lo]` and `nums[mid]`, set hi = mid - 1, otherwise lo = mid + 1.
1. If not, the right half is sorted. If the target lies between `nums[mid]` and `nums[hi]`, set lo = mid + 1, otherwise hi = mid - 1.
1. If the range is empty, return -1.

## The full code

```js
function search(nums, target) {
  let lo = 0, hi = nums.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (nums[mid] === target) return mid;
    if (nums[lo] <= nums[mid]) { // left half is sorted
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
      else lo = mid + 1;
    } else { // right half is sorted
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
      else hi = mid - 1;
    }
  }
  return -1;
}
```

```py
def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:  # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:  # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1
```

```cpp
int search(vector<int>& nums, int target) {
    int lo = 0, hi = (int)nums.size() - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) { // left half is sorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else { // right half is sorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
```

## Walk through an example

Take `[4, 5, 6, 7, 0, 1, 2]` and target 0.
1. lo 0, hi 6, mid 3 holds 7. The left half 4 to 7 is sorted. 0 is not between 4 and 7, so go right: lo = 4.
1. lo 4, hi 6, mid 5 holds 1. The left half 0 to 1 is sorted. 0 is between them, so hi = 4.
1. lo 4, hi 4, mid 4 holds 0. Found: return 4.

## Why it works, and what it costs

Every step throws away half of the range: O(log n) time and O(1) memory.

## What stays true at every step

At least one of the two halves is always sorted. For a sorted half, two comparisons say for certain whether the target lies in it. If not, it can only be in the other one.

## Common mistakes

- Writing `nums[lo] < nums[mid]` without the equals sign. With two elements, lo and mid are the same position, and the left "half" is that single element, which counts as sorted.
- Forgetting the borders when testing whether the target is inside: it may be equal to `nums[lo]` or `nums[hi]`.

## An input that breaks a tempting shortcut

`nums = [3,1]`, `target = 1`. The middle is the 3, and the left "half" consists only of the 3. With `nums[lo] < nums[mid]` instead of `<=`, it does not count as sorted, and you search on the wrong side. The right answer is **1**.

## What the interviewer asks next

- **With equal values?** If left, middle and right are equal, you cannot decide. Move both ends by one: O(n) at worst.
- **In two steps?** Find the minimum first, then search in the right half of the two.

## Remember this

One half is always sorted. Find it, ask whether the target is inside, and go there or to the other side.

## Similar problems to practise

- [Search in Rotated Sorted Array II](https://leetcode.com/problems/search-in-rotated-sorted-array-ii/) (medium). Repeats can hide which half is sorted, so shrink by one; worst case O(n).
- [Find Minimum in Rotated Sorted Array](/problems/find-minimum-in-rotated-sorted-array) (medium). Compare mid with the right end.
- [Find Peak Element](/problems/find-peak-element) (medium). Not sorted at all: walk uphill.
- [Find in Mountain Array](https://leetcode.com/problems/find-in-mountain-array/) (hard). Find the peak, then run two searches.
- [Peak Index in a Mountain Array](https://leetcode.com/problems/peak-index-in-a-mountain-array/) (medium). Just the peak part.
