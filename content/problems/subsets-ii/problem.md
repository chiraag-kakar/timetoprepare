## The problem

You have a list of numbers. Some may be equal. Return all possible subsets, but each only once. `[1, 2]` and `[2, 1]` count as the same subset. The order of the answer does not matter.

## Examples

### Example 1

[[example 1]]

There are two 2s, but `[2]` and `[1, 2]` appear only once.

### Example 2

[[example 2]]

The empty subset always belongs to the answer.

## Limits

- 1 ≤ nums.length ≤ 10

[[try-first]]

## Understand it first

The duplicates come from this: you take the first 2 and not the second, or the second and not the first. The result is the same. So make a rule that allows only one of them.

## The limit that decides

At most 10 values: 1,024 subsets. Exponential work is expected here.

## Start simple: brute force

[[cost O(2ⁿ · n) | O(2ⁿ · n)]]

Make all 2ⁿ subsets and keep only the different ones in a set. With many equal values almost everything is thrown away.

```js
function subsetsWithDup(nums) {
  const sorted = [...nums].sort((a, b) => a - b), found = new Map();
  for (let mask = 0; mask < 1 << nums.length; mask++) {
    const part = sorted.filter((_, i) => mask >> i & 1);
    found.set(part.join(), part);
  }
  return [...found.values()];
}
```

```py
def subsetsWithDup(nums):
    found = {()}
    for x in sorted(nums):
        found |= {part + (x,) for part in found}
    return [list(part) for part in found]
```

## The best way: the key idea

[[cost O(2ⁿ · n) | O(n)]]

Sort, so that equal values stand together. At each position of the subset you choose the next value from the rest. If this value equals the one you have just tried **at the same position**, skip it. Everything that begins with it was already made.

## The solution, step by step

1. Sort the numbers.
1. `go(start)`: store the current subset.
1. For each `i` from `start` on: if `i > start` and the value equals the one before, skip it.
1. Otherwise take it, call `go(i + 1)`, and remove it.

## The full code

```js
function subsetsWithDup(nums) {
  nums.sort((a, b) => a - b);
  const out = [], part = [];
  const go = start => {
    out.push([...part]);
    for (let i = start; i < nums.length; i++) {
      if (i > start && nums[i] === nums[i - 1]) continue; // already tried here
      part.push(nums[i]);
      go(i + 1);
      part.pop();
    }
  };
  go(0);
  return out;
}
```

```py
def subsetsWithDup(nums):
    nums.sort()
    out, part = [], []

    def go(start):
        out.append(part[:])
        for i in range(start, len(nums)):
            if i > start and nums[i] == nums[i - 1]:
                continue  # already tried here
            part.append(nums[i])
            go(i + 1)
            part.pop()

    go(0)
    return out
```

```cpp
vector<vector<int>> subsetsWithDup(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    vector<int> part;
    function<void(int)> go = [&](int start) {
        out.push_back(part);
        for (int i = start; i < (int)nums.size(); i++) {
            if (i > start && nums[i] == nums[i - 1]) continue; // already tried here
            part.push_back(nums[i]);
            go(i + 1);
            part.pop_back();
        }
    };
    go(0);
    return out;
}
```

## Walk through an example

Take `[1, 2, 2]`.
1. Store `[]`. Take 1: store `[1]`. Take the first 2: store `[1, 2]`. Take the second 2: store `[1, 2, 2]`.
1. Back at `[1]`: the second 2 equals the one just tried. Skip.
1. Back at `[]`: take the first 2: `[2]`, then `[2, 2]`. The second 2 is skipped.
1. Six subsets.

## Why it works, and what it costs

At most 2ⁿ subsets, and each costs up to n to copy. The skip saves whole branches, not only single results.

## What stays true at every step

At each call, the values tried at this position are all different. So no two branches begin in the same way.

## Common mistakes

- `i > 0` in place of `i > start`. Then `[2, 2]` is never made.
- Not sorting. Equal values are then not neighbours.
- Storing `part` itself, not a copy.

## An input that breaks a tempting shortcut

`nums = [2, 2]`. With the check `i > 0`, the second 2 is always skipped and you get `[[], [2]]`. The right answer is **[[], [2], [2, 2]]**.

## What the interviewer asks next

- **How many different subsets are there?** Multiply (count + 1) for each value. For 1, 2, 2 that is 2 × 3 = 6.
- **With 50 values, of which most are equal?** Work with value and count. Then the number of branches is the number of answers.

## Remember this

Sorted, and same value at the same position: skip.

## Similar problems to practise

- [Subsets](/problems/subsets) (medium). All values are different.
- [Combination Sum II](/problems/combination-sum-ii) (medium). The same skip, with a target sum.
- [Permutations II](https://leetcode.com/problems/permutations-ii/) (medium). Orders instead of subsets, again with equal values.
