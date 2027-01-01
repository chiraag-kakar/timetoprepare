## The problem

You are given a list of `points`, each one as `[x, y]`, and a number `k`. Return the `k` points that are nearest to the point (0, 0).

The distance is the straight line: √(x² + y²). You may return the points in any order.

## Examples

### Example 1

[[example 1]]

The first point has the distance √10, the second √8. The second is nearer.

### Example 2

[[example 2]]

The squares of the distances are 18, 26 and 20. The two smallest belong to [3, 3] and [-2, 4].

## Limits

- 1 ≤ k ≤ points.length ≤ 10^4
- -10^4 ≤ x, y ≤ 10^4
- The k nearest points are unique, except for their order

[[try-first]]

## Understand it first

This is "top k" with an order **of your own**. The values are not numbers but points, and you decide what "better" means: a smaller distance. Two things make it easier. You never need the square root, because if x² + y² is smaller, the root is smaller too. And nobody asks for the order **among** the k points.

## The limit that decides

Imagine that the points do not lie in a list, but arrive one after the other, a billion of them, and k is 100. You cannot store them all. So the decisive question is: what is the least you have to remember? Only the 100 best so far.

## Start simple: brute force

[[cost O(n log n) | O(n)]]

Sort all points by their distance and take the first k. One line, O(n log n). Choose it if the result has to be **sorted** anyway, or if n is small.

```js
function kClosest(points, k) {
  const far = ([x, y]) => x * x + y * y;
  return [...points].sort((a, b) => far(a) - far(b)).slice(0, k);
}
```

```py
def kClosest(points, k):
    return sorted(points, key=lambda p: p[0] ** 2 + p[1] ** 2)[:k]
```

```cpp
vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    auto far = [](const vector<int>& p) { return p[0] * p[0] + p[1] * p[1]; };
    sort(points.begin(), points.end(), [&](auto& a, auto& b) { return far(a) < far(b); });
    return vector<vector<int>>(points.begin(), points.begin() + k);
}
```

## A better way

[[cost O(n) average | O(n)]]

**Quickselect**, as with the k-th largest element: choose a random distance, divide into nearer, equal and farther, and continue only on the side where the border lies. It takes O(n) on average. In exchange, all points must be in memory, and the result has no order. If you swap inside the list, you change the input.

```js
function kClosest(points, k) {
  const far = ([x, y]) => x * x + y * y;
  let pool = points, out = [];
  while (true) {
    const pivot = far(pool[Math.floor(Math.random() * pool.length)]);
    const near = pool.filter(p => far(p) < pivot), same = pool.filter(p => far(p) === pivot);
    const need = k - out.length;
    if (need < near.length) pool = near;
    else if (need <= near.length + same.length) return [...out, ...near, ...same.slice(0, need - near.length)];
    else {
      out = [...out, ...near, ...same];
      pool = pool.filter(p => far(p) > pivot);
    }
  }
}
```

```py
import random

def kClosest(points, k):
    far = lambda p: p[0] ** 2 + p[1] ** 2
    pool, out = points, []
    while True:
        pivot = far(random.choice(pool))
        near = [p for p in pool if far(p) < pivot]
        same = [p for p in pool if far(p) == pivot]
        need = k - len(out)
        if need < len(near):
            pool = near
        elif need <= len(near) + len(same):
            return out + near + same[:need - len(near)]
        else:
            out = out + near + same
            pool = [p for p in pool if far(p) > pivot]
```

```cpp
vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    auto far = [](const vector<int>& p) { return p[0] * p[0] + p[1] * p[1]; };
    nth_element(points.begin(), points.begin() + (k - 1), points.end(),
                [&](const vector<int>& a, const vector<int>& b) { return far(a) < far(b); });
    return vector<vector<int>>(points.begin(), points.begin() + k);
}
```

## The best way: the key idea

[[cost O(n log k) | O(k)]]

Keep a heap with at most k points and the **farthest on top**. If a new point arrives, put it in. If there are now k + 1, remove the top. You always throw away the worst one, so the k best remain. It sounds the wrong way round, but for the k **smallest** you need a **max** heap: you want to see quickly who has to leave.

## The solution, step by step

