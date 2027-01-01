---
title: "Starting file for raw input"
---


```js
const lines = require('fs').readFileSync(0, 'utf8').split('\n');
let at = 0;
const nextLine = () => lines[at++].trim();
const nextNums = () => nextLine().split(' ').map(Number);

function solve(nums) {
  return nums.reduce((a, b) => a + b, 0); // your answer goes here
}

const tests = Number(nextLine());
const out = [];
for (let t = 0; t < tests; t++) {
  nextLine(); // n, not needed in JavaScript
  out.push(solve(nextNums()));
}
console.log(out.join('\n')); // print once, it is faster
```

```py
import sys
data = iter(sys.stdin.buffer.read().split())

def next_int():
    return int(next(data))

def solve(nums):
    return sum(nums)  # your answer goes here

out = []
for _ in range(next_int()):
    n = next_int()
    out.append(solve([next_int() for _ in range(n)]))
print('\n'.join(map(str, out)))  # print once, it is faster
```

```cpp
#include <bits/stdc++.h>
using namespace std;

long long solve(vector<int>& nums) {
    return accumulate(nums.begin(), nums.end(), 0LL); // your answer goes here
}

int main() {
    ios::sync_with_stdio(false); // fast input
    cin.tie(nullptr);
    int tests;
    cin >> tests;
    while (tests--) {
        int n;
        cin >> n;
        vector<int> nums(n);
        for (int& x : nums) cin >> x;
        cout << solve(nums) << '\n'; // endl would be slow
    }
}
```
