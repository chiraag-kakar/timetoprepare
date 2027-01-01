## The problem

You are given an array of integers `nums` and an integer `k`.

Call a subarray **good** if it contains exactly `k` different integers. For example, `[1, 2, 3, 1, 2]` contains 3 different integers: 1, 2 and 3. A subarray is a piece without gaps and with at least one element.

Return the number of good subarrays. Pieces at different positions count separately.

## Examples

### Example 1

[[example 1]]

The good pieces are [1,2], [2,1], [1,2], [2,3], [1,2,1], [2,1,2] and [1,2,1,2]. That makes 7.

### Example 2

[[example 2]]

The good pieces are [1,2,1,3], [2,1,3] and [1,3,4].

## Limits

- 1 ≤ nums.length ≤ 20,000
- 1 ≤ nums[i], k ≤ nums.length

[[try-first]]

## Understand it first

A sliding window likes rules such as "at most k", because making a window smaller never breaks them. "Exactly k" is not like that: when you shrink a window, it may go from right to wrong and you cannot easily count all valid starts. The trick is to rewrite the question so that it uses only "at most".

## The limit that decides

20,000 values: n² would be 400 million steps with a map in each.

## Start simple: brute force

[[cost O(n²) | O(n)]]

From each start, extend to the right and keep a set of the different values. Count each time the set has exactly k values, and stop when it has more. This is O(n²).

```js
function subarraysWithKDistinct(nums, k) {
  let count = 0;
  for (let i = 0; i < nums.length; i++) {
    const kinds = new Set();
    for (let j = i; j < nums.length && kinds.size <= k; j++) {
      kinds.add(nums[j]);
      if (kinds.size === k) count++;
    }
  }
  return count;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Among all pieces with **at most k** different values, some have fewer than k. Those are exactly the pieces with at most k - 1. So: exactly(k) = atMost(k) - atMost(k - 1). It is like counting people who are exactly 30: count everyone up to 30, and take away everyone up to 29. Now you need only one function, `atMost`, which is an ordinary sliding window.

## The solution, step by step

1. Write a function `atMost(limit)` with a map that counts the values in the window.
1. For each index right, add `nums[right]` to the map.
1. While the map holds more than `limit` different values, lower the count of the value at left, delete it from the map when it reaches 0, and move left.
1. Now every piece that ends at right and starts between left and right is allowed. There are right - left + 1 of them. Add this to the total.
1. Return atMost(k) - atMost(k - 1).

## The full code

```js
function subarraysWithKDistinct(nums, k) {
  const atMost = limit => {
    const count = new Map();
    let left = 0, total = 0;
    for (let right = 0; right < nums.length; right++) {
      count.set(nums[right], (count.get(nums[right]) || 0) + 1);
      while (count.size > limit) {
        const x = nums[left++];
        count.set(x, count.get(x) - 1);
        if (count.get(x) === 0) count.delete(x);
      }
      total += right - left + 1; // every window ending here
    }
    return total;
  };
  return atMost(k) - atMost(k - 1);
}
```

```py
from collections import defaultdict

def subarraysWithKDistinct(nums, k):
    def at_most(limit):
        count = defaultdict(int)
        left = total = 0
        for right, x in enumerate(nums):
            count[x] += 1
            while len(count) > limit:
                count[nums[left]] -= 1
                if count[nums[left]] == 0:
                    del count[nums[left]]
                left += 1
            total += right - left + 1  # every window ending here
        return total

    return at_most(k) - at_most(k - 1)
```

```cpp
int atMost(vector<int>& nums, int limit) {
    unordered_map<int, int> count;
    int left = 0, total = 0;
    for (int right = 0; right < (int)nums.size(); right++) {
        count[nums[right]]++;
        while ((int)count.size() > limit) {
            if (--count[nums[left]] == 0) count.erase(nums[left]);
            left++;
        }
        total += right - left + 1; // every window ending here
    }
    return total;
}

int subarraysWithKDistinct(vector<int>& nums, int k) {
    return atMost(nums, k) - atMost(nums, k - 1);
}
```

## Walk through an example

Take `[1, 2, 1]` and k = 2.
1. atMost(2): right 0 adds 1 piece, right 1 adds 2, right 2 adds 3. The total is 6, which is all pieces.
1. atMost(1): right 0 adds 1. At right 1 there are two values, so left moves to 1: add 1. At right 2 there are two values again, left moves to 2: add 1. The total is 3.
1. 6 - 3 = 3. The good pieces are [1,2], [2,1] and [1,2,1], which is correct.

## Why it works, and what it costs

Each call moves both borders only to the right: O(n) time, and two calls are still O(n). The map holds up to n values: O(n) memory. Why right - left + 1? If the longest window ending at right is allowed, then every shorter one with the same end is allowed too, because removing elements never adds a new value.

## What stays true at every step

`atMost(k)`: for each right edge, `left` is the first start with at most k different values. All starts from `left` to the right edge are valid, so exactly `right - left + 1` parts are added. Every part with exactly k values is counted in atMost(k) and not in atMost(k - 1).

## Common mistakes

- Adding 1 per step. You must count all windows that end here, not just the longest one.
- Leaving values with count 0 in the map. The size of the map would then be too large.

## An input that breaks a tempting shortcut

`nums = [1,2,1,2]`, `k = 2`. A normal window that moves the left edge only when there are **too many** values, and counts one part for each right edge, finds 3. The right answer is **6**: for one right edge, several starts can be valid.

## What the interviewer asks next

- **Why “at most k” minus “at most k - 1”?** “Exactly k” does not shrink evenly, but “at most k” does.
- **With one walk?** Keep two left ends: one for k and one for k - 1.

## Remember this

Exactly k = at most k minus at most k - 1.

## Similar problems to practise

- [Binary Subarrays With Sum](https://leetcode.com/problems/binary-subarrays-with-sum/) (medium). Exactly a given sum of ones, same subtraction.
- [Count Number of Nice Subarrays](https://leetcode.com/problems/count-number-of-nice-subarrays/) (medium). Exactly k odd numbers.
- [Subarray Product Less Than K](https://leetcode.com/problems/subarray-product-less-than-k/) (medium). Only the "at most" half, with a product.
- [Count Vowel Substrings of a String](https://leetcode.com/problems/count-vowel-substrings-of-a-string/) (easy). Exactly five vowel kinds with no consonants.
- [Number of Substrings Containing All Three Characters](https://leetcode.com/problems/number-of-substrings-containing-all-three-characters/) (medium). At least: count from the other side.
