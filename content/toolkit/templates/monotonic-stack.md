---
title: "Monotonic stack: next greater"
function: "nextGreater"
---

Flip the comparison for next smaller. Loop from the right for previous.

```js
function nextGreater(nums) {
  const out = new Array(nums.length).fill(-1), waiting = [];
  for (let i = 0; i < nums.length; i++) {
    while (waiting.length && nums[waiting[waiting.length - 1]] < nums[i]) out[waiting.pop()] = nums[i];
    waiting.push(i);
  }
  return out;
}
```

```py
def nextGreater(nums):
    out, waiting = [-1] * len(nums), []
    for i, x in enumerate(nums):
        while waiting and nums[waiting[-1]] < x:
            out[waiting.pop()] = x
        waiting.append(i)
    return out
```

```cpp
vector<int> nextGreater(vector<int>& nums) {
    vector<int> out(nums.size(), -1), waiting;
    for (int i = 0; i < (int)nums.size(); i++) {
        while (!waiting.empty() && nums[waiting.back()] < nums[i]) {
            out[waiting.back()] = nums[i];
            waiting.pop_back();
        }
        waiting.push_back(i);
    }
    return out;
}
```
