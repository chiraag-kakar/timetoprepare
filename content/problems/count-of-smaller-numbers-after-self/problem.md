## The problem

You are given an array of integers `nums`. Return an array `counts` of the same length. `counts[i]` is the number of elements that stand **to the right of** `nums[i]` and are **strictly smaller** than it.

## Examples

### Example 1

[[example 1]]

To the right of 5 there are two smaller numbers, 2 and 1. To the right of 2 there is only 1. To the right of 6 there is 1. To the right of 1 there is nothing.

### Example 2

[[example 2]]

Equal numbers are not smaller, so both counts are 0.

## Limits

- 1 ≤ nums.length ≤ 100,000
- -10,000 ≤ nums[i] ≤ 10,000

[[try-first]]

## Understand it first

You count pairs in the wrong order: a larger number on the left and a smaller one on the right. Merge sort meets exactly these pairs. When it joins two sorted halves, all elements of the right half stood to the right of the left half in the original array. So whenever an element of the right half moves in front of an element of the left half, you have found a pair.

## The limit that decides

100,000 values: the n² way is 5 billion steps.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each number, look at everything to its right and count the smaller ones. This is O(n²), 5 billion steps for 100,000 numbers.

```js
function countSmaller(nums) {
  return nums.map((x, i) => nums.slice(i + 1).filter(y => y < x).length);
}
```

## A better way

[[cost O(n log n), O(n²) worst case | O(n)]]

Walk from the right and keep the numbers you have seen in a sorted list. The place where a new number belongs, found with binary search, is exactly the number of smaller elements. The search is quick, but inserting into an array moves many elements: O(n²) in the worst case.

```js
function countSmaller(nums) {
  const sorted = [], out = new Array(nums.length);
  for (let i = nums.length - 1; i >= 0; i--) {
    let lo = 0, hi = sorted.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (sorted[mid] < nums[i]) lo = mid + 1;
      else hi = mid;
    }
    out[i] = lo;
    sorted.splice(lo, 0, nums[i]);
  }
  return out;
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

Use merge sort, and count while merging. When you place an element of the left half, look at how many elements of the right half have **already been placed**. All of them are smaller, and all of them stood to its right. Add that number to its counter. Sort the indices and not the values, so that you know which counter belongs to which element.

## The solution, step by step

1. Start with the list of indices 0, 1, 2 and so on.
1. Split it in half, and sort both halves with the same function.
1. Merge: before placing index i of the left half, first place all indices of the right half with smaller values. j counts them.
1. Add j to count[i], then place i.
1. Append the rest of the right half.

## The full code

```js
function countSmaller(nums) {
  const count = new Array(nums.length).fill(0);
  const sort = order => { // sorts indices by value
    if (order.length < 2) return order;
    const mid = order.length >> 1;
    const left = sort(order.slice(0, mid)), right = sort(order.slice(mid));
    const merged = [];
    let j = 0;
    for (const i of left) {
      while (j < right.length && nums[right[j]] < nums[i]) merged.push(right[j++]);
      count[i] += j; // j right items are smaller than this one
      merged.push(i);
    }
    return merged.concat(right.slice(j));
  };
  sort(nums.map((_, i) => i));
  return count;
}
```

```py
def countSmaller(nums):
    count = [0] * len(nums)

    def sort(order):  # sorts indices by value
        if len(order) < 2:
            return order
        mid = len(order) // 2
        left, right = sort(order[:mid]), sort(order[mid:])
        merged, j = [], 0
        for i in left:
            while j < len(right) and nums[right[j]] < nums[i]:
                merged.append(right[j])
                j += 1
            count[i] += j  # j right items are smaller than this one
            merged.append(i)
        return merged + right[j:]

    sort(list(range(len(nums))))
    return count
```

```cpp
vector<int> sortIndices(vector<int>& nums, vector<int> order, vector<int>& count) {
    if (order.size() < 2) return order;
    int mid = order.size() / 2;
    auto left = sortIndices(nums, vector<int>(order.begin(), order.begin() + mid), count);
    auto right = sortIndices(nums, vector<int>(order.begin() + mid, order.end()), count);
    vector<int> merged;
    size_t j = 0;
    for (int i : left) {
        while (j < right.size() && nums[right[j]] < nums[i]) merged.push_back(right[j++]);
        count[i] += j; // j right items are smaller than this one
        merged.push_back(i);
    }
    merged.insert(merged.end(), right.begin() + j, right.end());
    return merged;
}

vector<int> countSmaller(vector<int>& nums) {
    vector<int> count(nums.size(), 0), order(nums.size());
    iota(order.begin(), order.end(), 0);
    sortIndices(nums, order, count);
    return count;
}
```

## Walk through an example

Take `[5, 2, 6, 1]`.
1. Halves [5, 2] and [6, 1].
1. Merge 5 with 2: 2 is placed first, so count(5) = 1. Sorted: 2, 5.
1. Merge 6 with 1: 1 is placed first, so count(6) = 1. Sorted: 1, 6.
1. Merge [2, 5] with [1, 6]: before 2, the 1 is placed: count(2) = 1. Before 5, only the 1 is placed: count(5) = 1 + 1 = 2.
1. The answer is [2, 1, 1, 0].

## Why it works, and what it costs

It is merge sort with one more addition per element: O(n log n) time and O(n) memory. No pair is missed, because any two elements are in different halves in exactly one merge.

## What stays true at every step

Before merging, every index in the right half stands **behind** every index in the left half in the original order. So when a left value is placed, all right values placed before it are smaller **and** come later. Pairs inside one half were counted one level deeper.

## Common mistakes

- Using ≤ in the comparison. Equal numbers would be counted as smaller.
- Sorting the values and losing their original positions.

## An input that breaks a tempting shortcut

`nums = [2,2]`. For equal values, the **left** one must be placed first. If you take the right one first, equal values count as smaller, and you get [1,0]. The right answer is **[0,0]**.

## What the interviewer asks next

- **With another structure?** A Fenwick tree over the sorted values, filled from the right.
- **Only the total number of pairs?** The same merge sort with one counter: inversions.

## Remember this

Counting "larger on the left, smaller on the right" is a side product of merge sort.

## Similar problems to practise

- [Reverse Pairs](https://leetcode.com/problems/reverse-pairs/) (hard). Count with a factor of two.
- [Count of Range Sum](https://leetcode.com/problems/count-of-range-sum/) (hard). The same on running totals.
- [Queue Reconstruction by Height](https://leetcode.com/problems/queue-reconstruction-by-height/) (medium). Uses the counts to rebuild an order.
- [Range Sum Query - Mutable](/problems/range-sum-query-mutable) (medium). The Fenwick tree behind the other solution.
- [Sort an Array](/problems/sort-an-array) (medium). The merge sort by itself.
