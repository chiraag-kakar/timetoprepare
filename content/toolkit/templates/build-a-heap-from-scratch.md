---
title: "Build a heap from scratch"
---

An array is enough. The children of i are at 2i + 1 and 2i + 2. New items float up, the last item sinks down.

```js
class MinHeap {
  constructor() {
    this.items = [];
  }
  swap(i, j) {
    [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
  }
  push(value) {
    let i = this.items.push(value) - 1;
    while (i > 0) { // float up
      const parent = (i - 1) >> 1;
      if (this.items[parent] <= this.items[i]) break;
      this.swap(i, parent);
      i = parent;
    }
  }
  pop() {
    this.swap(0, this.items.length - 1);
    const top = this.items.pop();
    let i = 0;
    while (true) { // sink down
      let small = i;
      for (const child of [2 * i + 1, 2 * i + 2])
        if (child < this.items.length && this.items[child] < this.items[small]) small = child;
      if (small === i) return top;
      this.swap(i, small);
      i = small;
    }
  }
}
```

```py
class MinHeap:
    def __init__(self):
        self.items = []

    def push(self, value):
        h = self.items
        h.append(value)
        i = len(h) - 1
        while i > 0 and h[(i - 1) // 2] > h[i]:  # float up
            parent = (i - 1) // 2
            h[i], h[parent] = h[parent], h[i]
            i = parent

    def pop(self):
        h = self.items
        h[0], h[-1] = h[-1], h[0]
        top = h.pop()
        i = 0
        while True:  # sink down
            small = i
            for child in (2 * i + 1, 2 * i + 2):
                if child < len(h) and h[child] < h[small]:
                    small = child
            if small == i:
                return top
            h[i], h[small] = h[small], h[i]
            i = small
```

```cpp
class MinHeap {
    vector<int> items;
public:
    void push(int value) {
        items.push_back(value);
        int i = items.size() - 1;
        while (i > 0 && items[(i - 1) / 2] > items[i]) { // float up
            swap(items[i], items[(i - 1) / 2]);
            i = (i - 1) / 2;
        }
    }
    int pop() {
        int top = items[0], i = 0;
        items[0] = items.back();
        items.pop_back();
        int n = items.size();
        while (true) { // sink down
            int small = i;
            for (int child : {2 * i + 1, 2 * i + 2})
                if (child < n && items[child] < items[small]) small = child;
            if (small == i) return top;
            swap(items[i], items[small]);
            i = small;
        }
    }
};
```
