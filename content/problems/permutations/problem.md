## The problem

You are given an array `nums`. All its integers are different. Return **all possible orders** of these numbers. Each such order is called a permutation. Every permutation contains all the numbers, each exactly once. You may return them in any order.

## Examples

### Example 1

[[example 1]]

Three numbers can be arranged in 3 · 2 · 1 = 6 ways.

### Example 2

[[example 2]]

One number has only one order.

## Limits

- 1 ≤ nums.length ≤ 6
- -10 ≤ nums[i] ≤ 10

[[try-first]]

## Understand it first

Think of three people who sit down on three chairs. For the first chair you have three possibilities, for the second only two, for the last only one. In contrast to subsets, everybody is always included, and only the **order** makes a difference.

## The limit that decides

At most 6 values: 720 orders.

## Start simple: brute force

[[cost O(n·n!) | O(n·n!)]]

Start with a list with one empty order. Take each number and insert it into every possible place of all orders so far. It works, but it keeps all the unfinished lists in memory.

```js
function permute(nums) {
  let out = [[]];
  for (const x of nums)
    out = out.flatMap(p => Array.from({ length: p.length + 1 }, (_, i) => [...p.slice(0, i), x, ...p.slice(i)]));
  return out;
}
```

## A better way

[[cost O(n·n!) | O(n)]]

Backtracking with a list `used`. For the next chair, try each number that is not used yet. Mark it, continue, and then remove the mark. This is the version that is easiest to remember, and it also works well for related problems.

```js
function permute(nums) {
  const out = [], chosen = [], used = nums.map(() => false);
  const go = () => {
    if (chosen.length === nums.length) {
      out.push([...chosen]);
      return;
    }
    nums.forEach((x, i) => {
      if (used[i]) return;
      used[i] = true;
      chosen.push(x);
      go();
      chosen.pop();
      used[i] = false;
    });
  };
  go();
  return out;
}
```

## The best way: the key idea

[[cost O(n·n!) | O(n)]]

The same idea without `used`: divide the array itself into two parts. On the left stand the numbers that already have their place, on the right those that are still free. To put a number on the chair `at`, **swap** it to this position. Continue with at + 1. Then swap back, so that the next possibility starts from the same order.

## The solution, step by step

1. Define go(at): the positions before `at` are decided.
1. If at equals the length, save a copy of nums.
1. For each i from at to the end: swap nums[at] with nums[i], call go(at + 1), and swap them back.
1. Begin with go(0).

## The full code

```js
function permute(nums) {
  const out = [];
  const go = at => { // positions before `at` are decided
    if (at === nums.length) {
      out.push([...nums]);
      return;
    }
    for (let i = at; i < nums.length; i++) {
      [nums[at], nums[i]] = [nums[i], nums[at]];
      go(at + 1);
      [nums[at], nums[i]] = [nums[i], nums[at]]; // undo
    }
  };
  go(0);
  return out;
}
```

```py
def permute(nums):
    out = []

    def go(at):  # positions before `at` are decided
        if at == len(nums):
            out.append(nums[:])
            return
        for i in range(at, len(nums)):
            nums[at], nums[i] = nums[i], nums[at]
            go(at + 1)
            nums[at], nums[i] = nums[i], nums[at]  # undo

    go(0)
    return out
```

```cpp
void go(vector<int>& nums, int at, vector<vector<int>>& out) { // before `at` is decided
    if (at == (int)nums.size()) {
        out.push_back(nums);
        return;
    }
    for (int i = at; i < (int)nums.size(); i++) {
        swap(nums[at], nums[i]);
        go(nums, at + 1, out);
        swap(nums[at], nums[i]); // undo
    }
}

vector<vector<int>> permute(vector<int>& nums) {
    vector<vector<int>> out;
    go(nums, 0, out);
    return out;
}
```

## Walk through an example

Take nums = [1, 2, 3].
1. Chair 0 gets 1 (swap with itself). Chair 1 gets 2: save [1, 2, 3]. Swap 2 and 3: save [1, 3, 2]. Swap back.
1. Chair 0 gets 2: the array is [2, 1, 3]. Save [2, 1, 3] and [2, 3, 1]. Swap back to [1, 2, 3].
1. Chair 0 gets 3: the array is [3, 2, 1]. Save [3, 2, 1] and [3, 1, 2]. Done, 6 results.

## Why it works, and what it costs

There are n! permutations with n numbers each: O(n · n!) time. This is the size of the output, so it cannot be faster. Extra memory is only the recursion: O(n).

## What stays true at every step

Before the call for place i, the places before i are fixed, and behind them are exactly the numbers that have not been used. After returning, the list is as before, because the swap is undone.

## Common mistakes

- Not swapping back. All later results start from a wrong order.
- Starting i at `at + 1`. Then the case "the number stays where it is" is missing.
- Saving nums itself and not a copy.

## An input that breaks a tempting shortcut

`nums = [1,2,3]`. If you do not swap back, the next round begins with a different list. Then some orders appear twice and others not at all. With three numbers, the count is still 6, so check whether all are **different**.

## What the interviewer asks next

- **With equal values?** Sort, and skip a value if its equal neighbour before it is not in use.
- **The k-th order only?** Calculate it with factorials.

## Remember this

Subsets: go forward in the array. Permutations: every free number may come next.

## Similar problems to practise

- [Permutations II](https://leetcode.com/problems/permutations-ii/) (medium). Repeats: use a set per level to skip equal choices.
- [Next Permutation](/problems/next-permutation) (medium). Only the next one, no generation.
- [Beautiful Arrangement](https://leetcode.com/problems/beautiful-arrangement/) (medium). Prune by a rule per position.
- [Permutation Sequence](https://leetcode.com/problems/permutation-sequence/) (hard). Jump to the k-th one with factorials.
- [Letter Tile Possibilities](https://leetcode.com/problems/letter-tile-possibilities/) (medium). Any length, with counts.
