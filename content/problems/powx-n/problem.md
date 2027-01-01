## The problem

Write a function that calculates `x` to the power of `n`, so xⁿ. x is a decimal number, and n is an integer. n may also be **negative** or 0, and it may be very large. Do not use the built-in power function.

Remember: x⁰ = 1, and x⁻ⁿ = 1 / xⁿ.

## Examples

### Example 1

[[example 1]]

2 multiplied ten times by itself is 1024.

### Example 2

[[example 2]]

2⁻² = 1 / 2² = 1 / 4 = 0.25.

## Limits

- -100 < x < 100
- -2^31 ≤ n ≤ 2^31 - 1
- the result lies between -10^4 and 10^4

[[try-first]]

## Understand it first

To calculate x¹⁶, you do not need 15 multiplications. x · x = x². x² · x² = x⁴. x⁴ · x⁴ = x⁸. x⁸ · x⁸ = x¹⁶. These are only four! By squaring, you double the exponent each time. The only question is what to do with exponents that are not a power of two.

## The limit that decides

n goes down to -2³¹. Its opposite does not fit into 32 bits.

## Start simple: brute force

[[cost O(n) | O(1)]]

Multiply by x n times: O(n). For n = 2 billion this takes too long.

```js
function myPow(x, n) {
  if (x === 1) return 1; // keeps the huge test short
  let result = 1;
  for (let i = 0; i < Math.abs(n); i++) result *= x;
  return n < 0 ? 1 / result : result;
}
```

## A better way

[[cost O(log n) | O(log n)]]

Recursion: calculate the power for half of the exponent, and square the result. If n is odd, multiply once more by x. O(log n) time, and O(log n) memory for the calls.

```js
function myPow(x, n) {
  const power = e => {
    if (e === 0) return 1;
    const half = power(Math.floor(e / 2));
    return e % 2 ? half * half * x : half * half;
  };
  return n < 0 ? 1 / power(-n) : power(n);
}
```

## The best way: the key idea

[[cost O(log n) | O(1)]]

Every number is a sum of powers of two, for example 10 = 8 + 2. So x¹⁰ = x⁸ · x². Go through the binary digits of n from right to left. Meanwhile x becomes x², x⁴, x⁸ and so on. Whenever the current binary digit is 1, multiply the result by the current x.

## The solution, step by step

1. If n is negative, replace x with 1 / x and n with -n.
1. Set result = 1.
1. While n > 0: if n is odd, multiply result by x.
1. Square x, and divide n by 2, rounded down.
1. Return result.

## The full code

```js
function myPow(x, n) {
  if (n < 0) {
    x = 1 / x;
    n = -n;
  }
  let result = 1;
  while (n > 0) {
    if (n % 2 === 1) result *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return result;
}
```

```py
def myPow(x, n):
    if n < 0:
        x, n = 1 / x, -n
    result = 1
    while n:
        if n & 1:
            result *= x
        x *= x
        n >>= 1
    return result
```

```cpp
double myPow(double x, int n) {
    long long e = n; // -n would overflow for INT_MIN
    if (e < 0) {
        x = 1 / x;
        e = -e;
    }
    double result = 1;
    while (e > 0) {
        if (e & 1) result *= x;
        x *= x;
        e >>= 1;
    }
    return result;
}
```

## Walk through an example

Take 2¹⁰.
1. n = 10 is even. x = 4, n = 5.
1. n = 5 is odd: result = 4. x = 16, n = 2.
1. n = 2 is even. x = 256, n = 1.
1. n = 1 is odd: result = 4 · 256 = 1024. n = 0, finished.

## Why it works, and what it costs

n is halved in each step: O(log n) time, so about 31 steps for 2 billion. O(1) memory.

## What stays true at every step

At any time, result · x^n (with the current x and n) is the wanted value. If n is odd, one x moves into the result. Then x is squared, and n is halved. At n = 0, everything is in the result.

## Common mistakes

- In C++ and Java, -n overflows if n is the smallest int. Convert n to a 64-bit number first.
- Forgetting n = 0. The loop does not run, and the result 1 is correct.
- In JavaScript, bit operations work only up to 32 bits. Divide in place of shifting.

## An input that breaks a tempting shortcut

`x = 2`, `n = -2`. If n is negative, the loop never starts, or never ends. First turn x into 1/x and n into -n. The right answer is **0.25**. In C++ and Java, -n of the smallest number does not fit in an int, so use a larger type.

## What the interviewer asks next

- **Modulo a number?** Take the remainder after each multiplication. This is how RSA calculates.
- **Fibonacci with it?** Raise a 2 × 2 matrix to the power n.

## Remember this

Square and halve: each squaring doubles the exponent.

## Similar problems to practise

- [Super Pow](https://leetcode.com/problems/super-pow/) (medium). The power is a list of digits; use modulo.
- [Count Good Numbers](https://leetcode.com/problems/count-good-numbers/) (medium). Fast power with modulo.
- [Divide Two Integers](https://leetcode.com/problems/divide-two-integers/) (medium). Doubling again, but for subtraction.
- [Sqrt(x)](/problems/sqrtx) (easy). Binary search for the opposite question.
- [Sum of Square Numbers](https://leetcode.com/problems/sum-of-square-numbers/) (medium). Two pointers from 0 and the square root.
