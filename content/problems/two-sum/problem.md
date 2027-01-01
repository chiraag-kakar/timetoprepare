## The problem

You are given an array of integers `nums` and one integer `target`.

Find two numbers in the array that add up to `target`, and return their **indices** (their positions, counted from 0), not the numbers themselves.

Each input has exactly one correct pair. You may not use the same position twice, but two different positions may hold equal numbers. You can return the two indices in any order.

## Examples

### Example 1

[[example 1]]

nums[0] + nums[1] = 2 + 7 = 9, which is the target, so the answer is the positions 0 and 1.

### Example 2

[[example 2]]

nums[1] + nums[2] = 2 + 4 = 6. You cannot answer [0, 0] with 3 + 3, because that would use position 0 twice.

## Limits

- 2 ≤ nums.length ≤ 10,000
- -10^9 ≤ nums[i], target ≤ 10^9
- exactly one valid pair exists

[[try-first]]

## Understand it first

Suppose the target is 9 and you are looking at a 2. There is only one number that can help you: 7. So you are not really searching for a pair. For each number you are searching for one exact partner, `target - number`. The question becomes: how do I find that partner quickly, together with its position?

## The limit that decides

Exactly one pair exists, so you can stop at the first hit.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try every pair. Fix the first number, then add every later number to it and compare the sum with the target. The inner loop starts one position further to the right, so no position is paired with itself. It is correct and needs no extra memory, but n numbers have about n²/2 pairs.

```js
function twoSum(nums, target) {
  for (let i = 0; i < nums.length; i++)
    for (let j = i + 1; j < nums.length; j++)
      if (nums[i] + nums[j] === target) return [i, j];
}
```

```py
def twoSum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]
```

```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    for (int i = 0; i < nums.size(); i++)
        for (int j = i + 1; j < nums.size(); j++)
            if (nums[i] + nums[j] == target) return {i, j};
    return {};
}
```

## A better way

[[cost O(n log n) | O(n)]]

Sort the numbers, but keep the original index next to each one. Put one pointer on the smallest and one on the largest. If their sum is too small, the only way to grow it is to move the left pointer right. If it is too large, move the right pointer left. This finds the pair in one pass, but the sorting costs O(n log n).

```js
function twoSum(nums, target) {
  const pairs = nums.map((value, index) => [value, index]).sort((a, b) => a[0] - b[0]);
  let lo = 0, hi = pairs.length - 1;
  while (lo < hi) {
    const sum = pairs[lo][0] + pairs[hi][0];
    if (sum === target) return [pairs[lo][1], pairs[hi][1]];
    if (sum < target) lo++;
    else hi--;
  }
}
```

```py
def twoSum(nums, target):
    pairs = sorted((value, i) for i, value in enumerate(nums))
    lo, hi = 0, len(pairs) - 1
    while lo < hi:
        total = pairs[lo][0] + pairs[hi][0]
        if total == target:
            return sorted([pairs[lo][1], pairs[hi][1]])
        if total < target:
            lo += 1
        else:
            hi -= 1
```

```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    vector<pair<int, int>> pairs; // value, index
    for (int i = 0; i < nums.size(); i++) pairs.push_back({nums[i], i});
    sort(pairs.begin(), pairs.end());
    int lo = 0, hi = pairs.size() - 1;
    while (lo < hi) {
        int sum = pairs[lo].first + pairs[hi].first;
        if (sum == target) {
            auto [a, b] = minmax(pairs[lo].second, pairs[hi].second);
            return {a, b};
        }
        if (sum < target) lo++;
        else hi--;
    }
    return {};
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Use a **hash map** as a notebook. While you walk through the array, write down every number you have passed together with its index. Then at each new number, calculate the partner it needs and look it up in the notebook. A lookup takes about one step, so the whole search disappears.

## The solution, step by step

1. Create an empty map `seen`, from value to index.
1. For each index `i`, calculate `need = target - nums[i]`.
1. If `need` is in `seen`, return the stored index and `i`.
1. If not, store `nums[i]` with its index `i`, and go on.

## The full code

```js
function twoSum(nums, target) {
  const seen = new Map(); // value -> index
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}
```

```py
def twoSum(nums, target):
    seen = {}  # value -> index
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []
```

```cpp
vector<int> twoSum(vector<int>& nums, int target) {
    unordered_map<int, int> seen; // value -> index
    for (int i = 0; i < (int)nums.size(); i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) return {it->second, i};
        seen[nums[i]] = i;
    }
    return {};
}
```

## Walk through an example

Take `nums = [3, 2, 4]` and `target = 6`.
1. i = 0, the number is 3, and it needs 6 - 3 = 3. The map is empty, so store 3 → 0.
1. i = 1, the number is 2, and it needs 4. Not in the map, so store 2 → 1.
1. i = 2, the number is 4, and it needs 2. The map says 2 is at index 1. Return [1, 2].

## Why it works, and what it costs

One pass with one lookup and one insert per number gives O(n) time. The map may hold up to n numbers, so it uses O(n) memory. You might worry that looking only backwards misses pairs. It cannot: of the two numbers in the pair, one comes later, and when you reach that one, the earlier one is already in the notebook.

## What stays true at every step

Before each step, the map holds the numbers to the left with their places. If the pair is (i, j) with i < j, then i is already in the map when you reach j. So every pair is found at its **right** end.

## Common mistakes

- Storing the number before looking up its partner. With target 6, the 3 at index 0 would then find itself. Look up first, store second.
- Returning the values and not the indices. Read the question again before you write the last line.
- Sorting the array and losing the original positions.

## An input that breaks a tempting shortcut

`nums = [3,2,4]`, `target = 6`. Whoever first stores the number and then asks finds the 3 with itself: [0,0]. The right answer is **[1,2]**. Ask first, then store.

## What the interviewer asks next

- **The array is sorted?** Two pointers need no extra memory.
- **Return all pairs?** Count the values first, and take care with pairs of equal values.

## Remember this

Turn "find a pair" into "find the one partner I need", and let a map answer.

## Similar problems to practise

- [Two Sum II - Input Array Is Sorted](/problems/two-sum-ii-input-array-is-sorted) (medium). Already sorted, so two pointers with no extra memory.
- [4Sum II](https://leetcode.com/problems/4sum-ii/) (medium). Four arrays: store all sums of two, look up the negative of the other two.
- [Two Sum III - Data structure design](https://leetcode.com/problems/two-sum-iii-data-structure-design/) (easy). The same lookup as a class with add and find.
- [Number of Good Pairs](https://leetcode.com/problems/number-of-good-pairs/) (easy). Count partners seen so far instead of returning one.
- [Pairs of Songs With Total Durations Divisible by 60](https://leetcode.com/problems/pairs-of-songs-with-total-durations-divisible-by-60/) (medium). The partner is defined by remainder.
