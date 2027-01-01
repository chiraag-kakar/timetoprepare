## The problem

You are given an array `nums` in which every element is 0, 1 or 2. The numbers stand for colours: 0 is red, 1 is white and 2 is blue.

Sort the array in place, so that all red elements come first, then all white ones, then all blue ones. You may not use the sort function of your language.

Follow-up: can you do it in a single pass with a constant amount of extra memory?

## Examples

### Example 1

[[example 1]]

There are two of each colour, and they are grouped in the order 0, 1, 2.

### Example 2

[[example 2]]

One of each colour, sorted.

## Limits

- 1 ≤ nums.length ≤ 300

[[try-first]]

## Understand it first

There are only three different values. A general sorting method spends its effort finding out the order of many values, but here the order is already known. Think of sorting laundry into three piles: you look at each piece once and put it on the correct pile.

## The limit that decides

Only three values, so no general sorting is needed.

## Start simple: brute force

[[cost O(n log n) | O(1)]]

Calling a normal sorting function works and costs O(n log n). It ignores the fact that only three values exist, and the question forbids it.

```js
function sortColors(nums) {
  nums.sort((a, b) => a - b);
}
```

## A better way

[[cost O(n) | O(1)]]

Count how many 0s, 1s and 2s there are. Then write that many 0s, then the 1s, then the 2s, over the array. This is O(n), but it needs two passes: one to count and one to write.

```js
function sortColors(nums) {
  const count = [0, 0, 0];
  for (const x of nums) count[x]++;
  let i = 0;
  for (let color = 0; color < 3; color++)
    while (count[color]-- > 0) nums[i++] = color;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Keep three zones inside the array with three pointers. Everything before `lo` is 0. Everything after `hi` is 2. Everything between `lo` and `mid` is 1. The part from `mid` to `hi` has not been looked at. Take the element at `mid` and send it to the right zone, until the unknown part is empty. This is known as the Dutch national flag method.

## The solution, step by step

1. Set lo = 0, mid = 0, hi = last index.
1. While mid ≤ hi, look at `nums[mid]`.
1. If it is 0, swap it with the element at lo, and move both lo and mid forward.
1. If it is 2, swap it with the element at hi, and move hi back. Do not move mid.
1. If it is 1, it is already in the right zone, so just move mid forward.

## The full code

```js
function sortColors(nums) {
  let lo = 0, mid = 0, hi = nums.length - 1;
  while (mid <= hi) {
    if (nums[mid] === 0) {
      [nums[lo], nums[mid]] = [nums[mid], nums[lo]];
      lo++;
      mid++;
    } else if (nums[mid] === 2) {
      [nums[mid], nums[hi]] = [nums[hi], nums[mid]];
      hi--; // do not move mid: the new value is unchecked
    } else mid++;
  }
}
```

```py
def sortColors(nums):
    lo = mid = 0
    hi = len(nums) - 1
    while mid <= hi:
        if nums[mid] == 0:
            nums[lo], nums[mid] = nums[mid], nums[lo]
            lo += 1
            mid += 1
        elif nums[mid] == 2:
            nums[mid], nums[hi] = nums[hi], nums[mid]
            hi -= 1  # do not move mid: the new value is unchecked
        else:
            mid += 1
```

```cpp
void sortColors(vector<int>& nums) {
    int lo = 0, mid = 0, hi = (int)nums.size() - 1;
    while (mid <= hi) {
        if (nums[mid] == 0) swap(nums[lo++], nums[mid++]);
        else if (nums[mid] == 2) swap(nums[mid], nums[hi--]); // mid stays: unchecked value
        else mid++;
    }
}
```

## Walk through an example

Take `[2, 0, 1]`.
1. lo 0, mid 0, hi 2. The value is 2. Swap with index 2: `[1, 0, 2]`. hi = 1.
1. mid is still 0, and the value is now 1. Move mid to 1.
1. The value at 1 is 0. Swap with lo (index 0): `[0, 1, 2]`. lo = 1, mid = 2.
1. mid is larger than hi, so stop. The array is sorted.

## Why it works, and what it costs

Each step either moves mid forward or hi back, so the unknown part shrinks by one every time. That gives n steps, O(n) time, and O(1) memory. Why does mid stay after a swap with hi? Because the element that came from the right has never been looked at. After a swap with lo it is safe to move on, because the element that comes from there is a 1 that was already checked, or the same element.

## What stays true at every step

Before `lo` there are only 0s, from `lo` to `mid` only 1s, after `hi` only 2s. What lies between `mid` and `hi` has not been seen yet. Each step makes this part smaller by one.

## Common mistakes

- Moving mid after a swap with hi. The new element is skipped and may stay in the wrong place.
- Stopping at mid < hi. The last unknown element must be checked too, so use ≤.

## An input that breaks a tempting shortcut

`nums = [1,2,0]`. After a swap with the **right** end, an unseen value arrives at `mid`. If you still move on, the 0 that has just arrived stays behind the 1. The right answer is **[0,1,2]**. After a swap with the left end you may move on, because a 1 comes from there.

## What the interviewer asks next

- **Four colours?** Counting works for any number. With pointers it gets confusing.
- **Where is this used?** In quicksort with many equal values: smaller, equal, larger.

## Remember this

With only a few categories, keep one border for each and send every item to its zone.

## Similar problems to practise

- [Sort Array By Parity](https://leetcode.com/problems/sort-array-by-parity/) (easy). Two regions instead of three.
- [Partition Array According to Given Pivot](https://leetcode.com/problems/partition-array-according-to-given-pivot/) (medium). Three regions around a pivot, order kept.
- [Kth Largest Element in an Array](/problems/kth-largest-element-in-an-array) (medium). This partition step is the heart of quickselect.
- [Wiggle Sort II](https://leetcode.com/problems/wiggle-sort-ii/) (medium). Median, then a three-way partition on mapped indices.
