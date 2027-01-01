## The problem

You are given an array of integers called `nums`. Some values in it may be repeated.

Return `true` if at least one value appears two or more times anywhere in the array. Return `false` if every value in the array is different from all the others.

The repeated values do not have to stand next to each other. You only have to answer yes or no; you do not have to say which value was repeated.

## Examples

### Example 1

[[example 1]]

The value 1 stands at index 0 and again at index 3, so there is a repeat and the answer is true.

### Example 2

[[example 2]]

1, 2 and 3 are all different, so the answer is false.

## Limits

- 1 ≤ nums.length ≤ 100,000
- -10^9 ≤ nums[i] ≤ 10^9

[[try-first]]

## Understand it first

Imagine checking guests at a door. For each new guest you ask one question: "Have I already let in someone with this name?" The whole problem is about answering that question quickly. The array itself is bad at it, because to find out whether it contains a value you must read it from the start.

## The limit that decides

100,000 values: comparing all pairs would be 5 billion steps.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Take the first number and compare it with every other number. Then take the second number and do the same, and so on. If two numbers at different positions are equal, return true. This is correct, because it looks at every possible pair. But 100,000 numbers have about 5 billion pairs, which is far too slow.

```js
function containsDuplicate(nums) {
  return nums.some((x, i) => nums.some((y, j) => i !== j && x === y));
}
```

## A better way

[[cost O(n log n) | O(n)]]

Sort the array first. Sorting puts equal values next to each other, so a repeat can only be hiding between neighbours. After sorting `[1, 2, 3, 1]` you get `[1, 1, 2, 3]`, and one walk comparing each item with the one before it finds the two 1s. Sorting costs O(n log n), and that is now the slowest part.

```js
function containsDuplicate(nums) {
  const sorted = [...nums].sort((a, b) => a - b);
  return sorted.some((x, i) => i > 0 && x === sorted[i - 1]);
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Keep a **set** of the numbers you have already seen. A set is a collection that can tell you "is this value inside?" in about one step, however many values it holds. It does this by hashing: it computes a position from the value and looks only there. So for each number, ask the set first. If the number is already there, you have found a repeat. If not, add it and move on.

## The solution, step by step

1. Create an empty set called `seen`.
1. Go through the numbers from left to right.
1. If the current number is already in `seen`, return true immediately.
1. Otherwise add it to `seen`.
1. If the loop ends, no number was ever met twice, so return false.

## The full code

```js
function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}
```

```py
def containsDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
```

```cpp
bool containsDuplicate(vector<int>& nums) {
    unordered_set<int> seen;
    for (int x : nums)
        if (!seen.insert(x).second) return true; // insert fails if present
    return false;
}
```

## Walk through an example

Take `nums = [1, 2, 3, 1]`.
1. Read 1. `seen` is empty, so 1 is new. `seen` becomes {1}.
1. Read 2. It is not in `seen`. `seen` becomes {1, 2}.
1. Read 3. It is not in `seen`. `seen` becomes {1, 2, 3}.
1. Read 1. It is in `seen`, so return true.

## Why it works, and what it costs

Each number costs one lookup and one insert, both about one step on average, so n numbers take O(n) time. In the worst case there is no repeat and the set holds all n numbers, so the memory is also O(n). You are paying with memory to save time, which is one of the most common trades in programming.

## What stays true at every step

Before each step, the set holds exactly the values that stand to the left. So a hit means that the same value really stood at an **earlier** place, and the number never meets itself.

## Common mistakes

- Adding the number before checking it. Then every number finds itself and the answer is always true. Check first, add second.
- Using an array for `seen` and asking `includes`. It looks the same, but each question reads the whole array again, so you are back to O(n²).

## An input that breaks a tempting shortcut

`nums = [1,2,1]`. Comparing only direct neighbours finds nothing here. The right answer is **true**. Neighbours are enough only after sorting.

## What the interviewer asks next

- **The data does not fit into memory?** Divide the values by hash into files. Equal values land in the same file, so check each file alone.
- **Equal values at most k places apart?** Keep only the last k values in the set.

## Remember this

Whenever you hear "have I seen this before?", reach for a set.

## Similar problems to practise

- [Contains Duplicate II](https://leetcode.com/problems/contains-duplicate-ii/) (easy). Repeats must be close: store the last index.
- [Contains Duplicate III](https://leetcode.com/problems/contains-duplicate-iii/) (hard). Close in value too: buckets.
- [Find the Duplicate Number](/problems/find-the-duplicate-number) (medium). No extra memory allowed.
- [Valid Sudoku](/problems/valid-sudoku) (medium). One set per row, column and box.
