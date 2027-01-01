---
title: "Binary search: first value that works"
function: "ceilSqrt"
---

Works for an index or an answer. Only `works` changes. This example finds the rounded-up square root.

```js
function firstTrue(lo, hi, works) { // false false TRUE true true
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    if (works(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function ceilSqrt(n) {
  return firstTrue(0, n, x => x * x >= n);
}
```

```py
def firstTrue(lo, hi, works):  # false false TRUE true true
    while lo < hi:
        mid = (lo + hi) // 2
        if works(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

def ceilSqrt(n):
    return firstTrue(0, n, lambda x: x * x >= n)
```

```cpp
template <class F>
int firstTrue(int lo, int hi, F works) { // false false TRUE true true
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (works(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;
}

int ceilSqrt(int n) {
    return firstTrue(0, n, [&](int x) { return 1LL * x * x >= n; });
}
```
