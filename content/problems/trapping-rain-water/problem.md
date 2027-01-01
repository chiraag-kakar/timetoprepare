## The problem

You are given an array `height` of non-negative integers. It describes a landscape seen from the side: at each position stands a bar of width 1 with the given height, and the bars stand directly next to each other.

It rains until everything is full. Water stays in the hollows between higher bars and flows off at the left and right ends. Return the total number of water units that are trapped.

## Examples

### Example 1

[[example 1]]

One unit stands above index 2, four units lie in the hollow between index 3 and 7, and one unit stands above index 9. That is 6 together.

### Example 2

[[example 2]]

Between the 4 on the left and the 5 on the right, the water stands at height 4: 2 + 4 + 1 + 2 = 9.

## Limits

- 1 ≤ n ≤ 20,000
- 0 ≤ height[i] ≤ 100,000

[[try-first]]

## Understand it first

Do not look at the lakes as a whole. Stand on a single bar and ask how high the water is **here**. Water would flow away over the lower of the two sides. So the water level is the smaller of two numbers: the tallest bar to the left and the tallest bar to the right. The water on this bar is that level minus the bar's own height.

## The limit that decides

Heights up to 100,000, so filling level by level is too slow.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each bar, search to the left for the tallest bar and to the right for the tallest bar. Take the smaller one and subtract the height. Each bar needs a walk over the entire array, so this is O(n²).

```js
function trap(height) {
  let water = 0;
  for (let i = 0; i < height.length; i++) {
    const left = Math.max(...height.slice(0, i + 1));
    const right = Math.max(...height.slice(i));
    water += Math.min(left, right) - height[i];
  }
  return water;
}
```

```py
def trap(height):
    water = 0
    for i in range(len(height)):
        left = max(height[:i + 1])
        right = max(height[i:])
        water += min(left, right) - height[i]
    return water
```

```cpp
int trap(vector<int>& height) {
    int water = 0;
    for (int i = 0; i < height.size(); i++) {
        int left = *max_element(height.begin(), height.begin() + i + 1);
        int right = *max_element(height.begin() + i, height.end());
        water += min(left, right) - height[i];
    }
    return water;
}
```

## A better way

[[cost O(n) | O(n)]]

The tallest bar to the left of position i can be calculated from the value at position i - 1. So fill one array with the tallest from the left and another with the tallest from the right, and then add up the water in a third walk. This takes O(n) time and O(n) memory. It is a perfectly good answer.

```js
function trap(height) {
  const n = height.length, left = [...height], right = [...height];
  for (let i = 1; i < n; i++) left[i] = Math.max(left[i], left[i - 1]);
  for (let i = n - 2; i >= 0; i--) right[i] = Math.max(right[i], right[i + 1]);
  return height.reduce((sum, h, i) => sum + Math.min(left[i], right[i]) - h, 0);
}
```

```py
def trap(height):
    n = len(height)
    left, right = height[:], height[:]
    for i in range(1, n):
        left[i] = max(left[i], left[i - 1])
    for i in range(n - 2, -1, -1):
        right[i] = max(right[i], right[i + 1])
    return sum(min(left[i], right[i]) - height[i] for i in range(n))
```

```cpp
int trap(vector<int>& height) {
    int n = height.size(), water = 0;
    vector<int> left = height, right = height;
    for (int i = 1; i < n; i++) left[i] = max(left[i], left[i - 1]);
    for (int i = n - 2; i >= 0; i--) right[i] = max(right[i], right[i + 1]);
    for (int i = 0; i < n; i++) water += min(left[i], right[i]) - height[i];
    return water;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

You only need the **smaller** of the two maxima. Put one pointer at each end and look at the two bars. If the left bar is lower than the right one, then there is something at least that high on the right side. So the water at the left position is limited only by the tallest bar on the left, which you already know. Settle this position and move the pointer. If the right bar is lower or equal, do the same on the right.

## The solution, step by step

1. Set lo = 0, hi = last index, leftMax = 0, rightMax = 0, water = 0.
1. While lo < hi: if `height[lo] < height[hi]`, work on the left side.
1. Left side: update leftMax with `height[lo]`, add leftMax - `height[lo]` to water, move lo right.
1. Otherwise the right side: update rightMax with `height[hi]`, add rightMax - `height[hi]`, move hi left.

## The full code

```js
function trap(height) {
  let lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    if (height[lo] < height[hi]) {
      leftMax = Math.max(leftMax, height[lo]);
      water += leftMax - height[lo++];
    } else {
      rightMax = Math.max(rightMax, height[hi]);
      water += rightMax - height[hi--];
    }
  }
  return water;
}
```

```py
def trap(height):
    lo, hi = 0, len(height) - 1
    left_max = right_max = water = 0
    while lo < hi:
        if height[lo] < height[hi]:
            left_max = max(left_max, height[lo])
            water += left_max - height[lo]
            lo += 1
        else:
            right_max = max(right_max, height[hi])
            water += right_max - height[hi]
            hi -= 1
    return water
```

```cpp
int trap(vector<int>& height) {
    int lo = 0, hi = (int)height.size() - 1, leftMax = 0, rightMax = 0, water = 0;
    while (lo < hi) {
        if (height[lo] < height[hi]) {
            leftMax = max(leftMax, height[lo]);
            water += leftMax - height[lo++];
        } else {
            rightMax = max(rightMax, height[hi]);
            water += rightMax - height[hi--];
        }
    }
    return water;
}
```

## Walk through an example

Take `[3, 0, 2, 4]`.
1. lo at 3, hi at 4: the left is lower. leftMax = 3, water + 0.
1. lo at 0, hi at 4: the left is lower. leftMax stays 3, water + 3 = 3.
1. lo at 2, hi at 4: the left is lower. leftMax stays 3, water + 1 = 4.
1. lo meets hi. The answer is 4.

## Why it works, and what it costs

Every step settles one bar, so the time is O(n), with four variables and O(1) memory. Why is it safe to ignore the other side? We always move the pointer at the lower bar. So when we settle a bar on the left, the bar at hi is higher than it, and also at least as high as leftMax. The left side is the limit.

## What stays true at every step

If `maxLeft <= maxRight`, the water above the left bar is `maxLeft - height`. It does not matter what lies in the middle: on the right there is certainly a wall that is at least as high. So this bar is finished, and the pointer may move on.

## Common mistakes

- Adding the water before updating the maximum. You would add negative amounts at tall bars.
- Counting water on the outermost bars. Nothing holds it there, and the formula correctly gives 0.

## An input that breaks a tempting shortcut

`height = [3,1,1,1,3]`. It is tempting to look only at the direct neighbours of each bar. Then you find 0. The right answer is **6**, because the wall that holds the water can stand far away.

## What the interviewer asks next

- **In two dimensions?** Start with a heap of the border cells and always continue from the lowest.
- **The heights arrive as a stream?** Use a stack: a higher wall settles everything below it.

## Remember this

The water over a bar = the lower of its two tallest neighbours' walls minus its own height.

## Similar problems to practise

- [Container With Most Water](/problems/container-with-most-water) (medium). One pair of walls, no bars in between.
- [Trapping Rain Water II](https://leetcode.com/problems/trapping-rain-water-ii/) (hard). On a grid: always process the lowest boundary cell, using a heap.
- [Largest Rectangle in Histogram](/problems/largest-rectangle-in-histogram) (hard). Needs the nearest smaller bar, so a monotonic stack.
- [Product of Array Except Self](/problems/product-of-array-except-self) (medium). The same left and right precompute idea.
- [Candy](/problems/candy) (hard). Two sweeps, one from each side.
