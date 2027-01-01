## The problem

You are given an array `nums` of integers and a number `k`. A **window** with k neighbouring elements moves from the beginning of the array to the end, one place at a time. At each position you can see only the k numbers in the window.

Return a list with the **largest number** in the window at each position.

## Examples

### Example 1

[[example 1]]

The first window [1, 3, -1] has the maximum 3, the second [3, -1, -3] also 3, then [-1, -3, 5] has 5, and so on.

### Example 2

[[example 2]]

There is only one window with one element.

## Limits

- 1 ≤ k ≤ nums.length ≤ 100,000
- -10,000 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

When the window moves on, one number leaves and one number enters. If a larger number enters, the maximum is clear. But if the maximum leaves, you need the second largest, and you do not want to search for it. So you must keep a list of **candidates** that can still become the maximum. Who is a candidate? Think of a basketball team: if a new player is taller **and** will stay longer than you, you will never be the tallest again.

## The limit that decides

100,000 values and a large window: n · k is up to 2.5 billion.

## Start simple: brute force

[[cost O(n·k) | O(1)]]

Search for the maximum in each window: O(n · k).

```js
function maxSlidingWindow(nums, k) {
  const out = [];
  for (let i = 0; i + k <= nums.length; i++) out.push(Math.max(...nums.slice(i, i + k)));
  return out;
}
```

## A better way

[[cost O(n log n) | O(n)]]

A max heap with (value, index). Before you read the largest value, remove it while its index is no longer in the window. O(n log n).

```js
function maxSlidingWindow(nums, k) {
  const heap = new Heap((a, b) => nums[b] - nums[a]); // indices, largest value first
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    heap.push(i);
    while (heap.peek() <= i - k) heap.pop();
    if (i >= k - 1) out.push(nums[heap.peek()]);
  }
  return out;
}
```

## The best way: the key idea

[[cost O(n) | O(k)]]

A **deque**, which is a queue where you can remove elements at both ends. It contains indexes, and their values fall from the front to the back. When a new number enters, remove all smaller or equal numbers from the back: they are older and not larger, so they can never be the maximum again. The maximum is always at the front. If the front is too old, remove it.

## The solution, step by step

1. For each index i: remove indexes from the back while their value is <= nums[i].
1. Append i at the back.
1. If the index at the front is <= i - k, it is outside the window. Remove it.
1. As soon as the first window is complete (i >= k - 1), add the value at the front to the result.

## The full code

```js
function maxSlidingWindow(nums, k) {
  const q = []; // indices, values fall from front to back
  let head = 0; // moving the head is O(1), shift() is not
  const out = [];
  for (let i = 0; i < nums.length; i++) {
    while (q.length > head && nums[q[q.length - 1]] <= nums[i]) q.pop();
    q.push(i);
    if (q[head] <= i - k) head++;
    if (i >= k - 1) out.push(nums[q[head]]);
  }
  return out;
}
```

```py
from collections import deque

def maxSlidingWindow(nums, k):
    q = deque()  # indices, values fall from front to back
    out = []
    for i, x in enumerate(nums):
        while q and nums[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(nums[q[0]])
    return out
```

```cpp
vector<int> maxSlidingWindow(vector<int>& nums, int k) {
    deque<int> q; // indices, values fall from front to back
    vector<int> out;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!q.empty() && nums[q.back()] <= nums[i]) q.pop_back();
        q.push_back(i);
        if (q.front() <= i - k) q.pop_front();
        if (i >= k - 1) out.push_back(nums[q.front()]);
    }
    return out;
}
```

## Walk through an example

Take nums = [1, 3, -1, -3, 5], k = 3. We write the values here.
1. 1: [1]. 3 removes the 1: [3]. -1: [3, -1]. First maximum: 3.
1. -3: [3, -1, -3]. The 3 is still in the window. Maximum 3.
1. 5: removes all: [5]. Maximum 5.

## Why it works, and what it costs

Each index is added once and removed at most once: O(n) time. The deque holds at most k indexes: O(k) memory.

## What stays true at every step

The values in the deque fall from front to back, and all its indices lie in the window. A value that was removed had a **later and at least as large** one behind it. So it could never have become the maximum again. The front is therefore always the largest.

## Common mistakes

- Storing values and not indexes. Then you do not know when an element leaves the window.
- Removing the front of a normal array with shift(). In JavaScript this can cost O(n) each time. The code moves a pointer.

## An input that breaks a tempting shortcut

`nums = [9,1,2,3]`, `k = 2`. If you store **values** and not indices, you do not know whether the 9 in front has already left the window, and you report 9 for too long. The right answer is **[9,2,3]**.

## What the interviewer asks next

- **The minimum?** Turn the comparison around.
- **The median?** Two heaps with delayed removal: O(n log k).

## Remember this

Whoever is older and not larger can never win again, so remove them.

## Similar problems to practise

- [Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit](https://leetcode.com/problems/longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit/) (medium). Two deques, one for the max and one for the min.
- [Constrained Subsequence Sum](https://leetcode.com/problems/constrained-subsequence-sum/) (hard). A deque that speeds up a DP.
- [Jump Game VI](https://leetcode.com/problems/jump-game-vi/) (medium). The same DP plus deque.
- [Sliding Window Median](https://leetcode.com/problems/sliding-window-median/) (hard). Median needs two heaps or an ordered set.
- [Max Value of Equation](https://leetcode.com/problems/max-value-of-equation/) (hard). Deque over (y - x).
- [Shortest Subarray with Sum at Least K](https://leetcode.com/problems/shortest-subarray-with-sum-at-least-k/) (hard). The deque holds running totals.
