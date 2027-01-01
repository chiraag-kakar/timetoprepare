---
title: "Heap: keep the best k"
function: "kLargest"
---

For the k largest use a min heap, so the weakest is on top and easy to drop.

```js
function kLargest(nums, k) {
  const heap = new Heap((a, b) => a - b);
  for (const x of nums) {
    heap.push(x);
    if (heap.size > k) heap.pop();
  }
  return heap.items.sort((a, b) => b - a);
}
```

```py
import heapq

def kLargest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return sorted(heap, reverse=True)
```

```cpp
vector<int> kLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> heap; // min heap
    for (int x : nums) {
        heap.push(x);
        if ((int)heap.size() > k) heap.pop();
    }
    vector<int> out;
    while (!heap.empty()) {
        out.push_back(heap.top());
        heap.pop();
    }
    reverse(out.begin(), out.end());
    return out;
}
```
