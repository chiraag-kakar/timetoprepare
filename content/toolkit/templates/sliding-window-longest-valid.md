---
title: "Sliding window: longest valid"
function: "longestWithAtMostKKinds"
---

Grow, shrink while the window breaks the rule, then record. Change only the marked lines.

```js
function longestWithAtMostKKinds(s, k) {
  const count = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    count.set(s[right], (count.get(s[right]) || 0) + 1); // add the right item
    while (count.size > k) { // the rule is broken
      const out = s[left++]; // remove the left item
      count.set(out, count.get(out) - 1);
      if (count.get(out) === 0) count.delete(out);
    }
    best = Math.max(best, right - left + 1); // valid here: record
  }
  return best;
}
```

```py
from collections import defaultdict

def longestWithAtMostKKinds(s, k):
    count = defaultdict(int)
    left = best = 0
    for right, ch in enumerate(s):
        count[ch] += 1  # add the right item
        while len(count) > k:  # the rule is broken
            out = s[left]  # remove the left item
            count[out] -= 1
            if count[out] == 0:
                del count[out]
            left += 1
        best = max(best, right - left + 1)  # valid here: record
    return best
```

```cpp
int longestWithAtMostKKinds(string s, int k) {
    unordered_map<char, int> count;
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        count[s[right]]++; // add the right item
        while ((int)count.size() > k) { // the rule is broken
            char out = s[left++]; // remove the left item
            if (--count[out] == 0) count.erase(out);
        }
        best = max(best, right - left + 1); // valid here: record
    }
    return best;
}
```
