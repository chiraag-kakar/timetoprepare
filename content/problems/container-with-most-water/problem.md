## The problem

You are given an array `height` with `n` numbers. Imagine a vertical line at each position i, standing on the ground, with height `height[i]`.

Choose two of these lines. Together with the ground they form a container. Water fills it up to the **shorter** of the two lines, because above that it would flow out. The amount of water is the distance between the lines times the height of the shorter one.

Return the largest amount of water that any two lines can hold. The container cannot be tilted, and lines standing in between do not matter.

## Examples

### Example 1

[[example 1]]

The lines at index 1 (height 8) and index 8 (height 7) are 7 apart. The water stands 7 high, so the amount is 7 × 7 = 49.

### Example 2

[[example 2]]

Two lines of height 1 at distance 1 hold 1 × 1 = 1.

## Limits

- 2 ≤ height.length ≤ 100,000
- 0 ≤ height[i] ≤ 10,000

[[try-first]]

## Understand it first

Two things make a container good: width and height. The widest container uses the first and the last line. Every other container is narrower, so it can only win if its shorter line is taller. This tells you which lines you may forget.

## The limit that decides

100,000 lines: 5 billion pairs are too many.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Calculate the water for every pair of lines and keep the largest result. This is simple and correct, but 100,000 lines have about 5 billion pairs.

```js
function maxArea(height) {
  let best = 0;
  for (let i = 0; i < height.length; i++)
    for (let j = i + 1; j < height.length; j++)
      best = Math.max(best, (j - i) * Math.min(height[i], height[j]));
  return best;
}
```

```py
def maxArea(height):
    best = 0
    for i in range(len(height)):
        for j in range(i + 1, len(height)):
            best = max(best, (j - i) * min(height[i], height[j]))
    return best
```

```cpp
int maxArea(vector<int>& height) {
    int best = 0;
    for (int i = 0; i < height.size(); i++)
        for (int j = i + 1; j < height.size(); j++)
            best = max(best, (j - i) * min(height[i], height[j]));
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Start with the widest pair, the first and the last line. Write down its water. Now **give up the shorter line** and move that pointer inward. Why the shorter one? Suppose the left line is shorter. Any other container with this left line would be narrower, and the water could still not stand higher than this line. So this line has already shown its best result and can be thrown away. That removes many pairs at once.

## The solution, step by step

1. Set lo to the first line and hi to the last line, best = 0.
1. While lo < hi: calculate (hi - lo) × the smaller of the two heights, and update best.
1. If the left line is shorter, move lo right. Otherwise move hi left.
1. When the pointers meet, return best.

## The full code

```js
function maxArea(height) {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    best = Math.max(best, (hi - lo) * Math.min(height[lo], height[hi]));
    if (height[lo] < height[hi]) lo++;
    else hi--;
  }
  return best;
}
```

```py
def maxArea(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, (hi - lo) * min(height[lo], height[hi]))
        if height[lo] < height[hi]:
            lo += 1
        else:
            hi -= 1
    return best
```

```cpp
int maxArea(vector<int>& height) {
    int lo = 0, hi = height.size() - 1, best = 0;
    while (lo < hi) {
        best = max(best, (hi - lo) * min(height[lo], height[hi]));
        if (height[lo] < height[hi]) lo++;
        else hi--;
    }
    return best;
}
```

## Walk through an example

Take `[1, 8, 6, 5, 7]`.
1. Lines 0 and 4: width 4, heights 1 and 7. Water 4 × 1 = 4. The left line is shorter, so lo = 1.
1. Lines 1 and 4: width 3, heights 8 and 7. Water 3 × 7 = 21, the best so far. The right line is shorter, so hi = 3.
1. Lines 1 and 3: width 2, heights 8 and 5. Water 10. hi = 2.
1. Lines 1 and 2: width 1, heights 8 and 6. Water 6. The pointers then meet. The answer is 21.

## Why it works, and what it costs

Every step throws one line away, so there are n - 1 steps: O(n) time, O(1) memory. If both lines are equally high, you may move either one. A better container would need two taller lines inside, and it will still be found.

## What stays true at every step

The shorter wall has already been measured with its **widest** partner. Every other partner is nearer, and the water cannot rise above the shorter wall. So this wall is finished, and no better pair is lost when you move on.

## Common mistakes

- Moving the taller line. That can skip the best container, because the taller line may still be useful.
- Mixing this up with Trapping Rain Water. There, all the bars in between take up space. Here they do not matter.

## An input that breaks a tempting shortcut

`height = [5,9,9,5]`. The two highest walls stand next to each other and give 9. The right answer is **15**: width can be worth more than height.

## What the interviewer asks next

- **Why may you move the shorter side?** It can never do better with any line between, because the width only shrinks.
- **Return the two positions?** Store them at each new best.

## Remember this

Start as wide as possible, and always give up the side that limits you.

## Similar problems to practise

- [Trapping Rain Water](/problems/trapping-rain-water) (hard). Every bar holds water now, not just one pair.
- [Boats to Save People](https://leetcode.com/problems/boats-to-save-people/) (medium). Sort, then pair the heaviest with the lightest.
- [Squares of a Sorted Array](https://leetcode.com/problems/squares-of-a-sorted-array/) (easy). The largest square is at one of the two ends.
- [Bag of Tokens](https://leetcode.com/problems/bag-of-tokens/) (medium). Spend from the small end, sell from the large end.
