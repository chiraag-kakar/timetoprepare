## The problem

You are given an array `candidates` of different positive integers, and a positive integer `target`. Return all different combinations of candidates whose sum is exactly `target`.

You may use the **same number as often as you like**. Two combinations are different if at least one number is used a different number of times. The order inside a combination does not matter. You may return the combinations in any order.

## Examples

### Example 1

[[example 1]]

2 + 2 + 3 = 7, and 7 alone is also 7. No other combination works.

### Example 2

[[example 2]]

2 + 2 + 2 + 2, 2 + 3 + 3 and 3 + 5 all give 8.

## Limits

- 1 ≤ candidates.length ≤ 30
- 2 ≤ candidates[i] ≤ 40
- 1 ≤ target ≤ 40

[[try-first]]

## Understand it first

Think of coins: you have an unlimited supply of 2s, 3s, 6s and 7s, and you must pay exactly 7. You put down one coin after the other and always know how much is still missing. If nothing is missing, you have found a solution. If the coin would be too big, this way is finished.

## The limit that decides

All values are at least 2 and the target is at most 40, so a group has at most 20 numbers.

## Start simple: brute force

[[cost O(kᵀ) | O(T)]]

Try all sequences of numbers. Each combination is found in many orders, such as 2, 2, 3 and 2, 3, 2 and 3, 2, 2. So you must sort each result and remove the repeated ones. Most of the work is wasted.

```js
function combinationSum(candidates, target) {
  const found = new Set();
  const go = (chosen, left) => {
    if (left === 0) found.add(JSON.stringify([...chosen].sort((a, b) => a - b)));
    if (left > 0) for (const x of candidates) go([...chosen, x], left - x);
  };
  go([], target);
  return [...found].map(s => JSON.parse(s));
}
```

```py
def combinationSum(candidates, target):
    found = set()

    def go(chosen, left):
        if left == 0:
            found.add(tuple(sorted(chosen)))
        for x in candidates:
            if x <= left:
                go(chosen + [x], left - x)

    go([], target)
    return [list(t) for t in found]
```

```cpp
void go(vector<int>& candidates, vector<int> chosen, int left, set<vector<int>>& found) {
    if (left == 0) {
        sort(chosen.begin(), chosen.end());
        found.insert(chosen);
        return;
    }
    for (int x : candidates) {
        if (x > left) continue;
        chosen.push_back(x);
        go(candidates, chosen, left - x, found);
        chosen.pop_back();
    }
}

vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
    set<vector<int>> found;
    go(candidates, {}, target, found);
    return {found.begin(), found.end()};
}
```

## The best way: the key idea

[[cost exponential | O(T / min)]]

Fix an order so that each combination can only be created once: after you have used a number, you may only use **the same number or later ones**, never an earlier one. So [2, 2, 3] is possible, but [3, 2, 2] is never created. Also sort the candidates first. As soon as one is larger than what is missing, all later ones are too large as well, and you can stop the loop.

## The solution, step by step

1. Sort the candidates.
1. Define go(start, left), where left is the amount still missing.
1. If left is 0, save a copy of `chosen` and return.
1. For each i from start, as long as candidates[i] <= left: append it, call go(i, left - candidates[i]), and remove it.
1. Begin with go(0, target).

## The full code

```js
function combinationSum(candidates, target) {
  candidates.sort((a, b) => a - b);
  const out = [], chosen = [];
  const go = (start, left) => {
    if (left === 0) {
      out.push([...chosen]);
      return;
    }
    for (let i = start; i < candidates.length && candidates[i] <= left; i++) {
      chosen.push(candidates[i]);
      go(i, left - candidates[i]); // i again: reuse is allowed
      chosen.pop();
    }
  };
  go(0, target);
  return out;
}
```

```py
def combinationSum(candidates, target):
    candidates.sort()
    out, chosen = [], []

    def go(start, left):
        if left == 0:
            out.append(chosen[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > left:
                break
            chosen.append(candidates[i])
            go(i, left - candidates[i])  # i again: reuse is allowed
            chosen.pop()

    go(0, target)
    return out
```

```cpp
void go(vector<int>& nums, int start, int left, vector<int>& chosen, vector<vector<int>>& out) {
    if (left == 0) {
        out.push_back(chosen);
        return;
    }
    for (int i = start; i < (int)nums.size() && nums[i] <= left; i++) {
        chosen.push_back(nums[i]);
        go(nums, i, left - nums[i], chosen, out); // i again: reuse is allowed
        chosen.pop_back();
    }
}

vector<vector<int>> combinationSum(vector<int>& candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<vector<int>> out;
    vector<int> chosen;
    go(candidates, 0, target, chosen, out);
    return out;
}
```

## Walk through an example

Take candidates [2, 3, 6, 7] and target 7.
1. Choose 2 (5 missing), 2 (3 missing), 2 (1 missing). Even 2 is too large now, so go back.
1. After 2, 2: choose 3 (0 missing). Save [2, 2, 3].
1. After 2: choose 3 (2 missing). 3 is too large. Go back.
1. Choose 3 (4 missing), 3 (1 missing). Too large. Choose 6: 1 missing. Too large.
1. Choose 7: 0 missing. Save [7].

## Why it works, and what it costs

The time is exponential in the worst case, because there can be that many combinations. The depth of the recursion is at most target divided by the smallest candidate, since each step uses at least this much. This is also the extra memory.

## What stays true at every step

The numbers in the current list never go backwards in their order. So [2,3] is created, but never [3,2]. A number may be used again, so the next call begins at the same place and not at the one after it.

## Common mistakes

- Calling go(i + 1). Then each number could be used only once.
- Starting the loop at 0 each time. Then the same combination appears in several orders.

## An input that breaks a tempting shortcut

`candidates = [2,3]`, `target = 5`. If each step begins again at the front, you get [2,3] **and** [3,2]. The right answer is **[[2,3]]**. If you begin one place further, [2,2,...] would be missing in other cases.

## What the interviewer asks next

- **Only the number of groups?** Dynamic programming: coins outside, sums inside.
- **Each number only once?** Call go(i + 1) in place of go(i).

## Remember this

Pass i to allow the same number again. Pass i + 1 to forbid it.

## Similar problems to practise

- [Combination Sum II](/problems/combination-sum-ii) (medium). Each number once, with repeats in the input: go(i + 1) and skip equals.
- [Combination Sum III](https://leetcode.com/problems/combination-sum-iii/) (medium). Exactly k digits from 1 to 9.
- [Combination Sum IV](/problems/combination-sum-iv) (medium). Only count, and order matters: DP.
- [Factor Combinations](https://leetcode.com/problems/factor-combinations/) (medium). Multiply instead of add.
- [Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses/) (medium). Choose piece lengths with a rule for each piece.
