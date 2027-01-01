---
tags: ["bit manipulation", "XOR", "bitmask", "gcd", "modulo"]
sources: [["CP-Algorithms: bit manipulation", "https://cp-algorithms.com/algebra/bit-manipulation.html"], ["CP-Algorithms: Euclidean algorithm", "https://cp-algorithms.com/algebra/euclid-algorithm.html"], ["MDN: bitwise OR and 32-bit numbers", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_OR"]]
---

A hotel has 32 rooms, and a board with 32 switches: on means occupied. To the computer this board is **one number**. Checking, adding and removing a guest takes one step each. That is all that bit manipulation is.

## The five tools

| Write | Meaning | Example with 12 = 1100 |
|---|---|---|
| `x & 1` | the last bit: odd or even | 0, so even |
| `x >> k & 1` | is switch k on? | k = 2: 1 |
| `x \| 1 << k` | turn switch k on | k = 0: 1101 = 13 |
| `x & ~(1 << k)` | turn switch k off | k = 3: 0100 = 4 |
| `x & (x - 1)` | turn off the lowest switch that is on | 1100 & 1011 = 1000 = 8 |

The last one is worth learning. It answers two questions. How many switches are on? Repeat it until 0 is left and count. Is x a power of two? Then exactly one switch is on, so `x > 0` and `x & (x - 1)` is 0.

## XOR: equal things cancel
`a ^ b` has a 1 where the bits differ. Three rules follow:

- `a ^ a = 0`
- `a ^ 0 = a`
- The order does not matter.

Every number appears twice and one appears once: 4, 1, 2, 1, 2. XOR everything. The pairs cancel, and 4 is left. No memory is needed.

**Two** numbers appear once? XOR everything gives `a ^ b`. Take any bit in which they differ. Divide all numbers by this bit into two groups. In each group one number is left.

## A number as a set
With n ≤ 20 you can try all subsets: count from 0 to 2ⁿ - 1, and read each number as a set of switches. For n = 20 this is about a million.

In **bitmask dynamic programming** the state is “which cities have I visited?”, and this set is the index of an array. For 15 cities: 2¹⁵ · 15 = 491,520 states.

## Number theory in four lines
- **Greatest common divisor**: `gcd(a, b) = gcd(b, a % b)`, until b is 0. gcd(48, 18): 48 % 18 = 12, 18 % 12 = 6, 12 % 6 = 0. Result 6. It takes O(log n) steps.
- **Is n prime?** Try divisors up to the square root. If n = a · b, one of them is at most √n.
- **All primes up to n**: cross out the multiples of each prime (sieve). About n log log n steps.
- **Power**: x¹³ = x⁸ · x⁴ · x¹. Square again and again and multiply where the bit of 13 = 1101 is on. Four squarings in place of twelve multiplications.

**Modulo.** Large results are often asked “modulo 1,000,000,007”. You may take the remainder after each addition and multiplication. Not after a division. And the product of two such numbers reaches 10¹⁸: too large for normal numbers in JavaScript, which are exact only up to about 9 · 10¹⁵.

## Traps
- In JavaScript, `|`, `&` and `<<` work with 32 bits and a sign. `1 << 31` is negative. Use `>>> 0` to read it without a sign.
- `&` binds weaker than `==` in C++ and JavaScript. Write `(x & 1) === 0` with brackets.
- In Python, numbers have no limit. “32 bits” must be made by hand with `& 0xFFFFFFFF`.

## The code to know by heart

[[solution single-number]]

## Interview questions
**Find the one number that appears once, without extra memory.** XOR all numbers. Equal ones cancel, 0 changes nothing, and the order does not matter. The one that is left is the answer.

**How do you test for a power of two, and why does it work?** `x > 0 && (x & (x - 1)) === 0`. A power of two has exactly one bit on. Subtracting 1 turns it off and turns on all below it, so both have no bit in common.

**When do you use a number as a set?** When there are at most about 20 elements. All subsets fit into an array, and “is it in the set” is one step. In databases, permissions are often stored this way.

**Why do we take the remainder so often in large counts?** So that the numbers stay small. Addition and multiplication allow it at each step. Division does not: you would need the modular inverse.
