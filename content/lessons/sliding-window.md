---
sources: [["CP-Algorithms: minimum of a sliding window", "https://cp-algorithms.com/data_structures/stack_queue_modification.html"]]
---

A **sliding window** is a part of an array or a text without gaps. It has a left and a right end. You move these ends over the data and always know what is inside, without calculating everything again.

## The idea
Imagine you look at a street through a car window. When the car drives on, one house comes into view and one disappears. You do not have to look at all the houses again. You only update what has changed.

There are two kinds:

- **Fixed size**: "the largest sum of 3 neighbours". One element enters, one leaves.
- **Changing size**: "the longest part with at most 2 different letters". The right end grows, and the left end follows when the rule is broken.

## The pattern for a changing size
```
left = 0
for right from 0 to the end:
    add element[right] to the window
    while the window breaks the rule:
        remove element[left], left = left + 1
    best = max(best, right - left + 1)
```

## Example: the longest part without a repeated letter
Take "abca".

- a, ab, abc: everything is different. best = 3.
- The next a breaks the rule. Remove the first a from the left. The window is "bca", again 3.
- The answer is 3.

## Why it is O(n), although there is a loop inside a loop
The right end moves n times. The left end also only moves to the right, so at most n times in total. Together this is at most 2n steps.

## When it does not work
Making the window larger must only make things "worse", and making it smaller must only make them "better". With a sum and **negative numbers** this is not true: a larger window can have a smaller sum. Then use prefix sums with a hash map.

## Common mistakes
- Shrinking with `if` where `while` is needed. Sometimes several elements must leave.
- Updating the answer at the wrong moment (see the question below).
- Calculating the content again from scratch after each step.


## Longest or shortest: where the measurement stands

| | Shrink while… | Measure |
|---|---|---|
| Longest that is still fine | the window is broken | **after** shrinking |
| Shortest that is enough | the window is enough | **inside** the loop, before removing |

Swap these two and most tests fail by one.

## Counting windows
“How many parts have at most k different values?” For each right end, every start from `left` to `right` is fine. So add `right - left + 1`. With [1, 2, 1] and k = 2: 1 + 2 + 3 = 6 parts.

**Exactly** k does not shrink evenly. Calculate “at most k” minus “at most k - 1”. Here: 6 minus 3 (the three single values) = 3.

## A failure, traced
Shortest part with a sum of at least 3 in [4, -2, 3]. The window [4] is enough: length 1, correct. Now [2, -1, 2], and again at least 3. Sums: 2, 1, 3. The window grows to all three: length 3, correct here. But with [-1, 4, -2, …] removing the first value makes the sum **larger**. So “too small, so grow” and “large enough, so shrink” are no longer true, and the method misses answers. With negative numbers use running sums.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Maximum Average Subarray I](/problems/maximum-average-subarray-i): One value comes in, one goes out.
2. [Longest Substring Without Repeating Characters](/problems/longest-substring-without-repeating-characters): grow and shrink a window under one rule.
3. [Minimum Size Subarray Sum](/problems/minimum-size-subarray-sum): grow until it is enough, then shrink while it is still enough.
4. [Longest Repeating Character Replacement](/problems/longest-repeating-character-replacement): turn a rule into a cost that must stay under a limit.
5. [Minimum Window Substring](/problems/minimum-window-substring): find the shortest window, not the longest.

## The code to know by heart

[[template sliding-window-longest-valid]]

## Interview questions
**What is different between the longest and the shortest window?** For the longest, you update the answer **after** the rule is fulfilled again. For the shortest, such as "the shortest part with a sum of at least 7", you update it **while** the rule is fulfilled, just before you remove the left element.

**Why does the window fail with negative numbers?** The window relies on this: growing makes the sum larger, shrinking makes it smaller. With a negative number, growing can make it smaller. Then you no longer know which edge should move. Use prefix sums with a map, or a monotonic deque for "the shortest part with a sum of at least k".

**How do you count parts with exactly k different values?** One window per right edge is not enough, because several left edges can be valid. Calculate "at most k" minus "at most k - 1". Each of the two is a normal window.
