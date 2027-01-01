## The problem

You are given two integers, `a` and `b`, which may be negative. Return their sum **without using the operators `+` and `-`**.

## Examples

### Example 1

[[example 1]]

1 + 2 = 3.

### Example 2

[[example 2]]

-2 + 3 = 1.

## Limits

- -1000 ≤ a, b ≤ 1000

[[try-first]]

## Understand it first

Think about how you add on paper: you add digit by digit, and if a result is too large, you carry a 1 to the next place. In binary there are only four cases: 0 + 0 = 0, 0 + 1 = 1, 1 + 0 = 1, and 1 + 1 = 0 with a carry of 1. So you need two things: the digits without carries, and the carries.

## The limit that decides

+ and - are forbidden. So build what the processor does.

## Start simple: brute force

[[cost O(32) | O(1)]]

Do it exactly like on paper, bit by bit from right to left, with a variable for the carry: 32 steps.

```js
function getSum(a, b) {
  let result = 0, carry = 0;
  for (let i = 0; i < 32; i++) {
    const x = (a >> i) & 1, y = (b >> i) & 1;
    result |= (x ^ y ^ carry) << i;
    carry = (x & y) | (x & carry) | (y & carry);
  }
  return result;
}
```

## The best way: the key idea

[[cost O(32) | O(1)]]

Look at the table: the digit without the carry is exactly **XOR** (`a ^ b`), and a carry is created exactly where both bits are 1, which is **AND** (`a & b`). The carry belongs to the next place on the left, so move it by one. Now you have to add these two numbers, which is the same task again. Repeat it until there are no carries.

## The solution, step by step

1. While b is not 0: carry = (a & b) << 1.
1. a = a ^ b.
1. b = carry.
1. Return a.

## The full code

```js
function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a = a ^ b; // add without carrying
    b = carry;
  }
  return a;
}
```

```py
def getSum(a, b):
    mask = 0xFFFFFFFF  # keep 32 bits
    while b & mask:
        a, b = a ^ b, (a & b) << 1
    a &= mask
    return a if a <= 0x7FFFFFFF else ~(a ^ mask)
```

```cpp
int getSum(int a, int b) {
    while (b != 0) {
        unsigned carry = (unsigned)(a & b) << 1;
        a = a ^ b; // add without carrying
        b = carry;
    }
    return a;
}
```

## Walk through an example

Take 5 + 3, which is 101 and 011.
1. Without carry: 110. Carry: 001 moved to the left = 010.
1. 110 and 010: without carry 100, carry 100.
1. 100 and 100: without carry 000, carry 1000.
1. 000 and 1000: without carry 1000, carry 0. The result is 1000 = 8.

## Why it works, and what it costs

After each round, the lowest place with a carry moves at least one place to the left. So after at most 32 rounds you are finished: O(1). Negative numbers work without special rules, because computers store them in the two's complement form.

## What stays true at every step

In each round, a + b stays the same: the XOR part plus the carries. The carries move at least one place to the left each time. After at most 32 rounds, none are left.

## Common mistakes

- In Python, numbers have no fixed length, so with negative numbers the loop never ends. You must cut the numbers to 32 bits with a mask and convert the result back.
- In C++, moving a negative number to the left can be a problem. Use an unsigned type for the carry.

## An input that breaks a tempting shortcut

a = -1, b = 1. In Python, numbers have no end on the left, so the carry moves on for ever. There you have to keep only the last 32 bits (`& 0xFFFFFFFF`) and translate the result back into a negative number. In JavaScript, this happens by itself.

## What the interviewer asks next

- **Why does it end?** The carry moves to the left in each round, and falls out after at most 32.
- **What is different in Python?** Numbers have no limit, so you must cut them to 32 bits.

## Remember this

XOR is adding without carrying, AND is the carry.

## Similar problems to practise

- [Add Binary](https://leetcode.com/problems/add-binary/) (easy). Column by column on text.
- [Add Two Numbers](/problems/add-two-numbers) (medium). Column by column on lists.
- [Divide Two Integers](https://leetcode.com/problems/divide-two-integers/) (medium). Build it from shifts.
- [Single Number](/problems/single-number) (easy). XOR again.
