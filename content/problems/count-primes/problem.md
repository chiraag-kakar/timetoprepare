## The problem

You are given an integer `n`. Return how many **prime numbers** are strictly smaller than n.

A prime number is an integer larger than 1 that can be divided only by 1 and by itself without a remainder. The first ones are 2, 3, 5, 7, 11.

## Examples

### Example 1

[[example 1]]

2, 3, 5 and 7 are smaller than 10.

### Example 2

[[example 2]]

There is no prime number below 0.

## Limits

- 0 ≤ n ≤ 5,000,000

[[try-first]]

## Understand it first

You can check each number separately: "Are you prime?" But then each number starts from zero. The other direction is better: when you find a prime number, you know immediately that all its multiples are **not** prime. So cross them out. What is never crossed out must be prime.

## The limit that decides

5 million: testing each number on its own is too slow.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each number, try all smaller numbers as divisors: O(n²).

```js
function countPrimes(n) {
  let count = 0;
  for (let x = 2; x < n; x++) {
    let prime = true;
    for (let d = 2; d < x && prime; d++) if (x % d === 0) prime = false;
    if (prime) count++;
  }
  return count;
}
```

## A better way

[[cost O(n√n) | O(1)]]

It is enough to try divisors up to the square root. If x = a · b, one of the two factors is at most √x. This takes O(n · √n), which is still slow for 5 million.

```js
function countPrimes(n) {
  let count = 0;
  for (let x = 2; x < n; x++) {
    let prime = true;
    for (let d = 2; d * d <= x && prime; d++) if (x % d === 0) prime = false;
    if (prime) count++;
  }
  return count;
}
```

## The best way: the key idea

[[cost O(n log log n) | O(n)]]

The **Sieve of Eratosthenes**: go upwards from 2. If a number is not crossed out, it is prime. Count it and cross out its multiples. You can begin with p · p, because the smaller multiples, such as 2 · p or 3 · p, were already crossed out by 2 or 3.

## The solution, step by step

1. Create a list `crossed` for 0 to n - 1, filled with false.
1. For p from 2 to n - 1: if p is crossed out, go on.
1. Otherwise raise the counter. Cross out p · p, p · p + p, p · p + 2p, and so on, below n.
1. Return the counter.

## The full code

```js
function countPrimes(n) {
  const crossed = new Uint8Array(Math.max(n, 2));
  let count = 0;
  for (let p = 2; p < n; p++) {
    if (crossed[p]) continue;
    count++;
    for (let x = p * p; x < n; x += p) crossed[x] = 1;
  }
  return count;
}
```

```py
def countPrimes(n):
    if n < 3:
        return 0
    prime = [False, False] + [True] * (n - 2)
    for p in range(2, int(n ** 0.5) + 1):
        if prime[p]:
            for x in range(p * p, n, p):
                prime[x] = False
    return sum(prime)
```

```cpp
int countPrimes(int n) {
    vector<bool> crossed(max(n, 2), false);
    int count = 0;
    for (int p = 2; p < n; p++) {
        if (crossed[p]) continue;
        count++;
        for (long long x = 1LL * p * p; x < n; x += p) crossed[x] = true;
    }
    return count;
}
```

## Walk through an example

Take n = 20.
1. 2 is prime: cross out 4, 6, 8, 10, 12, 14, 16, 18.
1. 3 is prime: cross out 9, 12, 15, 18.
1. 5: 25 is already too large. 7, 11, 13, 17 and 19 are not crossed out either.
1. The primes are 2, 3, 5, 7, 11, 13, 17, 19: eight.

## Why it works, and what it costs

The time is O(n log log n), which in practice is almost linear. The list needs O(n) memory.

## What stays true at every step

When p is reached and not crossed out, it is a prime: any smaller divisor would have crossed it out. Beginning at p · p is enough, because each smaller multiple has a smaller prime divisor.

## Common mistakes

- Counting n itself. The task says strictly smaller.
- Counting 0 or 1 as prime.
- In C++ and Java, p · p can overflow for large p. Use a 64-bit type or stop at the square root of n.

## An input that breaks a tempting shortcut

n = 2. The question asks for primes **smaller** than n, so the answer is 0 and not 1. And if you write `p * p` in C++ with int, it overflows for p from 46,341 on. Therefore stop the outer loop at the root of n.

## What the interviewer asks next

- **Between 10¹² and 10¹² + 10⁶?** Sieve with the primes up to 10⁶, only over this part.
- **Why begin at p · p?** Smaller multiples already have a smaller prime divisor.

## Remember this

Do not check each number. Let each prime cross out its multiples.

## Similar problems to practise

- [Ugly Number II](https://leetcode.com/problems/ugly-number-ii/) (medium). Build numbers from factors instead of removing them.
- [Four Divisors](https://leetcode.com/problems/four-divisors/) (medium). Find divisors up to the square root.
- [Greatest Common Divisor of Strings](https://leetcode.com/problems/greatest-common-divisor-of-strings/) (easy). gcd of the lengths.
- [Water and Jug Problem](https://leetcode.com/problems/water-and-jug-problem/) (medium). gcd again.
- [Closest Prime Numbers in Range](https://leetcode.com/problems/closest-prime-numbers-in-range/) (medium). Sieve, then scan the gaps.
