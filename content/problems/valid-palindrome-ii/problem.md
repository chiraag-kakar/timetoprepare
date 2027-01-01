## The problem

Return `true` if the text `s` is a palindrome, or becomes one when you remove **one** letter.

## Examples

### Example 1

[[example 1]]

Remove c: `aba`.

### Example 2

[[example 2]]

After one removal two different letters are left.

## Limits

- 1 ≤ s.length ≤ 100,000
- Only small letters

[[try-first]]

## Understand it first

Walk from both ends to the middle. As long as the letters are equal, no removal is needed there. At the first difference, one of these two letters must go. There is no other choice.

## The limit that decides

“At most one” makes two tests enough. With k removals there would be 2ᵏ.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Remove each letter once and test the rest. With 100,000 letters this is 10 billion steps.

```py
def validPalindrome(s):
    return s == s[::-1] or any(t == t[::-1] for t in (s[:i] + s[i + 1:] for i in range(len(s))))
```

## The best way: the key idea

[[cost O(n) | O(1)]]

At the first difference try both repairs: skip the left letter or skip the right letter. The rest must then be a palindrome without another mistake.

## The solution, step by step

1. Compare from both ends.
1. All pairs are equal: true.
1. At the first difference, test the part without the left letter and the part without the right letter.
1. Return true if one of them is a palindrome.

## The full code

```js
function validPalindrome(s) {
  const good = (a, b) => {
    while (a < b) if (s[a++] !== s[b--]) return false;
    return true;
  };
  for (let a = 0, b = s.length - 1; a < b; a++, b--)
    if (s[a] !== s[b]) return good(a + 1, b) || good(a, b - 1);
  return true;
}
```

```py
def validPalindrome(s):
    a, b = 0, len(s) - 1
    while a < b:
        if s[a] != s[b]:
            left, right = s[a + 1:b + 1], s[a:b]
            return left == left[::-1] or right == right[::-1]
        a, b = a + 1, b - 1
    return True
```

```cpp
bool validPalindrome(string s) {
    auto good = [&](int a, int b) {
        while (a < b) if (s[a++] != s[b--]) return false;
        return true;
    };
    for (int a = 0, b = (int)s.size() - 1; a < b; a++, b--)
        if (s[a] != s[b]) return good(a + 1, b) || good(a, b - 1);
    return true;
}
```

## Walk through an example

Take `abca`.
1. a and a are equal.
1. b and c differ. Without b: `c`. That is a palindrome: true.

## Why it works, and what it costs

One walk, and at most two more over the middle part: O(n).

## What stays true at every step

Everything outside of `a` and `b` is already equal in pairs.

## Common mistakes

- Trying only one side.
- Starting again from the outside after a repair.
- Allowing a second repair.

## An input that breaks a tempting shortcut

`s = "deeee"`. If you always remove the right letter at a difference, `deee` is left and you return false. The right answer is **true**: remove the d.

## What the interviewer asks next

- **Up to k removals?** Length minus the longest palindromic subsequence must be at most k.
- **Which letter was it?** Return the position at which you skipped.

## Remember this

At the first difference you have exactly two choices.

## Similar problems to practise

- [Valid Palindrome](/problems/valid-palindrome) (easy). Without a repair.
- [Valid Palindrome III](https://leetcode.com/problems/valid-palindrome-iii/) (hard). Remove up to k letters: dynamic programming.
