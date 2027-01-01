## The problem

Return `true` if the number `x` reads the same from left to right and from right to left. A negative number never does, because of the minus. Do not turn it into a text.

## Examples

### Example 1

[[example 1]]

121 is the same backwards.

### Example 2

[[example 2]]

Backwards it is 121-.

## Limits

- -2³¹ ≤ x ≤ 2³¹ - 1

[[try-first]]

## Understand it first

`x % 10` is the last digit, and dividing by 10 removes it. So you can build the number backwards. You only need to do this for half of the digits.

## The limit that decides

32 bits: turning 2,147,483,647 around does not fit. Half of it does.

## Start simple: brute force

[[cost O(d) | O(d)]]

Turn it into a text and compare. It is right, but the task asks for a way without text.

```py
def isPalindrome(x):
    return str(x) == str(x)[::-1]
```

## The best way: the key idea

[[cost O(d) | O(1)]]

Move digits from the end of x to `half`. When `half` is not smaller than x any more, you have passed the middle. With an even number of digits both are equal. With an odd number, the middle digit is at the end of `half`, and you drop it.

## The solution, step by step

1. Negative, or ending with 0 but not 0: false.
1. While x > half: move one digit.
1. Compare x with `half`, and with `half` without its last digit.

## The full code

```js
function isPalindrome(x) {
  if (x < 0 || (x % 10 === 0 && x !== 0)) return false;
  let half = 0;
  while (x > half) {
    half = half * 10 + x % 10;
    x = Math.floor(x / 10);
  }
  return x === half || x === Math.floor(half / 10);
}
```

```py
def isPalindrome(x):
    if x < 0 or (x % 10 == 0 and x != 0):
        return False
    half = 0
    while x > half:
        x, digit = divmod(x, 10)
        half = half * 10 + digit
    return x == half or x == half // 10
```

```cpp
bool isPalindrome(int x) {
    if (x < 0 || (x % 10 == 0 && x != 0)) return false;
    int half = 0;
    while (x > half) {
        half = half * 10 + x % 10;
        x /= 10;
    }
    return x == half || x == half / 10;
}
```

## Walk through an example

1221: half 1, x 122. half 12, x 12. Equal: true.

## Why it works, and what it costs

Half of the digits: at most 5 steps.

## What stays true at every step

The digits of x followed by the digits of `half` backwards are the original number.

## Common mistakes

- Turning the whole number. It can overflow 32 bits.
- Forgetting 10: half is 0 and then 1, x is 0, and `half / 10` is 0. Equal, but wrong.

## An input that breaks a tempting shortcut

`x = 10`. Without the check for a 0 at the end you return true. The right answer is **false**.

## What the interviewer asks next

- **In another base?** Replace 10 by the base.
- **The next palindrome after x?** Mirror the front half. If the result is not larger, add 1 to the front half and mirror again.

## Remember this

% 10 takes a digit, / 10 removes it.

## Similar problems to practise

- [Reverse Integer](https://leetcode.com/problems/reverse-integer/) (medium). Turn all digits and watch for overflow.
- [Valid Palindrome](/problems/valid-palindrome) (easy). The same question for a text.
