## The problem

You have a list of positive numbers, and some may be equal. Find all groups of numbers that add up to `target`. Each number of the list may be used once. No group may appear twice in the answer.

## Examples

### Example 1

[[example 1]]

1+1+6, 1+2+5, 1+7 and 2+6.

### Example 2

[[example 2]]

1+2+2 and 5.

## Limits

- 1 ≤ candidates.length ≤ 50
- 1 ≤ candidates[i] ≤ 50
- 1 ≤ target ≤ 30

[[try-first]]

## Understand it first

Two rules from two problems you know: “use each number once” means the next call begins at `i + 1`. “No equal groups” means: do not begin twice with the same value at the same position.

## The limit that decides

The target is at most 30 and all numbers are positive. So no group has more than 30 numbers.

## Start simple: brute force

[[cost O(2ⁿ · n) | O(2ⁿ)]]

Make all groups, keep those with the right sum, and remove equal ones.

```py
def combinationSum2(candidates, target):
    found = {((), 0)}
    for x in sorted(candidates):
        found |= {(g + (x,), t + x) for g, t in found if t + x <= target}
    return [list(g) for g, t in found if t == target]
```

## The best way: the key idea

[[cost O(2ⁿ) | O(target)]]

Sort. Then equal values stand together, and you can skip the second one. You can also stop the loop as soon as a value is larger than what is left, because all later ones are even larger.

## The solution, step by step

1. Sort.
1. `go(start, rest)`: if the rest is 0, store the group.
1. For each `i` from `start`: too large, stop. Same as the one just tried here, skip.
1. Take it, call `go(i + 1, rest - value)`, give it back.

## The full code

```js
function combinationSum2(candidates, target) {
  candidates.sort((a, b) => a - b);
  const out = [], group = [];
  const go = (start, rest) => {
    if (rest === 0) { out.push([...group]); return; }
    for (let i = start; i < candidates.length && candidates[i] <= rest; i++) {
      if (i > start && candidates[i] === candidates[i - 1]) continue;
      group.push(candidates[i]);
      go(i + 1, rest - candidates[i]);
      group.pop();
    }
  };
  go(0, target);
  return out;
}
```

```py
def combinationSum2(candidates, target):
    candidates.sort()
    out, group = [], []

    def go(start, rest):
        if rest == 0:
            out.append(group[:])
            return
        for i in range(start, len(candidates)):
            if candidates[i] > rest:
                break
            if i > start and candidates[i] == candidates[i - 1]:
                continue
            group.append(candidates[i])
            go(i + 1, rest - candidates[i])
            group.pop()

    go(0, target)
    return out
```

```cpp
vector<vector<int>> combinationSum2(vector<int>& candidates, int target) {
    sort(candidates.begin(), candidates.end());
    vector<vector<int>> out;
    vector<int> group;
    function<void(int, int)> go = [&](int start, int rest) {
        if (rest == 0) { out.push_back(group); return; }
        for (int i = start; i < (int)candidates.size() && candidates[i] <= rest; i++) {
            if (i > start && candidates[i] == candidates[i - 1]) continue;
            group.push_back(candidates[i]);
            go(i + 1, rest - candidates[i]);
            group.pop_back();
        }
    };
    go(0, target);
    return out;
}
```

## Walk through an example

Take `[1, 2, 2, 2, 5]` and 5.
1. 1, 2, 2: rest 0. Store it.
1. 1, and then the second 2 as the first choice: skip.
1. 2, 2, then 2 is larger than 1: stop.
1. 5: store it.

## Why it works, and what it costs

At most 2ⁿ groups, but a target of 30 cuts most of them early.

## What stays true at every step

The group and the rest always add up to the target, and all values at one position are different.

## Common mistakes

- `i > 0` in place of `i > start`.
- Calling `go(i, …)`. Then a number is used twice.
- Going on when the rest is negative.

## An input that breaks a tempting shortcut

`candidates = [1, 1, 1]`, `target = 2`. Without the skip you get [1, 1] three times. The right answer is **[[1, 1]]**.

## What the interviewer asks next

- **Only the number of groups?** Count with dynamic programming over value and how often it appears.
- **Negative numbers?** Then you cannot stop early.

## Remember this

i + 1 for “once”, skip for “no repeats”.

## Similar problems to practise

- [Combination Sum](/problems/combination-sum) (medium). Each number as often as you like: call go(i).
- [Subsets II](/problems/subsets-ii) (medium). The same skip without a target.
- [Combination Sum III](https://leetcode.com/problems/combination-sum-iii/) (medium). Exactly k different digits.
