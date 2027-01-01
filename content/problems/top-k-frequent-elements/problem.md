## The problem

You are given an array of integers `nums` and an integer `k`. Return the `k` values that appear **most often** in the array.

You may return them in any order. The input is always such that there is only one correct answer, so there is no tie at the border.

Follow-up: your algorithm should be faster than O(n log n).

## Examples

### Example 1

[[example 1]]

1 appears three times, 2 appears twice, 3 appears once. The two most frequent values are 1 and 2.

### Example 2

[[example 2]]

There is only one value.

## Limits

- 1 ≤ nums.length ≤ 100,000
- k is at most the number of different values

[[try-first]]

## Understand it first

The task has two parts. First count each value, which a map does easily. Then find the k largest counts. The second part looks like sorting, but the counts are special numbers: a value can appear at most n times, so all counts lie **between 1 and n**. For numbers from a small known range you do not need to compare. You can put them directly in numbered boxes.

## The limit that decides

Better than O(n log n) is asked for, so do not sort by frequency.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Count with a map, sort the different values by their count, and take the first k. The sorting costs O(n log n).

```js
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b) - count.get(a)).slice(0, k);
}
```

## A better way

[[cost O(n log k) | O(n)]]

Count with a map. Then keep a min-heap of size k, ordered by count. When it gets too large, remove the value with the smallest count. This is O(n log k), which is good when k is small.

```js
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  const heap = new Heap((a, b) => count.get(a) - count.get(b));
  for (const x of count.keys()) {
    heap.push(x);
    if (heap.size > k) heap.pop();
  }
  return heap.items;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

**Bucket sort.** Create n + 1 boxes. Box number c holds all values that appear exactly c times. After you have distributed the values, go through the boxes from the highest number down, and collect values until you have k.

## The solution, step by step

1. Count each value in a map.
1. Create n + 1 empty lists.
1. Put each value into the list whose index is its count.
1. Go from list n down to list 1 and add its values to the result, until there are k.

## The full code

```js
function topKFrequent(nums, k) {
  const count = new Map();
  for (const x of nums) count.set(x, (count.get(x) || 0) + 1);
  const buckets = Array.from({ length: nums.length + 1 }, () => []);
  for (const [x, c] of count) buckets[c].push(x);
  const out = [];
  for (let c = nums.length; c > 0 && out.length < k; c--) out.push(...buckets[c]);
  return out.slice(0, k);
}
```

```py
from collections import Counter

def topKFrequent(nums, k):
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in Counter(nums).items():
        buckets[c].append(x)
    out = []
    for c in range(len(nums), 0, -1):
        out.extend(buckets[c])
        if len(out) >= k:
            break
    return out[:k]
```

```cpp
vector<int> topKFrequent(vector<int>& nums, int k) {
    unordered_map<int, int> count;
    for (int x : nums) count[x]++;
    vector<vector<int>> buckets(nums.size() + 1);
    for (auto& [x, c] : count) buckets[c].push_back(x);
    vector<int> out;
    for (int c = nums.size(); c > 0; c--)
        for (int x : buckets[c])
            if ((int)out.size() < k) out.push_back(x);
    return out;
}
```

## Walk through an example

Take `[1, 1, 1, 2, 2, 3]` and k = 2.
1. Counts: 1 → 3, 2 → 2, 3 → 1.
1. Boxes: box 1 holds [3], box 2 holds [2], box 3 holds [1]. Boxes 4 to 6 are empty.
1. From the top: box 3 gives 1, box 2 gives 2. Now there are two values. Return [1, 2].

## Why it works, and what it costs

Counting takes n steps, distributing at most n steps, and going through the boxes n steps: O(n) time. The map and the boxes need O(n) memory.

## What stays true at every step

No value can appear more often than n times. So n + 1 buckets are enough, and reading them from the top gives the values by falling frequency. Sorting is not needed, because the frequency itself is the place.

## Common mistakes

- Creating only n boxes. If all numbers are equal, the count is n, and box n must exist.
- Using the value and not the count as the box number.
- In JavaScript, creating the boxes with `fill([])`. Then all boxes are the same list.

## An input that breaks a tempting shortcut

`nums = [7,7]`, `k = 1`. The number of buckets must be n + 1 and not n: this value appears n times and belongs in bucket 2. If that one does not exist, you get an error or nothing. The right answer is **[7]**.

## What the interviewer asks next

- **As an endless stream?** A count-min sketch and a small heap. The result is an estimate.
- **Ties?** Ask. Often the alphabet decides.

## Remember this

When the numbers you sort by lie in a small known range, use boxes and do not compare.

## Similar problems to practise

- [Top K Frequent Words](https://leetcode.com/problems/top-k-frequent-words/) (medium). Ties go alphabetically, so the comparator matters.
- [Sort Characters By Frequency](https://leetcode.com/problems/sort-characters-by-frequency/) (medium). Same buckets, output everything.
- [Reorganize String](/problems/reorganize-string) (medium). Always place the most frequent letter that is allowed.
- [Least Number of Unique Integers after K Removals](https://leetcode.com/problems/least-number-of-unique-integers-after-k-removals/) (medium). Remove the rarest first.
- [Reduce Array Size to The Half](https://leetcode.com/problems/reduce-array-size-to-the-half/) (medium). Take the most frequent until half is gone.
