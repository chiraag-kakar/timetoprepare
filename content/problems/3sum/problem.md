## The problem

You are given an array of integers `nums`. Find all groups of three numbers that add up to **zero**.

The three numbers must come from three different positions in the array. The result must not contain the same group of values twice, even if the values appear several times in the array. For example, `[-1, 0, 1]` may be listed only once.

You may return the groups in any order, and the numbers inside a group in any order. If there is no such group, return an empty list.

## Examples

### Example 1

[[example 1]]

-1 + -1 + 2 = 0 and -1 + 0 + 1 = 0. The second group can be formed with either of the two -1s, but it is listed once.

### Example 2

[[example 2]]

The only possible group is 0 + 1 + 1 = 2, so there is no answer.

## Limits

- 3 ≤ nums.length ≤ 3,000
- -100,000 ≤ nums[i] ≤ 100,000

[[try-first]]

## Understand it first

If you fix one number, say -1, the other two must add up to 1. So 3Sum is the "find a pair with a given sum" question, repeated once for each number. The second difficulty is avoiding repeated groups. Sorting solves both problems at once: it makes the pair search easy and puts equal numbers next to each other.

## The limit that decides

3,000 values: n² is 9 million, n³ would be 27 billion.

## Start simple: brute force

[[cost O(n³) | O(n)]]

Try all groups of three positions with three loops. When the sum is zero, sort the three numbers and store them in a set to remove repeats. For 3,000 numbers this means 4.5 billion groups.

```js
function threeSum(nums) {
  const found = new Set(), n = nums.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++)
        if (nums[i] + nums[j] + nums[k] === 0)
          found.add(JSON.stringify([nums[i], nums[j], nums[k]].sort((a, b) => a - b)));
  return [...found].map(s => JSON.parse(s));
}
```

```py
def threeSum(nums):
    found, n = set(), len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                if nums[i] + nums[j] + nums[k] == 0:
                    found.add(tuple(sorted((nums[i], nums[j], nums[k]))))
    return [list(t) for t in found]
```

```cpp
vector<vector<int>> threeSum(vector<int>& nums) {
    set<vector<int>> found;
    int n = nums.size();
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            for (int k = j + 1; k < n; k++)
                if (nums[i] + nums[j] + nums[k] == 0) {
                    vector<int> t = {nums[i], nums[j], nums[k]};
                    sort(t.begin(), t.end());
                    found.insert(t);
                }
    return {found.begin(), found.end()};
}
```

## A better way

[[cost O(n²) | O(n)]]

Fix one number, and find the other two with a set, as in Two Sum. This lowers the time to O(n²). But the same group is found several times, so you still need a second set to remove repeats, and that costs memory.

```js
function threeSum(nums) {
  const found = new Set();
  for (let i = 0; i < nums.length; i++) {
    const seen = new Set();
    for (let j = i + 1; j < nums.length; j++) {
      const need = -nums[i] - nums[j];
      if (seen.has(need))
        found.add(JSON.stringify([nums[i], nums[j], need].sort((a, b) => a - b)));
      seen.add(nums[j]);
    }
  }
  return [...found].map(s => JSON.parse(s).map(x => x + 0));
}
```

```py
def threeSum(nums):
    found = set()
    for i in range(len(nums)):
        seen = set()
        for j in range(i + 1, len(nums)):
            need = -nums[i] - nums[j]
            if need in seen:
                found.add(tuple(sorted((nums[i], nums[j], need))))
            seen.add(nums[j])
    return [list(t) for t in found]
```

```cpp
vector<vector<int>> threeSum(vector<int>& nums) {
    set<vector<int>> found;
    for (int i = 0; i < nums.size(); i++) {
        unordered_set<int> seen;
        for (int j = i + 1; j < nums.size(); j++) {
            int need = -nums[i] - nums[j];
            if (seen.count(need)) {
                vector<int> t = {nums[i], nums[j], need};
                sort(t.begin(), t.end());
                found.insert(t);
            }
            seen.insert(nums[j]);
        }
    }
    return {found.begin(), found.end()};
}
```

## The best way: the key idea

[[cost O(n²) | O(1)]]

**Sort** the array. Fix the first number and place two pointers on the rest: `lo` just after it and `hi` at the end. If the sum of the three is too small, move lo right to get a larger number. If it is too large, move hi left. If it is zero, save the group. Repeats are avoided by skipping a number that is equal to the one you have just used.

## The solution, step by step

