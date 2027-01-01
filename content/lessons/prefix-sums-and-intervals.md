---
sources: [["CP-Algorithms: range sums and Fenwick trees", "https://cp-algorithms.com/data_structures/fenwick.html"]]
---

**Prefix sums** are running totals. If you calculate them once, you can find the sum of any part of an array with a single subtraction. The second half of this page is about **intervals**, such as meetings with a beginning and an end.

## Prefix sums
Think of the kilometre signs on a motorway. If your entrance is at kilometre 120 and your exit at 200, you have driven 80 kilometres. You do not have to measure each piece.

Take nums = [3, 1, 4, 2]. The running totals, beginning with 0, are [0, 3, 4, 8, 10]. The sum from index 1 to 2 is total[3] - total[1] = 8 - 3 = 5. This is indeed 1 + 4.

The preparation costs O(n) once, and after that each question costs O(1).

## Prefix sums with a hash map
Question: how many parts have the sum k? A part has the sum k exactly if **total now - an earlier total = k**. So with each new total, ask the map: how often did `total - k` appear before?

Take [1, 2, 3] and k = 3. The map begins with {0: 1}.

- Total 1: is there a -2? No.
- Total 3: is there a 0? Yes, once. This is the part [1, 2].
- Total 6: is there a 3? Yes, once. This is the part [3].
- The answer is 2.

This also works with negative numbers, where a sliding window fails.

## Intervals
Sort the intervals **by their beginning**. After that, only neighbours can overlap. Two intervals overlap if the second one begins before the first one ends.

- **Merge**: if the next one overlaps, extend the end to the larger end. Otherwise begin a new interval.
- **How many at the same time?** Add 1 at each beginning, subtract 1 at each end, and go through all the times in order. The largest value is the answer, for example the number of meeting rooms.

## Common mistakes
- An error of one with the index. A total array with an additional 0 at the front avoids it.
- When merging, simply taking the end of the second interval. [1, 10] and [2, 3] give [1, 10], not [1, 3].
- Not deciding whether [1, 2] and [2, 3] overlap. Ask.


## The opposite: many changes, one question
A **difference array** turns the idea around. Prefix sums: one preparation, many questions. Difference array: many changes of ranges, then one look at the result.

“Add 5 to the places 1 to 3” in an array of length 5: write +5 at 1 and -5 at 4. Then add up: [0, 5, 5, 5, 0]. Each change costs two steps, no matter how long the range is.

## Which tool?

| Values change? | Question | Tool |
|---|---|---|
| never | sum of a range, often | prefix sums |
| many ranges, then read once | final values | difference array |
| mixed with questions | sum of a range | Fenwick tree |
| never | how many parts have the sum k | prefix sums and a map |

## A failure, traced
[3, 4] and k = 3. The map begins **empty**. Total 3: is there a 0? No. Total 7: is there a 4? No. Answer 0, although [3] is right there. The missing entry is “sum 0, before the first element, once”.

**When not to use it:** for the maximum of a range. You cannot subtract a maximum.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Find Pivot Index](/problems/find-pivot-index): right = total - left - here.
2. [Subarray Sum Equals K](/problems/subarray-sum-equals-k): see a range sum as a difference of two totals.
3. [Product of Array Except Self](/problems/product-of-array-except-self): combine a left pass and a right pass.
4. [Car Pooling](/problems/car-pooling): record only where a value changes.

## The code to know by heart

[[solution car-pooling]]

## Interview questions
**Why do you put 0 into the map before you begin?** So that parts that begin at the very first element are found too. For them, nothing has to be subtracted, so the earlier total is 0.

**What if the array changes often?** Then all later totals would have to be recalculated. A Fenwick tree or a segment tree can do both, changes and sums, in O(log n).

**Count the parts whose sum is divisible by k.** Two prefix sums with the same remainder have a difference divisible by k. So count the remainders and not the sums, and begin with remainder 0 seen once. In JavaScript and C++, make negative remainders positive: `((x % k) + k) % k`.

**1,000 orders "add 5 to positions l to r", and at the end you want the array.** A difference array: +5 at l, -5 at r + 1, and add everything up once at the end. O(n + orders) and not O(n · orders). It is the prefix sum in reverse.
