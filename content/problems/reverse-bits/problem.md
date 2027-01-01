## The problem

You are given a 32-bit integer `n` without a sign. **Reverse the order of its 32 bits** and return the result as a number without a sign.

The first bit becomes the last, the second becomes the second to last, and so on. All 32 bits count, also the zeros at the beginning.

## Examples

### Example 1

[[example 1]]

43261596 is 00000010100101000001111010011100. In reverse this is 00111001011110000010100101000000, which is 964176192.

### Example 2

[[example 2]]

2147483644 is 01111111111111111111111111111100. In reverse this is 00111111111111111111111111111110, which is 1073741822.

## Limits

- n is a 32-bit unsigned integer

[[try-first]]

## Understand it first

Imagine a pile of 32 cards with 0 or 1 on them. Take the top card and put it on a new pile, again and again. At the end, the new pile has the reversed order. Here you take the bits from the right end of n, and push them into the result from the right.

## The limit that decides

Exactly 32 bits, with zeros in front.

## Start simple: brute force

[[cost O(32) | O(32)]]

Turn the number into a text with 32 characters, reverse the text, and turn it back into a number. It works, but it creates several texts.

```js
function reverseBits(n) {
  const text = n.toString(2).padStart(32, '0');
  return parseInt([...text].reverse().join(''), 2);
}
```

## The best way: the key idea

[[cost O(32) | O(1)]]

Repeat 32 times: move the result one place to the left to make room, add the last bit of n, and move n one place to the right. The bit you take first is moved to the left most often, so it ends up at the front.

## The solution, step by step

1. Set result = 0.
1. Repeat 32 times: result = (result << 1) | (n & 1), then move n one place to the right.
1. Return result as a number without a sign.

## The full code

```js
function reverseBits(n) {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);
    n >>>= 1;
  }
  return result >>> 0; // >>> 0 keeps it positive
}
```

```py
def reverseBits(n):
    result = 0
    for _ in range(32):
        result = result << 1 | n & 1
        n >>= 1
    return result
```

```cpp
int reverseBits(int n) {
    unsigned bits = n, result = 0;
    for (int i = 0; i < 32; i++) {
        result = result << 1 | (bits & 1);
        bits >>= 1;
    }
    return result;
}
```

## Walk through an example

As an example with only 4 bits, take 0010.
1. Last bit 0: result 0. n = 001.
1. Last bit 1: result 01. n = 00.
1. Last bit 0: result 010. Last bit 0: result 0100.
1. 0010 has become 0100.

## Why it works, and what it costs

Always 32 steps: O(1) time and memory. If the function is called very often, you can store the reversed form of all 256 bytes in a table and put four of them together.

## What stays true at every step

After i steps, the result holds the last i bits of n in reverse order. Exactly 32 steps are needed, also if n has become 0 earlier, because the zeros in front move to the end.

## Common mistakes

- Stopping when n is 0. The remaining zeros must be moved in as well.
- In JavaScript, the result can become negative, because the highest bit counts as the sign. `>>> 0` makes it positive.

## An input that breaks a tempting shortcut

n = 1. Whoever stops as soon as n is 0 returns 1. The right answer is 2147483648: the 1 has to move through **all** 32 places. In JavaScript, `>>> 0` at the end makes the negative number positive again.

## What the interviewer asks next

- **Called very often?** Turn each byte with a table of 256 entries.
- **With masks?** Swap halves, then quarters, and so on: five steps.

## Remember this

Take bits from the right, push them in from the right, 32 times.

## Similar problems to practise

- [Reverse Integer](https://leetcode.com/problems/reverse-integer/) (medium). The same with decimal digits.
- [Number of 1 Bits](/problems/number-of-1-bits) (easy). Read the bits, do not move them.
- [Number Complement](https://leetcode.com/problems/number-complement/) (easy). Flip instead of reverse.
- [Binary Gap](https://leetcode.com/problems/binary-gap/) (easy). Distances between 1s.
