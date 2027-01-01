## The problem

You have two sorted arrays. The first one, `nums1`, has room for both: its first `m` values are real, and the last `n` places are free (they hold 0). The second one, `nums2`, has `n` values.

Merge them so that `nums1` is sorted. Change `nums1` directly and return nothing.

## Examples

### Example 1

[[example 1]]

The real values are 1, 4, 9 and 2, 5.

### Example 2

[[example 2]]

There is no real value in the first array. The 0 is only a free place.

## Limits

- 0 ≤ m, n ≤ 200
- nums1.length = m + n
- Both parts are sorted

[[try-first]]

## Understand it first

If you merge from the front, you overwrite values that you still need. The free places are at the back. So begin there. The value that belongs at the very back is the largest of all, and it must be the last of one of the two arrays.

## The limit that decides

The limits are tiny, so sorting would pass. The interviewer asks for O(m + n), and for no second array. That second wish is what forces you to start at the back.

## Start simple: brute force

[[cost O((m+n) log(m+n)) | O(1)]]

Copy the second array into the free places and sort. It is two lines, and it is right. But it ignores that both parts are already sorted.

```js
function merge(nums1, m, nums2, n) {
  for (let i = 0; i < n; i++) nums1[m + i] = nums2[i];
  nums1.sort((a, b) => a - b);
}
```

```py
def merge(nums1, m, nums2, n):
    nums1[m:] = nums2
    nums1.sort()
```

## The best way: the key idea

[[cost O(m + n) | O(1)]]

Keep one pointer on the last real value of each array and one on the last place. Write the larger of the two values, and move that pointer one step to the left. You never overwrite a value that you still need: the number of free places between the write pointer and pointer `a` is always the number of values left in `nums2`.

## The solution, step by step

1. Set `a = m - 1`, `b = n - 1` and `write = m + n - 1`.
1. While `b` is still inside `nums2`, compare the two values and write the larger one.
1. Move the pointer that you took from, and move `write`.
1. When `nums2` is empty, stop. What is left of `nums1` is already in place.

## The full code

```js
function merge(nums1, m, nums2, n) {
  let a = m - 1, b = n - 1;
  for (let write = m + n - 1; b >= 0; write--) {
    if (a >= 0 && nums1[a] > nums2[b]) nums1[write] = nums1[a--];
    else nums1[write] = nums2[b--];
  }
}
```

```py
def merge(nums1, m, nums2, n):
    a, b = m - 1, n - 1
    write = m + n - 1
    while b >= 0:
        if a >= 0 and nums1[a] > nums2[b]:
            nums1[write] = nums1[a]
            a -= 1
        else:
            nums1[write] = nums2[b]
            b -= 1
        write -= 1
```

```cpp
void merge(vector<int>& nums1, int m, vector<int>& nums2, int n) {
    int a = m - 1, b = n - 1;
    for (int write = m + n - 1; b >= 0; write--) {
        if (a >= 0 && nums1[a] > nums2[b]) nums1[write] = nums1[a--];
        else nums1[write] = nums2[b--];
    }
}
```

## Walk through an example

Take `[1, 4, 9, _, _]` and `[2, 5]`.
1. 9 is larger than 5: write 9 at the end.
1. 5 is larger than 4: write 5.
1. 4 is larger than 2: write 4.
1. 2 is larger than 1: write 2. `nums2` is empty.
1. The result is `[1, 2, 4, 5, 9]`. The 1 never moved.

## Why it works, and what it costs

Every step writes one final value, so the time is O(m + n). Only three numbers are stored.

## What stays true at every step

`write - a` is always equal to `b + 1`. So the write pointer never catches up with a value that is still needed.

## Common mistakes

- Merging from the front. That needs a copy of `nums1`.
- Stopping when `a` is used up. Then the rest of `nums2` is never written.
- Reading the free places as real zeros.

## An input that breaks a tempting shortcut

`nums1 = [5, 6, 0, 0]`, `m = 2`, `nums2 = [1, 2]`. If the loop ends when `a` is below 0, you have `[5, 6, 5, 6]`. The right answer is `[1, 2, 5, 6]`.

## What the interviewer asks next

- **What if the free space is at the front?** Then merge from the front. The direction follows the free space.
- **What if one array has 10 values and the other a billion?** Find the place of each of the 10 by binary search, and move whole blocks.

## Remember this

When the free space is at the back, work from the back.

## Similar problems to practise

- [Merge Two Sorted Lists](/problems/merge-two-sorted-lists) (easy). The same comparison, but with links you need no free space.
- [Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/) (easy). The largest square is at one of the two ends. Fill from the back.
- [Merge k Sorted Lists](/problems/merge-k-sorted-lists) (hard). More than two inputs: a heap finds the next value.
