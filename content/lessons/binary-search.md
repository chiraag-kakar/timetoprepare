---
sources: [["CP-Algorithms: binary search", "https://cp-algorithms.com/num_methods/binary_search.html"], ["Python: bisect", "https://docs.python.org/3/library/bisect.html"]]
---

**Binary search** finds something in a sorted list by dividing it in half again and again. For a million elements, it needs only about 20 steps.

## The idea
You look up a word in a thick dictionary. You open it in the middle. If your word comes earlier in the alphabet, the entire right half is useless. You open the left half in the middle, and so on.

Take [2, 5, 8, 12, 16, 23, 38] and search for 23.

- The middle is 12. 23 is larger, so go to the right half [16, 23, 38].
- The middle is 23. Found, after two steps.

## The general form
It is best to see binary search as the search for a **border**. Think of a row of answers that are first all "no" and then all "yes". You look for the **first yes**.

```
lo = first position, hi = last possible position
while lo < hi:
    mid = (lo + hi) / 2, rounded down
    if check(mid): hi = mid        // mid is yes, the first yes is here or earlier
    else: lo = mid + 1             // mid is no, the first yes is later
return lo
```

## Searching for an answer
The list does not have to exist. Example: a monkey eats k bananas per hour. What is the smallest speed with which it finishes in 8 hours? You do not know, but you can **check** each speed easily. If speed 5 is enough, then every higher speed is enough too. So the answers are no, no, no, yes, yes, yes. Search for the first yes.

You recognise such problems by the words "the smallest value so that..." or "the largest value so that...".

## Common mistakes
- Endless loops: if you set lo = mid, the search can stand still with two elements. Use lo = mid + 1.
- Overflow in C++ and Java: `lo + hi` can become larger than an int. Write `lo + (hi - lo) / 2`.
- Searching in an array that is not sorted.


## The two forms, once and for all

| | First yes | Last yes |
|---|---|---|
| Middle | round **down** | round **up** |
| Yes | `hi = mid` | `lo = mid` |
| No | `lo = mid + 1` | `hi = mid - 1` |
| Example | smallest speed that is enough | largest number whose square fits |

Learn the left one. You get the right one as “first no, minus one”.

## A failure, traced
Last yes with a middle that is rounded down: lo = 4, hi = 5. mid = 4, yes, so `lo = 4`. Nothing has changed. mid = 4 again, for ever. With rounding up: mid = 5, and the range shrinks.

## Before you search for an answer
Write three things on the board:

1. The smallest and the largest possible answer.
2. The test, with its cost.
3. The sentence: “If x works, x + 1 works, too.”

Cost = test · log(range). Example: 10,000 piles and speeds up to a billion: 10,000 · 30 = 300,000 steps.

**When not to use it:** if the answers change more than once, such as yes, no, yes. And for fewer than about 50 values: a loop is as fast and has no border mistakes.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Binary Search](/problems/binary-search): halve the range, and never lose the answer.
2. [Search Insert Position](/problems/search-insert-position): find the first position that is good.
3. [Find Minimum in Rotated Sorted Array](/problems/find-minimum-in-rotated-sorted-array): find where the order breaks.
4. [Koko Eating Bananas](/problems/koko-eating-bananas): search the answer, not the data.
5. [Median of Two Sorted Arrays](/problems/median-of-two-sorted-arrays): search for where to cut, not for a value.

## The code to know by heart

[[template binary-search]]

## Interview questions
**How do you avoid endless loops?** Use only one form and always the same promise, for example "hi is always a valid answer". Then hi = mid and lo = mid + 1, and the loop ends when both meet.

**Why is it O(log n)?** The number of possible places is halved in each step. After 20 halvings, a million has become one.

**How do you recognise that you can search for the answer itself?** By two signs: the question asks for the smallest or largest value for which something is possible, and "possible" changes only once from no to yes. Say this sentence aloud: "If speed 7 is enough, 8 is enough as well." If it is true, binary search works.

**Your loop never ends. Where do you look?** At two elements that are left. If `lo = mid` is possible and mid is rounded down, lo stays the same for ever. Either `lo = mid + 1`, or round up. Test every binary search with 0, 1 and 2 elements.
