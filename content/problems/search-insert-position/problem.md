## The problem

You have a sorted array of different numbers and a `target`. If it is there, return its position. If not, return the position where you would insert it so that the array stays sorted. Use O(log n) steps.

## Examples

### Example 1

[[example 1]]

5 is at position 2.

### Example 2

[[example 2]]

2 belongs between 1 and 3, at position 1.

## Limits

- 1 ≤ nums.length ≤ 10,000
- All values are different and sorted

[[try-first]]

## Understand it first

Both cases are one question: what is the first position whose value is **not smaller** than the target? Ask this question of each position. The answers are no, no, no, yes, yes. You are looking for the first yes.

## The limit that decides

Sorted plus O(log n). The more useful limit is hidden: the target may be missing, so a search that only knows “found” is not enough.

## Start simple: brute force

[[cost O(n) | O(1)]]

Walk from the left to the first value that is large enough.

```js
function searchInsert(nums, target) {
  const i = nums.findIndex(x => x >= target);
  return i < 0 ? nums.length : i;
}
```

```py
def searchInsert(nums, target):
    return sum(x < target for x in nums)
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Search for the border between no and yes. If the middle is a no, the border is to the right of it. If it is a yes, the middle itself may be the first yes, so keep it: `high = mid`, without - 1.

## The solution, step by step

1. `low = 0`, `high = length`. The end itself is a possible answer.
1. While they differ, take the middle.
1. Smaller than the target: `low = mid + 1`. Otherwise `high = mid`.
1. When they meet, this is the answer.

## The full code

```js
function searchInsert(nums, target) {
  let low = 0, high = nums.length; // the answer can be one behind the end
  while (low < high) {
    const mid = (low + high) >> 1;
    if (nums[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}
```

```py
def searchInsert(nums, target):
    low, high = 0, len(nums)  # the answer can be one behind the end
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid
    return low
```

```cpp
int searchInsert(vector<int>& nums, int target) {
    int low = 0, high = nums.size(); // the answer can be one behind the end
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] < target) low = mid + 1;
        else high = mid;
    }
    return low;
}
```

## Walk through an example

Take `[1, 3, 5, 6]` and target 2.
1. low 0, high 4, mid 2: 5 is a yes. high = 2.
1. mid 1: 3 is a yes. high = 1.
1. mid 0: 1 is a no. low = 1.
1. They meet at 1.

## Why it works, and what it costs

The range halves each time: O(log n).

## What stays true at every step

Everything before `low` is a no. Everything from `high` on is a yes.

## Common mistakes

- Starting with `high = length - 1`. Then a target that is larger than all values gets the wrong place.
- Mixing the two styles: `while (low <= high)` with `high = mid` never ends.

## An input that breaks a tempting shortcut

`nums = [1, 3, 5, 6]`, `target = 7`. With `high = length - 1` you return 3. The right answer is **4**.

## What the interviewer asks next

- **Where else do you need this?** Every “smallest value that still works” question is this search, with a test in place of a comparison.
- **Which library function is it?** `lower_bound` in C++ and `bisect_left` in Python. JavaScript has none.

## Remember this

No, no, no, yes, yes: find the first yes.

## Similar problems to practise

- [First Bad Version](https://leetcode.com/problems/first-bad-version/) (easy). The border between good and bad, without any array.
- [Find First and Last Position](/problems/find-first-and-last-position-of-element-in-sorted-array) (medium). Two borders.
- [Koko Eating Bananas](/problems/koko-eating-bananas) (medium). The border is in the answer, not in an array.
