## The problem

You have `n + 1` numbers. Each is between 1 and `n`. So at least one value must appear twice. In this problem exactly one value repeats, but it may appear more than twice.

Return it. Do not change the array, and use only constant extra memory.

## Examples

### Example 1

[[example 1]]

2 appears twice.

### Example 2

[[example 2]]

3 appears twice.

## Limits

- 1 ≤ n ≤ 100,000
- nums.length = n + 1
- 1 ≤ nums[i] ≤ n
- Exactly one value repeats, maybe several times

[[try-first]]

## Understand it first

Every value is also a valid position. So read `nums[i] = 4` as “from position i, go to position 4”. Then the array is a chain. Two positions with the same value point to the same place. That is exactly how a circle begins.

## The limit that decides

Three limits close three doors: do not change the array (no sorting), constant memory (no set), and one value repeated any number of times (no sum formula).

## Start simple: brute force

[[cost O(n) | O(n)]]

Put the values into a set. Simple and fast, but it needs memory for up to n values.

```js
function findDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return x;
    seen.add(x);
  }
}
```

```py
def findDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return x
        seen.add(x)
```

## A better way

[[cost O(n log n) | O(1)]]

Guess a value x and count how many numbers are at most x. If there are more than x, the repeated value is among them. Binary search finds it in about 17 rounds for 100,000 values.

## The best way: the key idea

[[cost O(n) | O(1)]]

Start at position 0. No value is 0, so nothing points back to it: position 0 is outside every circle. Follow the chain with a slow and a fast walker until they meet. Then start again from 0 with equal speed. They meet where two arrows arrive, and that position is the repeated value.

## The solution, step by step

1. Move `slow` by one arrow and `fast` by two, until they are equal.
1. Put `slow` back to 0.
1. Move both by one arrow until they are equal.
1. Return that position.

## The full code

```js
function findDuplicate(nums) {
  let slow = 0, fast = 0;
  do {
    slow = nums[slow];
    fast = nums[nums[fast]];
  } while (slow !== fast);
  for (slow = 0; slow !== fast; ) {
    slow = nums[slow];
    fast = nums[fast];
  }
  return slow;
}
```

```py
def findDuplicate(nums):
    slow = fast = 0
    while True:
        slow = nums[slow]
        fast = nums[nums[fast]]
        if slow == fast:
            break
    slow = 0
    while slow != fast:
        slow = nums[slow]
        fast = nums[fast]
    return slow
```

```cpp
int findDuplicate(vector<int>& nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    for (slow = 0; slow != fast; ) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
```

## Walk through an example

Take `[1, 3, 4, 2, 2]`. The chain is 0, 1, 3, 2, 4, 2, 4, …
1. slow 1, fast 3. slow 3, fast 4. slow 2, fast 4. slow 4, fast 4: they meet.
1. slow goes back to 0. Then 1 and 2, then 3 and 4, then 2 and 2. They meet at **2**.

## Why it works, and what it costs

The same proof as for the circle in a list. O(n) time, two numbers.

## What stays true at every step

In the second phase both walkers have the same distance to the beginning of the circle.

## Common mistakes

- Using the sum formula. It fails when the value appears three times.
- Sorting. That changes the array.
- Starting at a position other than 0. You could begin inside a circle.

## An input that breaks a tempting shortcut

`nums = [3, 3, 3, 3, 3]`. “Sum of all minus sum of 1 to n” gives 15 - 10 = 5. The right answer is **3**.

## What the interviewer asks next

- **May you change the array?** Then mark position `|x|` with a minus sign. The first one that is already marked is the answer.
- **Two different values repeat?** The walker finds only one. Use counting, or the sums of values and of squares.

## Remember this

Values that are valid positions make a linked list.

## Similar problems to practise

- [Linked List Cycle II](/problems/linked-list-cycle-ii) (medium). The same method on a real list.
- [Missing Number](/problems/missing-number) (easy). One number is missing and none repeats.
- [First Missing Positive](/problems/first-missing-positive) (hard). You may change the array: it becomes its own hash table.
