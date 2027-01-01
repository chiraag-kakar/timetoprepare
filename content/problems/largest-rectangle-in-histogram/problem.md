## The problem

You are given an array `heights`. It describes a bar chart in which all bars stand next to each other and each has the width 1.

Find the largest rectangle that fits completely inside the bars, and return its **area**. The rectangle stands on the ground, may cover several neighbouring bars, and can be only as high as the lowest bar it covers.

## Examples

### Example 1

[[example 1]]

The bars with heights 5 and 6 together contain a rectangle with height 5 and width 2: the area is 10.

### Example 2

[[example 2]]

The bar with height 4 alone gives 4. Both bars together give 2 × 2 = 4.

## Limits

- 1 ≤ heights.length ≤ 100,000
- 0 ≤ heights[i] ≤ 10,000

[[try-first]]

## Understand it first

Every best rectangle is as high as one of its bars, the lowest one it covers. So ask each bar: "If the rectangle is exactly as high as I am, how wide can it get?" It can grow to the left and to the right until it meets a bar that is lower. So for each bar you need the **nearest lower bar on both sides**.

## The limit that decides

100,000 bars: each pair would be 5 billion.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Fix a left end, move the right end step by step, and keep the lowest height so far. The area is width × lowest height. This checks all O(n²) ranges.

```js
function largestRectangleArea(heights) {
  let best = 0;
  for (let i = 0; i < heights.length; i++) {
    let low = Infinity;
    for (let j = i; j < heights.length; j++) {
      low = Math.min(low, heights[j]);
      best = Math.max(best, low * (j - i + 1));
    }
  }
  return best;
}
```

```py
def largestRectangleArea(heights):
    best = 0
    for i in range(len(heights)):
        low = heights[i]
        for j in range(i, len(heights)):
            low = min(low, heights[j])
            best = max(best, low * (j - i + 1))
    return best
```

```cpp
int largestRectangleArea(vector<int>& heights) {
    int best = 0;
    for (int i = 0; i < heights.size(); i++) {
        int low = heights[i];
        for (int j = i; j < heights.size(); j++) {
            low = min(low, heights[j]);
            best = max(best, low * (j - i + 1));
        }
    }
    return best;
}
```

## A better way

[[cost O(n) | O(n)]]

For each bar, find the nearest lower bar on the left with a stack, and in a second pass the nearest lower bar on the right. The width is right - left - 1. This is O(n) and easy to explain.

```js
function largestRectangleArea(heights) {
  const n = heights.length, left = [], right = new Array(n);
  let stack = [];
  for (let i = 0; i < n; i++) {
    while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) stack.pop();
    left[i] = stack.length ? stack[stack.length - 1] : -1;
    stack.push(i);
  }
  stack = [];
  for (let i = n - 1; i >= 0; i--) {
    while (stack.length && heights[stack[stack.length - 1]] >= heights[i]) stack.pop();
    right[i] = stack.length ? stack[stack.length - 1] : n;
    stack.push(i);
  }
  return Math.max(...heights.map((h, i) => h * (right[i] - left[i] - 1)));
}
```

```py
def largestRectangleArea(heights):
    n = len(heights)
    left, right, stack = [-1] * n, [n] * n, []
    for i in range(n):
        while stack and heights[stack[-1]] >= heights[i]:
            stack.pop()
        if stack:
            left[i] = stack[-1]
        stack.append(i)
    stack = []
    for i in range(n - 1, -1, -1):
        while stack and heights[stack[-1]] >= heights[i]:
            stack.pop()
        if stack:
            right[i] = stack[-1]
        stack.append(i)
    return max((heights[i] * (right[i] - left[i] - 1) for i in range(n)), default=0)
```

