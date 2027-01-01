---
title: "Sliding window: shortest valid"
function: "shortestWithSum"
---

Record inside the shrinking loop. Needs values that are not negative.

```js
function shortestWithSum(nums, target) {
  let left = 0, sum = 0, best = Infinity;
  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (sum >= target) { // valid: record, then try smaller
      best = Math.min(best, right - left + 1);
      sum -= nums[left++];
    }
  }
  return best === Infinity ? 0 : best;
}
```

```py
def shortestWithSum(nums, target):
    left = total = 0
    best = float('inf')
    for right, x in enumerate(nums):
        total += x
        while total >= target:  # valid: record, then try smaller
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float('inf') else best
```

```cpp
int shortestWithSum(vector<int>& nums, int target) {
    int left = 0, sum = 0, best = INT_MAX;
    for (int right = 0; right < (int)nums.size(); right++) {
        sum += nums[right];
        while (sum >= target) { // valid: record, then try smaller
            best = min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == INT_MAX ? 0 : best;
}
```
