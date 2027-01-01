---
title: "Segment tree: range max with updates"
---

Change `Math.max` and the empty value for min or sum. The range is [left, right), so the right end is not included.

```js
class SegTree {
  constructor(nums) {
    this.n = nums.length;
    this.tree = [...new Array(this.n).fill(-Infinity), ...nums]; // leaves start at n
    for (let i = this.n - 1; i > 0; i--) this.tree[i] = Math.max(this.tree[2 * i], this.tree[2 * i + 1]);
  }
  update(index, value) {
    let i = index + this.n;
    this.tree[i] = value;
    for (i >>= 1; i > 0; i >>= 1) this.tree[i] = Math.max(this.tree[2 * i], this.tree[2 * i + 1]);
  }
  query(left, right) {
    let best = -Infinity;
    for (let l = left + this.n, r = right + this.n; l < r; l >>= 1, r >>= 1) {
      if (l & 1) best = Math.max(best, this.tree[l++]);
      if (r & 1) best = Math.max(best, this.tree[--r]);
    }
    return best;
  }
}
```

```py
class SegTree:
    def __init__(self, nums):
        self.n = len(nums)
        self.tree = [float('-inf')] * self.n + nums  # leaves start at n
        for i in range(self.n - 1, 0, -1):
            self.tree[i] = max(self.tree[2 * i], self.tree[2 * i + 1])

    def update(self, index, value):
        i = index + self.n
        self.tree[i] = value
        while i > 1:
            i //= 2
            self.tree[i] = max(self.tree[2 * i], self.tree[2 * i + 1])

    def query(self, left, right):
        best = float('-inf')
        l, r = left + self.n, right + self.n
        while l < r:
            if l & 1:
                best = max(best, self.tree[l])
                l += 1
            if r & 1:
                r -= 1
                best = max(best, self.tree[r])
            l //= 2
            r //= 2
        return best
```

```cpp
class SegTree {
    int n;
    vector<int> tree;
public:
    SegTree(vector<int>& nums) : n(nums.size()), tree(2 * nums.size(), INT_MIN) {
        for (int i = 0; i < n; i++) tree[i + n] = nums[i]; // leaves start at n
        for (int i = n - 1; i > 0; i--) tree[i] = max(tree[2 * i], tree[2 * i + 1]);
    }
    void update(int index, int value) {
        int i = index + n;
        tree[i] = value;
        for (i >>= 1; i > 0; i >>= 1) tree[i] = max(tree[2 * i], tree[2 * i + 1]);
    }
    int query(int left, int right) {
        int best = INT_MIN;
        for (int l = left + n, r = right + n; l < r; l >>= 1, r >>= 1) {
            if (l & 1) best = max(best, tree[l++]);
            if (r & 1) best = max(best, tree[--r]);
        }
        return best;
    }
};
```
