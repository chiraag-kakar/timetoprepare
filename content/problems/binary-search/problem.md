## The problem

You have a sorted array of different numbers and a `target`. Return its position, or -1 if it is not there. Your solution must take O(log n) steps.

## Examples

### Example 1

[[example 1]]

9 is at position 4.

### Example 2

[[example 2]]

2 is not in the array.

## Limits

- 1 ≤ nums.length ≤ 10,000
- All values are different and sorted

[[try-first]]

## Understand it first

Looking up a name in a paper phone book, you open it in the middle. If the name comes later, you never look at the first half again. One look removes half of the book.

## The limit that decides

“O(log n)” in the text and a sorted array: together they always mean binary search.

## Start simple: brute force

[[cost O(n) | O(1)]]

Look at every value. With a million values this is up to a million looks. The better way needs 20.

```js
function search(nums, target) {
  for (let i = 0; i < nums.length; i++) if (nums[i] === target) return i;
  return -1;
}
```

```py
def search(nums, target):
    for i, x in enumerate(nums):
        if x == target:
            return i
    return -1
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Keep a range, from `low` to `high`, in which the target must be if it exists. Look at the middle. If it is too small, everything to its left is also too small. Move `low` behind it. Otherwise move `high` before it.

## The solution, step by step

1. The range is the whole array.
1. While it is not empty, take the middle.
1. Found: return it.
1. Too small: `low = mid + 1`. Too large: `high = mid - 1`.
1. If the range is empty, return -1.

## The full code

```js
function search(nums, target) {
  let low = 0, high = nums.length - 1;
  while (low <= high) {
    const mid = low + ((high - low) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}
```

```py
def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1
```

```cpp
int search(vector<int>& nums, int target) {
    int low = 0, high = (int)nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
```

## Walk through an example

Take `[-1, 0, 3, 5, 9, 12]` and target 9.
1. low 0, high 5, mid 2: 3 is too small. low = 3.
1. low 3, high 5, mid 4: 9. Return 4.

## Why it works, and what it costs

The range halves each time. After k looks n / 2^k values are left, so about log2(n) looks are enough: 14 for 10,000 values.

## What stays true at every step

If the target is in the array, its position is between `low` and `high`.

## Common mistakes

- `while (low < high)` with these updates. A range of one value is then never checked.
- `low = mid` without + 1. The range may stop shrinking, and the loop never ends.
- `(low + high) / 2` overflows in languages with 32-bit numbers when both are large.

## An input that breaks a tempting shortcut

`nums = [5]`, `target = 5`. With `while (low < high)` the loop never runs and you return -1. The right answer is **0**.

## What the interviewer asks next

- **The array has no known length?** Look at positions 1, 2, 4, 8, … until you pass the target. Then search in that range.
- **Values repeat and you want the first?** Do not stop at a hit. Move `high` to the left and remember the position.

## Remember this

A range that surely contains the answer, halved until it is empty.

## Similar problems to practise

- [Search Insert Position](/problems/search-insert-position) (easy). If it is missing, say where it belongs.
- [Find First and Last Position](/problems/find-first-and-last-position-of-element-in-sorted-array) (medium). The value repeats: find the borders.
- [Search in Rotated Sorted Array](/problems/search-in-rotated-sorted-array) (medium). Only one half is sorted.
