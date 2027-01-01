---
sources: [["CP-Algorithms: two pointers in linked lists", "https://cp-algorithms.com/others/tortoise_and_hare.html"]]
---

The **two pointers** technique uses two positions in an array, which move toward each other or in the same direction. It often turns two nested loops, O(n²), into a single pass, O(n).

## The idea
Suppose the array is sorted, and you are looking for two numbers with the sum 10. Put one pointer on the smallest number (left) and one on the largest (right).

- If the sum is too small, only a larger number helps. So move the left pointer to the right.
- If the sum is too large, only a smaller number helps. So move the right pointer to the left.
- If the sum is right, you are finished.

## Example
Take [1, 3, 4, 6, 8] and the target 10.

- 1 + 8 = 9, too small. Move left to 3.
- 3 + 8 = 11, too large. Move right to 6.
- 3 + 6 = 9, too small. Move left to 4.
- 4 + 6 = 10, found.

You looked at 4 pairs and not at all 10.

## Why no pair is missed
In the first step, the 1 was too small even with the largest number, 8. With every other number the sum would be smaller still. So the 1 can never be part of the solution, and you may drop it. Each step removes one number for a good reason.

## When to use it
- The array is **sorted**, or you may sort it, and you look for a pair or three numbers.
- You compare a text from both ends, as with a palindrome.
- You must change an array **in place**, without a second array. Then one pointer reads and the other one writes.

## Common mistakes
- Using it on an array that is not sorted. Then the reason for dropping numbers is missing.
- Forgetting to skip equal values when each solution may appear only once.
- Using `<=` in place of `<`, so that one element is paired with itself.


## Two forms, side by side

| Form | Movement | Example |
|---|---|---|
| From both ends | towards each other | a pair with a given sum, a palindrome |
| Reader and writer | same direction | remove duplicates, move zeros |

The second form in four lines:

```
write = 0
for read from 0 to the end:
    if nums[read] should stay:
        nums[write] = nums[read]; write = write + 1
```

Everything before `write` is finished. `write` never passes `read`, so nothing unread is overwritten.

## A failure, traced
[3, 1, 4, 6], target 7, **not sorted**. 3 + 6 = 9 is too large, so move right: 3 + 4 = 7. Lucky. Now the target 10 with [6, 1, 3, 4]: 6 + 4 = 10 is found at once. But the target 7: 6 + 4 = 10, too large. 6 + 3 = 9, too large. 6 + 1 = 7. Found again. And the target 5: 10, 9, 7 are all too large, and the pointers meet. **Not found, although 1 + 4 = 5 exists.** Tests can pass for a long time. Sort first, or use a hash map.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Valid Palindrome](/problems/valid-palindrome): close in from both ends.
2. [Move Zeroes](/problems/move-zeroes): read with one pointer and write with another.
3. [Two Sum II: the input is sorted](/problems/two-sum-ii-input-array-is-sorted): in a sorted array, each comparison rules out one value.
4. [3Sum](/problems/3sum): sort first, then skip repeats cleanly.
5. [Trapping Rain Water](/problems/trapping-rain-water): decide a position once its smaller side is known.

## The code to know by heart

[[template two-pointers-on-sorted-data]]

## Interview questions
**How do you show that a step is safe?** Show that every pair you skip is no better than the one you have just checked. In the example: if 1 + 8 is too small, then 1 plus any other number is also too small.

**A hash map also finds a pair in O(n). Why use two pointers?** Because they need no additional memory, and they also work for questions such as "the closest sum" or "all pairs smaller than the target".

**Prove that moving the shorter wall is right in "Container With Most Water".** The shorter wall has already met its most distant partner. Every other partner is nearer, and the height is still limited by the shorter wall. So no better pair with it exists, and it may go. A step in a two-pointer solution is right only if you can say **which** pairs you have just ruled out.

**Can you use two pointers if the array is not sorted?** Yes, if something else makes the direction clear, for example the walls above, or fast and slow in a list. If you sort first, remember the original places if they are asked for.
