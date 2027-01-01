## The problem

Return the square root of `x`, rounded down to a whole number. Do not use a built-in square root or power function.

## Examples

### Example 1

[[example 1]]

2 · 2 = 4.

### Example 2

[[example 2]]

The root of 8 is 2.82…, so the answer is 2.

## Limits

- 0 ≤ x ≤ 2,147,483,647

[[try-first]]

## Understand it first

“Is m · m at most x?” is yes for small m and no for large ones. You look for the **last yes**.

## The limit that decides

x goes up to 2³¹ - 1. This limit is there for the overflow.

## Start simple: brute force

[[cost O(√x) | O(1)]]

Count 1, 2, 3, … until the square is too large. For two billion this is 46,341 steps.

```py
def mySqrt(x):
    return math.isqrt(x)
```

## The best way: the key idea

[[cost O(log x) | O(1)]]

Binary search. If the middle fits, it may be the answer, so keep it: `low = mid`. If not, go below it. Because `low = mid`, round the middle **up**, or the loop never ends.

## The solution, step by step

1. The answer is between 0 and 46,340.
1. Take the middle, rounded up.
1. It fits: `low = mid`. Otherwise `high = mid - 1`.
1. Return `low`.

## The full code

```js
function mySqrt(x) {
  let low = 0, high = 46340; // 46341 squared is too large for the limit
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (mid * mid <= x) low = mid;
    else high = mid - 1;
  }
  return low;
}
```

```py
def mySqrt(x):
    low, high = 0, x
    while low < high:
        mid = (low + high + 1) // 2
        if mid * mid <= x:
            low = mid
        else:
            high = mid - 1
    return low
```

```cpp
int mySqrt(int x) {
    int low = 0, high = 46340; // 46341 squared is too large for the limit
    while (low < high) {
        int mid = (low + high + 1) / 2;
        if (mid * mid <= x) low = mid;
        else high = mid - 1;
    }
    return low;
}
```

## Walk through an example

Take 8, for short between 0 and 4.
1. mid 2: 4 fits. low = 2.
1. mid 3: 9 is too large. high = 2.
1. The answer is 2.

## Why it works, and what it costs

About 16 steps for every possible x.

## What stays true at every step

`low · low` is at most x, and every number above `high` is too large.

## Common mistakes

- Rounding the middle down with `low = mid`: with low 2 and high 3 it stays at 2 forever.
- `mid * mid` overflows 32 bits if the range goes up to x.

## An input that breaks a tempting shortcut

`x = 2147395599`, one less than 46340². A floating-point root can round up to 46340. The right answer is **46339**.

## What the interviewer asks next

- **More digits?** Search with fractions, or use Newton’s method: replace g by (g + x / g) / 2. It doubles the correct digits in each step.
- **First yes or last yes?** First yes: round down, `high = mid`. Last yes: round up, `low = mid`.

## Remember this

Last yes: round up, and keep the middle.

## Similar problems to practise

- [Valid Perfect Square](https://leetcode.com/problems/valid-perfect-square/) (easy). Yes or no with the same search.
- [Koko Eating Bananas](/problems/koko-eating-bananas) (medium). The same kind of search with another test.
