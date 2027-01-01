## The problem

Take every unbroken part of the array `arr`, find its smallest value, and add all of these up. Return the sum modulo 1,000,000,007.

## Examples

### Example 1

[[example 1]]

The ten parts have the minimums 3, 1, 2, 4, 1, 1, 2, 1, 1, 1. Together 17.

### Example 2

[[example 2]]

The sum over all fifteen parts is 444.

## Limits

- 1 ≤ arr.length ≤ 30,000
- 1 ≤ arr[i] ≤ 30,000
- Return the sum modulo 1,000,000,007

[[try-first]]

## Understand it first

There are about n²/2 parts. That is too many to look at. Turn the question around: take one value and ask in how many parts **it** is the smallest. The part must contain it, and may grow to both sides until something smaller comes.

## The limit that decides

30,000 values: about 450 million parts. Too many to touch, so count them in groups.

## Start simple: brute force

[[cost O(n²) | O(1)]]

From each start, let the part grow and keep the smallest value. With 30,000 values this is 450 million steps.

```py
def sumSubarrayMins(arr):
    return sum(min(arr[i:j + 1]) for i in range(len(arr)) for j in range(i, len(arr))) % (10 ** 9 + 7)
```

## The best way: the key idea

[[cost O(n) | O(n)]]

If the next smaller value on the left is `a` places away and on the right `b` places away, there are a · b such parts. A stack with rising values gives both borders at the moment when a value is taken off.

## The solution, step by step

1. Walk over the array, and once more with an end mark.
1. While the top is not smaller than the new value, take it off.
1. Its right border is the new position, its left border is what is now on top.
1. Add value · left distance · right distance.

## The full code

```js
function sumSubarrayMins(arr) {
  const MOD = 1e9 + 7, stack = [];
  let sum = 0;
  for (let i = 0; i <= arr.length; i++) {
    while (stack.length && (i === arr.length || arr[stack[stack.length - 1]] >= arr[i])) {
      const at = stack.pop(), before = stack.length ? stack[stack.length - 1] : -1;
      sum = (sum + arr[at] * ((at - before) * (i - at) % MOD)) % MOD;
    }
    stack.push(i);
  }
  return sum;
}
```

```py
def sumSubarrayMins(arr):
    stack, total = [], 0
    for i, x in enumerate(arr + [0]):
        while stack and arr[stack[-1]] >= x:
            at = stack.pop()
            before = stack[-1] if stack else -1
            total += arr[at] * (at - before) * (i - at)
        stack.append(i) if i < len(arr) else None
    return total % (10 ** 9 + 7)
```

```cpp
int sumSubarrayMins(vector<int>& arr) {
    const long long MOD = 1e9 + 7;
    vector<int> stack;
    long long sum = 0;
    int n = arr.size();
    for (int i = 0; i <= n; i++) {
        while (!stack.empty() && (i == n || arr[stack.back()] >= arr[i])) {
            int at = stack.back();
            stack.pop_back();
            long long before = stack.empty() ? -1 : stack.back();
            sum = (sum + (at - before) * (i - at) % MOD * arr[at]) % MOD;
        }
        stack.push_back(i);
    }
    return sum;
}
```

## Walk through an example

Take `[3, 1, 2, 4]`.
1. 3: left 1, right 1: 3.
1. 1: left 2, right 3: 6.
1. 2: left 1, right 2: 4.
1. 4: left 1, right 1: 4.
1. Together 17.

## Why it works, and what it costs

Each position goes on and off once: O(n).

## What stays true at every step

The values on the stack rise from bottom to top. Below each one stands its next smaller value to the left.

## Common mistakes

- Equal values. If both borders use “smaller”, a part with two equal minimums is counted twice. Use “smaller” on one side and “smaller or equal” on the other.
- Large products: take the remainder in time.

## An input that breaks a tempting shortcut

`arr = [2, 2, 2]`. If equal values do not stop a part on either side, the sum is 18 or more. The right answer is **12**: six parts with the minimum 2.

## What the interviewer asks next

- **Largest minus smallest of every part?** Do the same with the largest and subtract.
- **Where else does “contribution” help?** Whenever you add something up over all parts or all pairs.

## Remember this

Do not ask each part for its minimum. Ask each value for its parts.

## Similar problems to practise

- [Largest Rectangle in Histogram](/problems/largest-rectangle-in-histogram) (hard). The same two borders, used for an area.
- [Sum of Subarray Ranges](https://leetcode.com/problems/sum-of-subarray-ranges/) (medium). Largest minus smallest.
