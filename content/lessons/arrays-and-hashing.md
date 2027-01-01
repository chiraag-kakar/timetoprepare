---
sources: [["Python tutorial: data structures", "https://docs.python.org/3/tutorial/datastructures.html"], ["CP-Algorithms: string hashing", "https://cp-algorithms.com/string/string-hashing.html"]]
---

An **array** stores elements directly next to each other. If you know the position, you get the element in one step. But if you only know the value, you have to search. A **hash map** solves exactly this problem: it finds a value by its key in one step on average.

## How a hash map works
Imagine a cloakroom with 100 numbered hooks. In place of searching for a free hook, you calculate the number from the name of the guest. When the guest comes back, you calculate the same number again and go directly to the hook.

The calculation is called a **hash function**. Two names can get the same number. This is a **collision**. Then both hang on the same hook, and you have to compare the names there. As long as there are enough hooks, this happens rarely, so a search takes one step on average.

A **hash set** is the same without values. It only answers: "Is this in it?"

## When to use it
Look for these signs in the problem:

- You search for a **partner**: "two numbers that add up to 9".
- You search for a **repetition**: "does a value appear twice?"
- You **count**: "how often does each letter appear?"
- You **group**: "put the words with the same letters together".

## Example: does a value appear twice?
The simple way compares each element with all others: O(n²). With a set, one pass is enough:

```
seen = empty set
for each x in nums:
    if x is in seen: return true
    add x to seen
return false
```

For [3, 1, 4, 1]: add 3, add 1, add 4. The next 1 is already in the set, so the answer is true. You looked at each number once: O(n) time. The set needs O(n) memory. This is the typical exchange: **you pay with memory and win time**.

## Common mistakes
- Relying on an order. A hash map does not sort its keys.
- Using a list as a key in Python. Keys must not be changeable. Use a tuple or a text.
- Using a hash map when the keys are only small numbers or 26 letters. A simple array is faster.


## A failure, traced
“Group words with the same letters.” Ann uses the **sum** of the letter numbers as the key: a = 1, b = 2, and so on.

- “ad” gives 1 + 4 = 5. “bc” gives 2 + 3 = 5.
- Both land in the same group, although they have no letter in common.

The key forgot which letters were there. A key must be equal **exactly** when the things are equal for this question. The sorted word “ad” or the 26 counts are right.

## When not to use a hash map
- You need the **nearest** or next larger value. A hash map knows no order. Use a sorted list or a tree.
- The keys are small whole numbers, such as letters or ages. A plain array is several times faster.
- The data is sorted and memory is scarce. Two pointers need none.

**Worst case.** All keys on one hook: O(n) for each search. For n = 100,000 that is 5 billion steps in total. Say “O(1) on average”.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Contains Duplicate](/problems/contains-duplicate): remember what you have seen in a set.
2. [Two Sum](/problems/two-sum): look a partner up instead of searching for it.
3. [Group Anagrams](/problems/group-anagrams): design a key that is equal exactly when items belong together.
4. [Longest Consecutive Sequence](/problems/longest-consecutive-sequence): start work only where a run begins.
5. [Subarray Sum Equals K](/problems/subarray-sum-equals-k): see a range sum as a difference of two totals.

## The code to know by heart

[[solution contains-duplicate]]

## Interview questions
**When does a hash map become slow?** When many keys land on the same place. In the worst case, a search takes O(n). A good hash function spreads the keys evenly, and the table grows, usually to double the size, before it becomes too full.

**When is sorting better?** When you need the order anyway, or when there is little memory. Sorting costs O(n log n) time, but it can be done almost without additional memory.

**Your hash map suddenly needs O(n) per access. What could have happened?** Many keys land in the same bucket: a bad hash function, or an attacker who sends keys on purpose that collide. Languages protect themselves with a random starting value for texts. In C++, `unordered_map` with whole numbers has no such protection, and competitors exploit this.

**May a list be the key of a map?** Only if it cannot change afterwards. If it changes, its hash changes too, and you will not find it again. In Python, use a tuple. In JavaScript, a Map compares objects by identity, so turn the content into a text, with a separator.
