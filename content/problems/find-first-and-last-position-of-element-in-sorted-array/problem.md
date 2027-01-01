## The problem

You are given an array of integers `nums`, sorted from small to large. Values may repeat. You are also given a number `target`.

Find the first and the last position at which `target` appears, and return them as `[first, last]`. If the target is not in the array, return `[-1, -1]`.

Your algorithm must run in O(log n) time.

## Examples

### Example 1

[[example 1]]

The value 8 stands at the positions 3 and 4.

### Example 2

[[example 2]]

The value 6 is not in the array.

## Limits

- 0 ≤ nums.length ≤ 100,000

[[try-first]]

## Understand it first

O(log n) on a sorted array is a strong hint for **binary search**: look at the middle, and throw away the half that cannot contain the answer. It is how you find a word in a paper dictionary. The new part is that finding any 8 is not enough. You need the first and the last one.

## The limit that decides

O(log n), even if all values are equal. So you may not walk from the hit to both sides.

## Start simple: brute force

[[cost O(n) | O(1)]]

Walk through the array and note the first and last position with the target. It is correct, but it is O(n), and it does not use the sorting.

```js
function searchRange(nums, target) {
  return [nums.indexOf(target), nums.lastIndexOf(target)];
}
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Write one helper that answers a more useful question: **what is the first position whose value is at least x?** For the first 8, ask for x = 8. For the last 8, ask for the first position with a value of at least 9, and go one step back. One helper, used twice, solves both parts, and works even if the value is missing.

## The solution, step by step

1. Helper: keep a range from lo = 0 to hi = n, where hi is not included.
1. Look at the middle. If its value is smaller than x, the answer lies to the right: lo = mid + 1.
1. Otherwise the middle may be the answer: hi = mid.
1. When lo and hi meet, this is the first position with a value ≥ x.
1. Main part: start = helper(target). If start is outside the array or holds another value, return [-1, -1].
1. Otherwise return [start, helper(target + 1) - 1].

## The full code

```js
function searchRange(nums, target) {
  const firstAtLeast = x => {
    let lo = 0, hi = nums.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (nums[mid] < x) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };
  const start = firstAtLeast(target);
  if (nums[start] !== target) return [-1, -1];
  return [start, firstAtLeast(target + 1) - 1];
}
```

```py
def searchRange(nums, target):
    def first_at_least(x):
        lo, hi = 0, len(nums)
        while lo < hi:
            mid = (lo + hi) // 2
            if nums[mid] < x:
                lo = mid + 1
            else:
                hi = mid
        return lo

    start = first_at_least(target)
    if start == len(nums) or nums[start] != target:
        return [-1, -1]
    return [start, first_at_least(target + 1) - 1]
```

```cpp
int firstAtLeast(vector<int>& nums, long long x) { // same as lower_bound
    int lo = 0, hi = nums.size();
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] < x) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}

vector<int> searchRange(vector<int>& nums, int target) {
    int start = firstAtLeast(nums, target);
    if (start == (int)nums.size() || nums[start] != target) return {-1, -1};
    return {start, firstAtLeast(nums, (long long)target + 1) - 1};
}
```

## Walk through an example

Take `[5, 7, 7, 8, 8, 10]` and target 8.
1. helper(8): lo 0, hi 6, mid 3 has 8, so hi = 3. mid 1 has 7, so lo = 2. mid 2 has 7, so lo = 3. The result is 3.
1. Position 3 holds 8, so the target exists.
1. helper(9): lo 0, hi 6, mid 3 has 8, so lo = 4. mid 5 has 10, so hi = 5. mid 4 has 8, so lo = 5. The result is 5.
1. The last 8 is at 5 - 1 = 4. Return [3, 4].

## Why it works, and what it costs

Each step halves the range, so 100,000 elements need about 17 steps. Two searches are still O(log n) time, and the memory is O(1).

## What stays true at every step

Everything to the left of `lo` is smaller than x, everything from `hi` on is at least x. At the end both are the same place: the border. The last place is the border for target + 1, minus one.

## Common mistakes

- Finding one 8 and then walking left and right from there. If all values are 8, this is O(n).
- Setting hi = n - 1 with this version of the loop. Then "no value is large enough" cannot be expressed.
- Writing hi = mid - 1 here. You could throw away the answer itself.

## An input that breaks a tempting shortcut

`nums = [5,8]`, `target = 7`. The helper always returns a place, also if the number does not exist. If you do not check whether it is really there, you return something like [1,0]. The right answer is **[-1,-1]**.

## What the interviewer asks next

- **How often does it appear?** Last minus first plus one.
- **With only one function?** Search the first place of target, and of target + 1.

## Remember this

Learn one binary search by heart: "the first position where the value is at least x".

## Similar problems to practise

- [Binary Search](/problems/binary-search) (easy). The plain version: is it there?
- [Search Insert Position](/problems/search-insert-position) (easy). Exactly the helper above.
- [Search a 2D Matrix](/problems/search-a-2d-matrix) (medium). Treat the grid as one long sorted array.
- [Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/) (medium). Search for the left edge of the window.
- [Random Pick with Weight](/problems/random-pick-with-weight) (medium). Prefix sums, then the same helper.
- [Single Element in a Sorted Array](https://leetcode.com/problems/single-element-in-a-sorted-array/) (medium). The boundary is where pairs stop lining up with even indices.