```cpp
int largestRectangleArea(vector<int>& heights) {
    int n = heights.size(), best = 0;
    vector<int> left(n, -1), right(n, n), stack;
    for (int i = 0; i < n; i++) {
        while (!stack.empty() && heights[stack.back()] >= heights[i]) stack.pop_back();
        if (!stack.empty()) left[i] = stack.back();
        stack.push_back(i);
    }
    stack.clear();
    for (int i = n - 1; i >= 0; i--) {
        while (!stack.empty() && heights[stack.back()] >= heights[i]) stack.pop_back();
        if (!stack.empty()) right[i] = stack.back();
        stack.push_back(i);
    }
    for (int i = 0; i < n; i++) best = max(best, heights[i] * (right[i] - left[i] - 1));
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Do both in one pass. Keep a stack of bars with rising heights. When a new bar is lower than the top, the top bar cannot grow any further to the right. So its right limit is the new bar, and its left limit is the bar **below it on the stack**, because everything in between was higher and has been removed. Now you know its width, so pop it and calculate the area.

## The solution, step by step

1. Go through the bars, and at the end add an imaginary bar of height 0, which clears the stack.
1. While the top bar is at least as high as the current one: pop it. Its height is h.
1. Its left limit is the new top of the stack, or -1 if the stack is empty.
1. The width is i - left - 1. Update the best area with h × width.
1. Push the current index.

## The full code

```js
function largestRectangleArea(heights) {
  const stack = []; // indices, heights rise from bottom to top
  let best = 0;
  for (let i = 0; i <= heights.length; i++) {
    const now = i === heights.length ? 0 : heights[i];
    while (stack.length && heights[stack[stack.length - 1]] >= now) {
      const height = heights[stack.pop()];
      const left = stack.length ? stack[stack.length - 1] : -1;
      best = Math.max(best, height * (i - left - 1));
    }
    stack.push(i);
  }
  return best;
}
```

```py
def largestRectangleArea(heights):
    stack = []  # indices, heights rise from bottom to top
    best = 0
    for i in range(len(heights) + 1):
        now = heights[i] if i < len(heights) else 0
        while stack and heights[stack[-1]] >= now:
            height = heights[stack.pop()]
            left = stack[-1] if stack else -1
            best = max(best, height * (i - left - 1))
        stack.append(i)
    return best
```

```cpp
int largestRectangleArea(vector<int>& heights) {
    vector<int> stack; // indices, heights rise from bottom to top
    int n = heights.size(), best = 0;
    for (int i = 0; i <= n; i++) {
        int now = i == n ? 0 : heights[i];
        while (!stack.empty() && heights[stack.back()] >= now) {
            int height = heights[stack.back()];
            stack.pop_back();
            int left = stack.empty() ? -1 : stack.back();
            best = max(best, height * (i - left - 1));
        }
        stack.push_back(i);
    }
    return best;
}
```

## Walk through an example

Take `[2, 1, 5, 6, 2, 3]`. The stack contains indices.
1. i 0 (2): push. i 1 (1): pop the 2: left -1, width 1, area 2. Push.
1. i 2 (5) and i 3 (6): push both.
1. i 4 (2): pop the 6: left is index 2, width 1, area 6. Pop the 5: left is index 1, width 4 - 1 - 1 = 2, area 10. Push.
1. i 5 (3): push.
1. End (0): pop the 3: width 1, area 3. Pop the 2: left is index 1, width 6 - 1 - 1 = 4, area 8. Pop the 1: width 6, area 6.
1. The best area is 10.

## Why it works, and what it costs

Each bar is pushed once and popped once: O(n) time. The stack needs O(n) memory.

## What stays true at every step

The heights on the stack always rise. For the bar on top, the one below it is the nearest **lower** one on the left. When a lower bar arrives, it is the nearest lower one on the right. At this moment, both limits of the top bar are known, so its rectangle can be calculated.

## Common mistakes

- Forgetting the bar of height 0 at the end. Bars that never meet a lower bar are then never counted.
- Using i - index of the popped bar as the width. The rectangle may also reach to the left. Use the new top as the left limit.

## An input that breaks a tempting shortcut

`heights = [1,2,3]`. If you calculate only when a lower bar arrives, and forget what is left on the stack at the end, you find 0. The right answer is **4**. A bar of height 0 at the end empties the stack by itself.

## What the interviewer asks next

- **In a grid of 0 and 1?** Build a histogram for each row and use this solution for each.
- **Why a bar of height 0 at the end?** It clears the stack, so no special code is needed after the loop.

## Remember this

When a lower bar comes, all higher bars on the stack are finished, and you know both of their limits.

## Similar problems to practise

- [Maximal Rectangle](https://leetcode.com/problems/maximal-rectangle/) (hard). Each grid row becomes a histogram.
- [Maximal Square](/problems/maximal-square) (medium). Only squares, so a simple DP is enough.
- [Sum of Subarray Minimums](/problems/sum-of-subarray-minimums) (medium). Same limits; count subarrays instead of area.
- [Maximum Score of a Good Subarray](https://leetcode.com/problems/maximum-score-of-a-good-subarray/) (hard). The rectangle must include index k.
- [Sum of Subarray Ranges](https://leetcode.com/problems/sum-of-subarray-ranges/) (medium). Run it for maximums and for minimums, then subtract.