1. Calculate the distance as x² + y².
1. Create a heap with the farthest point on top.
1. Put each point in. If the heap has more than k points, remove the top.
1. At the end, everything in the heap is the answer.

## The full code

```js
function kClosest(points, k) {
  const far = ([x, y]) => x * x + y * y; // no square root needed
  const heap = new Heap((a, b) => far(b) - far(a)); // the farthest on top
  for (const p of points) {
    heap.push(p);
    if (heap.size > k) heap.pop(); // drop the farthest
  }
  const out = [];
  while (heap.size) out.push(heap.pop());
  return out;
}
```

```py
import heapq

def kClosest(points, k):
    heap = []  # (negative distance, x, y): the farthest on top
    for x, y in points:
        heapq.heappush(heap, (-(x * x + y * y), x, y))  # no square root needed
        if len(heap) > k:
            heapq.heappop(heap)  # drop the farthest
    return [[x, y] for _, x, y in heap]
```

```cpp
vector<vector<int>> kClosest(vector<vector<int>>& points, int k) {
    priority_queue<pair<int, vector<int>>> heap; // the farthest on top
    for (auto& p : points) {
        heap.push({p[0] * p[0] + p[1] * p[1], p}); // no square root needed
        if ((int)heap.size() > k) heap.pop(); // drop the farthest
    }
    vector<vector<int>> out;
    while (!heap.empty()) {
        out.push_back(heap.top().second);
        heap.pop();
    }
    return out;
}
```

## Walk through an example

Take [3, 3], [5, -1], [-2, 4] and k = 2.
1. [3, 3] with 18: heap 18.
1. [5, -1] with 26: heap 26, 18.
1. [-2, 4] with 20: heap 26, 20, 18. That is one too many, so 26 goes.
1. [3, 3] and [-2, 4] remain.

## Why it works, and what it costs

Each of the n points costs at most O(log k): O(n log k) time. The heap never holds more than k + 1 points: O(k) memory, however many points arrive.

## What stays true at every step

After each point, the heap holds exactly the k nearest of all points seen so far (or all, if there were fewer). The new point can only push out the current worst one. A point that was once removed has k better ones in front of it, so it can never come back.

## Common mistakes

- Using a min heap of size k. It would remove the nearest points.
- Calculating the square root. It costs time, and rounding can make two different distances look the same.
- In languages with small integers: x² + y² can be 200 million here. This still fits into 32 bits, but with larger limits it would not.

## An input that breaks a tempting shortcut

`points = [[3, 3], [0, 5]]`, `k = 1`. If you compare |x| + |y| because it is simpler, you get 6 and 5, and [0, 5] wins. But the real squares are 18 and 25, so [3, 3] is nearer. The order you give the heap must be exactly the one in the question.

## Compare it with its neighbours

| | Sort | Quickselect | Heap of size k |
|---|---|---|---|
| Time | O(n log n) | O(n) on average | O(n log k) |
| Memory | all n points | all n points | only k points |
| Result sorted? | yes | no | no, but O(k log k) more makes it so |
| Points arrive one by one | no | no | **yes** |

[Kth Largest Element](/problems/kth-largest-element-in-an-array) asks for a single position, so quickselect is the best choice there. In [Top K Frequent Elements](/problems/top-k-frequent-elements), the order comes from a count, and counts are at most n. So buckets work there. Distances are not limited in this way.

## What the interviewer asks next

- **Why no square root?** It does not change the order, and whole numbers stay exact.
- **Many questions from different places?** A k-d tree or a grid over the map.

## Remember this

The k smallest: a max heap of size k. The top is the one that has to go.

## Similar problems to practise

- [Kth Largest Element in an Array](/problems/kth-largest-element-in-an-array) (medium). Only one position, and plain numbers.
- [Top K Frequent Elements](/problems/top-k-frequent-elements) (medium). The order comes from a count.
- [Find K Closest Elements](https://leetcode.com/problems/find-k-closest-elements/) (medium). The data is already sorted, so search for the window.
- [Find K Pairs with Smallest Sums](https://leetcode.com/problems/find-k-pairs-with-smallest-sums/) (medium). The candidates are created while you go.
