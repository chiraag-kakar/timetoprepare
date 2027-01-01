## The problem

You are given an array of integers `nums` and an integer `k`. Return the `k`-th largest element.

This means the element that would stand at place k if you sorted the array from large to small. Equal values count separately, so in `[5, 5, 4]` the second largest element is 5, not 4.

Can you solve it without sorting the whole array?

## Examples

### Example 1

[[example 1]]

From large to small: 6, 5, 4, 3, 2, 1. The second one is 5.

### Example 2

[[example 2]]

From large to small: 6, 5, 5, 4, 3, 3, 2, 2, 1. The fourth one is 4.

## Limits

- 1 ≤ k ≤ nums.length ≤ 100,000

[[try-first]]

## Understand it first

Sorting answers far more than you asked. It tells you the position of every element, but you want only one. Imagine a talent show in which you only need the best k people. You do not have to rank all the others. You only have to know who is among the best k, and who is the weakest of them.

## The limit that decides

100,000 values: sorting is fine, too. Say this first.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Sort the array from large to small and take the element at index k - 1. This takes O(n log n) and one line of code. It is a fair start in an interview.

```js
function findKthLargest(nums, k) {
  return [...nums].sort((a, b) => b - a)[k - 1];
}
```

```py
def findKthLargest(nums, k):
    return sorted(nums, reverse=True)[k - 1]
```

```cpp
int findKthLargest(vector<int>& nums, int k) {
    sort(nums.rbegin(), nums.rend());
    return nums[k - 1];
}
```

## A better way

[[cost O(n log k) | O(k)]]

Keep a **min-heap** with only the k largest elements so far. A min-heap is a structure that gives you its smallest element at once, and adds or removes in O(log size). Add each number. If the heap has more than k elements, remove the smallest. In the end, the smallest of the k largest is on top, and this is the answer. It takes O(n log k) and also works when numbers keep arriving.

```js
function findKthLargest(nums, k) {
  const heap = new Heap();
  for (const x of nums) {
    heap.push(x);
    if (heap.size > k) heap.pop();
  }
  return heap.peek();
}
```

```py
import heapq

def findKthLargest(nums, k):
    heap = []  # the k largest so far, smallest on top
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]
```

```cpp
int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap; // the k largest so far, smallest on top
    for (int x : nums) {
        heap.push(x);
        if (heap.size() > k) heap.pop();
    }
    return heap.top();
}
```

## The best way: the key idea

[[cost O(n) average | O(n)]]

**Quickselect.** Choose a random element, the pivot. Split the numbers into larger, equal and smaller ones. Now count. If there are at least k larger numbers, the answer is among them, so forget the rest. If the answer lies in the equal group, it is the pivot. Otherwise look among the smaller ones, for a smaller k, because you have already skipped some numbers.

## The solution, step by step

1. Start with all numbers as the pool.
1. Choose a random pivot from the pool, and divide it into bigger, equal and smaller.
1. If k ≤ the number of bigger ones, continue with the bigger ones.
1. Otherwise, if k ≤ bigger + equal, return the pivot.
1. Otherwise subtract bigger + equal from k, and continue with the smaller ones.

## The full code

```js
function findKthLargest(nums, k) {
  let pool = nums;
  while (true) {
    const pivot = pool[Math.floor(Math.random() * pool.length)];
    const bigger = pool.filter(x => x > pivot);
    const smaller = pool.filter(x => x < pivot);
    const equal = pool.length - bigger.length - smaller.length;
    if (k <= bigger.length) pool = bigger;
    else if (k <= bigger.length + equal) return pivot;
    else {
      k -= bigger.length + equal;
      pool = smaller;
    }
  }
}
```

```py
import random

def findKthLargest(nums, k):
    pool = nums
    while True:
        pivot = random.choice(pool)
        bigger = [x for x in pool if x > pivot]
        smaller = [x for x in pool if x < pivot]
        equal = len(pool) - len(bigger) - len(smaller)
        if k <= len(bigger):
            pool = bigger
        elif k <= len(bigger) + equal:
            return pivot
        else:
            k -= len(bigger) + equal
            pool = smaller
```

```cpp
int findKthLargest(vector<int>& nums, int k) {
    vector<int> pool = nums;
    while (true) {
        int pivot = pool[rand() % pool.size()];
        vector<int> bigger, smaller;
        for (int x : pool) {
            if (x > pivot) bigger.push_back(x);
            else if (x < pivot) smaller.push_back(x);
        }
        int big = bigger.size(), equal = pool.size() - bigger.size() - smaller.size();
        if (k <= big) pool = bigger;
        else if (k <= big + equal) return pivot;
        else {
            k -= big + equal;
            pool = smaller;
        }
    }
}
```

## Walk through an example

Take `[3, 2, 1, 5, 6, 4]` and k = 2. Suppose the pivot is 3.
1. Bigger: [5, 6, 4], equal: 1 number, smaller: [2, 1].
1. k = 2 is not more than 3, so continue with [5, 6, 4].
1. Suppose the pivot is 5. Bigger: [6], equal: 1 number, smaller: [4].
1. k = 2 is more than 1, but not more than 1 + 1. Return 5.

## Why it works, and what it costs

The first round reads n numbers. On average about half of them remain, then a quarter, and n + n/2 + n/4 + ... is less than 2n. So the average time is O(n). With very bad luck, each pivot removes only one number: O(n²). A random pivot makes this extremely unlikely. This version creates new arrays: O(n) memory. A version that swaps inside the array needs O(1).

## What stays true at every step

After dividing, the pivot is at its final place: everything before it is not smaller, everything after it is not larger. If this is place k, you are finished. Otherwise the answer lies on exactly one side, and the other one never has to be looked at again.

## Common mistakes

- Always choosing the first element as the pivot. For a sorted array this is the worst case.
- Forgetting to reduce k when you continue with the smaller numbers.
- Using a max-heap of size k. It would remove the largest elements, which are the ones you need.

## An input that breaks a tempting shortcut

`nums = [3,3,2]`, `k = 2`. The second largest **place** is asked for, not the second largest different value. With a set you get 2. The right answer is **3**. If all values are equal, a simple division needs n² steps. Three parts (larger, equal, smaller) help.

## What the interviewer asks next

- **As a stream?** A min-heap with k values.
- **Protect quickselect against bad luck?** A random pivot. In theory, the median of medians guarantees O(n).

## Remember this

Top k of something: a min-heap of size k. One position only: quickselect.

## Similar problems to practise

- [Kth Largest Element in a Stream](/problems/kth-largest-element-in-a-stream) (easy). Values keep arriving, so the size-k heap is the answer.
- [K Closest Points to Origin](/problems/k-closest-points-to-origin) (medium). Same heap, ordered by distance.
- [Top K Frequent Elements](/problems/top-k-frequent-elements) (medium). Count first.
- [Kth Smallest Element in a Sorted Matrix](https://leetcode.com/problems/kth-smallest-element-in-a-sorted-matrix/) (medium). Heap over row fronts, or search over values.
- [Last Stone Weight](https://leetcode.com/problems/last-stone-weight/) (easy). A max heap you keep popping and pushing.
