## The problem

You are given an array `nums` with `n` integers.

The **majority element** is the value that appears more than `n / 2` times, so it fills more than half of the array. Find it and return it. You may assume that every input contains such a value.

Follow-up: can you solve it in O(n) time with only O(1) extra memory, that is, without storing a count for every value?

## Examples

### Example 1

[[example 1]]

3 appears twice in an array of three numbers. Two is more than 3 / 2 = 1.5, so 3 is the majority.

### Example 2

[[example 2]]

2 appears four times in an array of seven numbers. Four is more than 3.5, so the answer is 2.

## Limits

- 1 ≤ n ≤ 50,000
- -10^9 ≤ nums[i] ≤ 10^9

[[try-first]]

## Understand it first

"More than half" is a very strong promise. It means the majority value has more copies than **all other values together**. Imagine an election where one candidate has more votes than everybody else combined. Even if every other voter teams up against them, they still win. The best solution uses exactly this.

## The limit that decides

The winner appears in more than half of the places. Without this promise the method is wrong.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each value, count how often it appears by reading the entire array. Return the first one whose count is above n / 2. Counting takes n steps and you may have to do it n times, so this is O(n²).

```js
function majorityElement(nums) {
  return nums.find(x => nums.filter(y => y === x).length > nums.length / 2);
}
```

## A better way

[[cost O(n) | O(n)]]

Count all values in one pass with a map from value to count. As soon as a count goes above n / 2, return that value. This is O(n) time, but the map may need to store many different values, so it uses O(n) memory.

```js
function majorityElement(nums) {
  const count = new Map();
  for (const x of nums) {
    count.set(x, (count.get(x) || 0) + 1);
    if (count.get(x) > nums.length / 2) return x;
  }
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Let different values **cancel each other out**. Hold one candidate and a number of votes. Each time you meet the candidate, add a vote. Each time you meet another value, remove a vote: one copy of the candidate and one other value have cancelled out. When the votes reach zero, everything so far has cancelled, so take the next number as the new candidate. The majority has more copies than all others together, so it cannot be cancelled completely, and it is what remains. This is called Boyer-Moore voting.

## The solution, step by step

1. Start with no candidate and 0 votes.
1. For each number: if the votes are 0, make this number the candidate.
1. If the number equals the candidate, add one vote. Otherwise remove one vote.
1. At the end, return the candidate.

## The full code

```js
function majorityElement(nums) {
  let candidate = null, votes = 0;
  for (const x of nums) {
    if (votes === 0) candidate = x;
    votes += x === candidate ? 1 : -1;
  }
  return candidate;
}
```

```py
def majorityElement(nums):
    candidate, votes = None, 0
    for x in nums:
        if votes == 0:
            candidate = x
        votes += 1 if x == candidate else -1
    return candidate
```

```cpp
int majorityElement(vector<int>& nums) {
    int candidate = 0, votes = 0;
    for (int x : nums) {
        if (votes == 0) candidate = x;
        votes += x == candidate ? 1 : -1;
    }
    return candidate;
}
```

## Walk through an example

Take `[2, 2, 1, 1, 1, 2, 2]`.
1. 2: votes are 0, so the candidate is 2. Votes 1.
1. 2: same as the candidate. Votes 2.
1. 1: different. Votes 1.
1. 1: different. Votes 0. The two 2s and the two 1s have cancelled.
1. 1: votes are 0, so the candidate is now 1. Votes 1.
1. 2: different. Votes 0.
1. 2: votes are 0, so the candidate is 2. Votes 1.
1. End: the candidate is 2, which is correct.

## Why it works, and what it costs

One pass and two variables: O(n) time and O(1) memory. The candidate may be wrong in the middle, and that is fine. Only the end counts, and it relies on the promise that a majority exists.

## What stays true at every step

Each cancelled pair consists of two **different** values, so at most one of them is the majority. Whoever has more than half cannot be cancelled completely by all the others together. So this value is left at the end.

## Common mistakes

- Trusting the result when no majority is promised. For `[1, 2, 3]` the method answers 3, which is not a majority. In that case count the candidate in a second pass.
- Changing the candidate when votes are still above zero.

## An input that breaks a tempting shortcut

`nums = [1,2,3]`. No value has more than half here. The voting still ends with some candidate, in this case **3**. The method does not **prove** a majority, it only finds the candidate. If the question does not promise one, count again at the end.

## What the interviewer asks next

- **Is the promise not given?** Walk once more and count the candidate.
- **All values with more than a third?** Keep two candidates and two counters, then check both.

## Remember this

If one value is more than half, pair off unequal values and see who is left standing.

## Similar problems to practise

- [Majority Element II](https://leetcode.com/problems/majority-element-ii/) (medium). More than a third: two candidates.
- [First Unique Character in a String](https://leetcode.com/problems/first-unique-character-in-a-string/) (easy). Count first, then scan for a count of 1.
- [Intersection of Two Arrays](https://leetcode.com/problems/intersection-of-two-arrays/) (easy). A set of one, look up the other.
- [Ransom Note](https://leetcode.com/problems/ransom-note/) (easy). Subtract counts.
- [Degree of an Array](https://leetcode.com/problems/degree-of-an-array/) (easy). Count, first position and last position.