1. Sort the array.
1. For each index i: stop if `nums[i]` is larger than 0, because three positive numbers never add up to zero.
1. If `nums[i]` equals the number before it, skip it. All its groups have been found.
1. Set lo = i + 1 and hi = last index. While lo < hi, calculate the sum of the three numbers.
1. Sum below 0: lo moves right. Sum above 0: hi moves left.
1. Sum equal to 0: save the group, move both pointers, and skip further copies of the number at lo.

## The full code

```js
function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < nums.length - 2 && nums[i] <= 0; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue;
    let lo = i + 1, hi = nums.length - 1;
    while (lo < hi) {
      const sum = nums[i] + nums[lo] + nums[hi];
      if (sum < 0) lo++;
      else if (sum > 0) hi--;
      else {
        out.push([nums[i], nums[lo], nums[hi]]);
        lo++;
        hi--;
        while (lo < hi && nums[lo] === nums[lo - 1]) lo++;
      }
    }
  }
  return out;
}
```

```py
def threeSum(nums):
    nums.sort()
    out = []
    for i in range(len(nums) - 2):
        if nums[i] > 0:
            break
        if i > 0 and nums[i] == nums[i - 1]:
            continue
        lo, hi = i + 1, len(nums) - 1
        while lo < hi:
            total = nums[i] + nums[lo] + nums[hi]
            if total < 0:
                lo += 1
            elif total > 0:
                hi -= 1
            else:
                out.append([nums[i], nums[lo], nums[hi]])
                lo += 1
                hi -= 1
                while lo < hi and nums[lo] == nums[lo - 1]:
                    lo += 1
    return out
```

```cpp
vector<vector<int>> threeSum(vector<int>& nums) {
    sort(nums.begin(), nums.end());
    vector<vector<int>> out;
    int n = nums.size();
    for (int i = 0; i < n - 2 && nums[i] <= 0; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            int sum = nums[i] + nums[lo] + nums[hi];
            if (sum < 0) lo++;
            else if (sum > 0) hi--;
            else {
                out.push_back({nums[i], nums[lo], nums[hi]});
                lo++;
                hi--;
                while (lo < hi && nums[lo] == nums[lo - 1]) lo++;
            }
        }
    }
    return out;
}
```

## Walk through an example

Take `[-1, 0, 1, 2, -1, -4]`. Sorted it is `[-4, -1, -1, 0, 1, 2]`.
1. i = 0 (-4): even -1 + 2 is not enough to reach 4. lo runs to the end. No group.
1. i = 1 (-1): lo at -1, hi at 2. The sum is 0, so save [-1, -1, 2]. Move both: lo at 0, hi at 1. The sum is 0, so save [-1, 0, 1].
1. i = 2 (-1): the same as the number before. Skip.
1. i = 3 (0): lo at 1, hi at 2. The sum is 3, too large. hi moves and meets lo.
1. i = 4 (1): larger than 0, so stop. Two groups are found.

## Why it works, and what it costs

Sorting costs O(n log n). For each fixed number the two pointers cross the rest once, so the main work is O(n²). Apart from the result and what sorting needs, only a few variables are stored. Moving a pointer is safe because the array is sorted: if the sum is too small even with the largest partner, the number at lo cannot be part of a group with this i.

## What stays true at every step

For a fixed first number, the two pointers never skip a pair: if the sum is too small, the left number with **any** partner still available is too small. Repeats are avoided because each of the three places takes each value only once.

## Common mistakes

- Skipping repeats only for the first number. You must also skip them after a hit, or `[0, 0, 0, 0]` gives the same group twice.
- Comparing `nums[i]` with the next number, not the one before. That would throw away groups such as [-1, -1, 2].

## An input that breaks a tempting shortcut

`nums = [-1,-1,2]`. If you skip equal neighbours **before** using the first one, you never use two equal numbers, and [-1,-1,2] is missing. The right answer is **[[-1,-1,2]]**. Compare with the previous one, not with the next one.

## What the interviewer asks next

- **Four numbers?** One more loop outside: O(n³).
- **The sum nearest to a target?** The same pointers. Keep the best distance and stop at an exact hit.

## Remember this

Sort, fix one number, and let two pointers find the other two.

## Similar problems to practise

- [3Sum Closest](https://leetcode.com/problems/3sum-closest/) (medium). Same sweep, track the nearest sum.
- [4Sum](https://leetcode.com/problems/4sum/) (medium). One more outer loop, plus overflow care in C++.
- [3Sum Smaller](https://leetcode.com/problems/3sum-smaller/) (medium). When the sum is small enough, every pair in between counts.
- [Valid Triangle Number](https://leetcode.com/problems/valid-triangle-number/) (medium). Fix the largest side and count pairs.
- [3Sum With Multiplicity](https://leetcode.com/problems/3sum-with-multiplicity/) (medium). Count combinations of equal values.
