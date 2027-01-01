## The problem

You are given an array `nums`. All its integers are different. Return **all possible subsets** of `nums`. This collection is also called the power set.

A subset contains any selection of the numbers: none of them, some of them, or all of them. The order inside a subset does not matter, so `[1, 2]` and `[2, 1]` are the same subset. No subset may appear twice in the result. You may return the subsets in any order.

## Examples

### Example 1

[[example 1]]

Three numbers give 2 · 2 · 2 = 8 subsets, from the empty one to the complete one.

### Example 2

[[example 2]]

One number gives two subsets: without it and with it.

## Limits

- 1 ≤ nums.length ≤ 10
- -10 ≤ nums[i] ≤ 10

[[try-first]]

## Understand it first

Imagine you pack a bag, and three things lie in front of you. For each thing you decide: take it, or leave it. Each different series of decisions gives a different bag. With n things there are 2ⁿ bags. You have to list them all, so the real task is to go through all the decisions **in an orderly way**, without forgetting or repeating any.

## The limit that decides

Only 10 values: 1,024 subsets.

## Start simple: brute force

[[cost O(n·2ⁿ) | O(n·2ⁿ)]]

Begin with a list that contains only the empty set. For each number, copy every set that you have so far, and add the number to each copy. The list doubles each time. It is simple, but all the sets must be kept and copied while you work.

```js
function subsets(nums) {
  let out = [[]];
  for (const x of nums) out = out.concat(out.map(set => [...set, x]));
  return out;
}
```

```py
def subsets(nums):
    result = [[]]
    for x in nums:
        result += [chosen + [x] for chosen in result]
    return result
```

```cpp
vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> result = {{}};
    for (int x : nums)
        for (int i = 0, size = result.size(); i < size; i++) {
            vector<int> with = result[i];
            with.push_back(x);
            result.push_back(with);
        }
    return result;
}
```

## A better way

[[cost O(n·2ⁿ) | O(n)]]

Count from 0 to 2ⁿ - 1 and look at the bits of each count. If bit i is 1, the number at index i is in the subset. For three numbers, 5 is 101 in binary, so it means "take the first and the third". It is elegant, but it is hard to adapt when a problem adds further rules.

```js
function subsets(nums) {
  const out = [];
  for (let mask = 0; mask < 1 << nums.length; mask++) out.push(nums.filter((_, i) => (mask >> i) & 1));
  return out;
}
```

```py
def subsets(nums):
    n = len(nums)
    return [[nums[i] for i in range(n) if mask >> i & 1] for mask in range(1 << n)]
```

```cpp
vector<vector<int>> subsets(vector<int>& nums) {
    int n = nums.size();
    vector<vector<int>> result;
    for (int mask = 0; mask < (1 << n); mask++) {
        vector<int> chosen;
        for (int i = 0; i < n; i++) if (mask >> i & 1) chosen.push_back(nums[i]);
        result.push_back(chosen);
    }
    return result;
}
```

## The best way: the key idea

[[cost O(n·2ⁿ) | O(n)]]

**Backtracking**: build one subset step by step, and undo the last step before you try the next possibility. Keep a list `chosen`. For each number that is still ahead, do three things: **choose** it (append it), **explore** (continue with the numbers after it), and **un-choose** it (remove it again). Since you only move forward in the array, no subset can appear twice.

## The solution, step by step

1. Define go(start), which adds every subset that extends `chosen` with numbers from index start on.
1. First save a **copy** of chosen. Every state is a valid subset.
1. For each i from start to the end: append nums[i], call go(i + 1), and remove nums[i] again.
1. Begin with go(0) and an empty `chosen`.

## The full code

```js
function subsets(nums) {
  const out = [], chosen = [];
  const go = start => {
    out.push([...chosen]); // save a copy
    for (let i = start; i < nums.length; i++) {
      chosen.push(nums[i]); // choose
      go(i + 1);            // explore
      chosen.pop();         // un-choose
    }
  };
  go(0);
  return out;
}
```

```py
def subsets(nums):
    out, chosen = [], []

    def go(start):
        out.append(chosen[:])  # save a copy
        for i in range(start, len(nums)):
            chosen.append(nums[i])  # choose
            go(i + 1)               # explore
            chosen.pop()            # un-choose

    go(0)
    return out
```

```cpp
void go(vector<int>& nums, int start, vector<int>& chosen, vector<vector<int>>& out) {
    out.push_back(chosen); // push_back makes a copy
    for (int i = start; i < (int)nums.size(); i++) {
        chosen.push_back(nums[i]);       // choose
        go(nums, i + 1, chosen, out);    // explore
        chosen.pop_back();               // un-choose
    }
}

vector<vector<int>> subsets(vector<int>& nums) {
    vector<vector<int>> out;
    vector<int> chosen;
    go(nums, 0, chosen, out);
    return out;
}
```

## Walk through an example

Take nums = [1, 2, 3].
1. Save []. Choose 1: save [1]. Choose 2: save [1, 2]. Choose 3: save [1, 2, 3].
1. Undo 3, undo 2. Now choose 3 after 1: save [1, 3].
1. Undo everything. Choose 2: save [2]. Choose 3: save [2, 3].
1. Undo everything. Choose 3: save [3]. There are 8 subsets.

## Why it works, and what it costs

There are 2ⁿ subsets, and copying each costs up to n steps: O(n · 2ⁿ) time. No solution can be faster, because the output itself has this size. Besides the output, you only need `chosen` and the recursion: O(n) memory.

## What stays true at every step

At each call, the current list is a different subset, and it is complete. Because only later numbers may be added, each subset appears in exactly **one** order, and so exactly once.

## Common mistakes

- Saving `chosen` itself and not a copy. All entries of the result would point to the same list, which is empty at the end.
- Forgetting to undo the choice.
- Calling go(start + 1) in place of go(i + 1). This gives repeated numbers.

## An input that breaks a tempting shortcut

`nums = [1,2]`. If you put the list itself into the result and not a **copy**, all entries refer to the same list, and it is empty at the end. You then get four empty ones. The right answer is **[[],[1],[1,2],[2]]**.

## What the interviewer asks next

- **With equal values?** Sort, and skip equal values at the same position.
- **Only those with k values?** Stop when the size is k, and when not enough values are left.

## Remember this

Backtracking always has the same three steps: choose, explore, un-choose.

## Similar problems to practise

- [Subsets II](/problems/subsets-ii) (medium). Repeats: sort, then skip equal neighbours on the same level.
- [Combinations](https://leetcode.com/problems/combinations/) (medium). Stop at size k.
- [Letter Case Permutation](https://leetcode.com/problems/letter-case-permutation/) (medium). Two choices per letter.
- [Letter Combinations of a Phone Number](/problems/letter-combinations-of-a-phone-number) (medium). The choices come from a map.
- [Non-decreasing Subsequences](https://leetcode.com/problems/non-decreasing-subsequences/) (medium). You cannot sort, so use a set per level.
