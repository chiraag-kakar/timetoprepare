## The problem

You have two arrays. All values are different, and every value of `nums1` also appears in `nums2`.

For each value of `nums1`, find it in `nums2` and return the first value to the right of it that is larger. If there is none, return -1.

## Examples

### Example 1

[[example 1]]

After 4 nothing larger comes. After 1 comes 3. After 2 nothing comes.

### Example 2

[[example 2]]

After 2 comes 3. After 4 nothing comes.

## Limits

- 1 ≤ nums1.length ≤ nums2.length ≤ 1,000
- All values in each array are different
- Every value of nums1 appears in nums2

[[try-first]]

## Understand it first

Think of people who stand in a line and look to the right. Each waits for the first person who is taller. A tall newcomer solves the problem of several shorter people at once. But whoever is still waiting must be taller than the ones who wait behind them.

## The limit that decides

With 1,000 values the simple way would pass. But the follow-up in the original question asks for O(n + m), and the harder problems of this kind need it.

## Start simple: brute force

[[cost O(m · n) | O(1)]]

For each asked value, find it and walk right until you meet a larger one. If the array falls, every walk goes to the end.

```js
function nextGreaterElement(nums1, nums2) {
  return nums1.map(x => nums2.slice(nums2.indexOf(x)).find(y => y > x) ?? -1);
}
```

```py
def nextGreaterElement(nums1, nums2):
    return [next((y for y in nums2[nums2.index(x):] if y > x), -1) for x in nums1]
```

## The best way: the key idea

[[cost O(n + m) | O(n)]]

Walk over `nums2` once and keep a stack of values that still wait. A new value is the answer for every smaller value on top of the stack. Take these off, then put the new value on top. The stack is always sorted, with the smallest on top.

## The solution, step by step

1. For each `x` in `nums2`: while the top is smaller than `x`, pop it and note that its answer is `x`.
1. Push `x`.
1. Values that never leave the stack have no larger one: -1.
1. Look up the answers for `nums1`.

## The full code

```js
function nextGreaterElement(nums1, nums2) {
  const greater = new Map(), waiting = [];
  for (const x of nums2) {
    while (waiting.length && waiting[waiting.length - 1] < x) greater.set(waiting.pop(), x);
    waiting.push(x);
  }
  return nums1.map(x => greater.get(x) ?? -1);
}
```

```py
def nextGreaterElement(nums1, nums2):
    greater, waiting = {}, []
    for x in nums2:
        while waiting and waiting[-1] < x:
            greater[waiting.pop()] = x
        waiting.append(x)
    return [greater.get(x, -1) for x in nums1]
```

```cpp
vector<int> nextGreaterElement(vector<int>& nums1, vector<int>& nums2) {
    unordered_map<int, int> greater_;
    vector<int> waiting;
    for (int x : nums2) {
        while (!waiting.empty() && waiting.back() < x) {
            greater_[waiting.back()] = x;
            waiting.pop_back();
        }
        waiting.push_back(x);
    }
    vector<int> out;
    for (int x : nums1) out.push_back(greater_.count(x) ? greater_[x] : -1);
    return out;
}
```

## Walk through an example

Take `nums2 = [1, 3, 4, 2]`.
1. 1 waits.
1. 3 comes: 1 gets 3. Now 3 waits.
1. 4 comes: 3 gets 4. Now 4 waits.
1. 2 comes: 4 is larger, so 2 waits too.
1. 4 and 2 stay without an answer. For `[4, 1, 2]` this gives `[-1, 3, -1]`.

## Why it works, and what it costs

Each value is pushed once and popped at most once, so the walk is O(n), even though there is a loop inside a loop.

## What stays true at every step

From bottom to top, the values on the stack get smaller, and none of them has met a larger value yet.

## Common mistakes

- Believing that a loop in a loop is always O(n²).
- Storing values when you need distances. Then store positions.
- Forgetting the ones that are still on the stack at the end.

## An input that breaks a tempting shortcut

`nums1 = [2]`, `nums2 = [2, 1, 3]`. If you only look at the direct neighbour, 1 is not larger and you return -1. The right answer is **3**.

## What the interviewer asks next

- **The array is a circle?** Walk over it twice and push only in the first round.
- **The next smaller value?** Turn the comparison around. This is half of the histogram problem.

## Remember this

“The next larger one” means: a stack of those who wait.

## Similar problems to practise

- [Daily Temperatures](/problems/daily-temperatures) (medium). Return the distance instead of the value.
- [Next Greater Element II](https://leetcode.com/problems/next-greater-element-ii/) (medium). The array is a circle: walk over it twice.
- [Largest Rectangle in Histogram](/problems/largest-rectangle-in-histogram) (hard). The next smaller value on both sides.
