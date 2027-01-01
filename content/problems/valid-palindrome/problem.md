## The problem

A palindrome reads the same forwards and backwards. Here a whole phrase counts as a palindrome if it reads the same in both directions **after** two changes: all uppercase letters become lowercase, and every character that is not a letter or a digit is removed (spaces, commas, colons and so on).

You are given a string `s`. Return `true` if it is a palindrome in this sense, and `false` if it is not. If nothing is left after the cleaning, the empty text counts as a palindrome.

## Examples

### Example 1

[[example 1]]

After cleaning, the text is `amanaplanacanalpanama`, which is the same in both directions.

### Example 2

[[example 2]]

After cleaning, the text is `raceacar`. Backwards it is `racaecar`, which is different.

## Limits

- 1 ≤ s.length ≤ 200,000
- printable ASCII characters

[[try-first]]

## Understand it first

In a palindrome, the first character equals the last, the second equals the second-last, and so on until you meet in the middle. So you never need the reversed text. You only need to compare characters in pairs, from the outside inwards.

## The limit that decides

200,000 characters: one walk, and no need for a cleaned copy.

## Start simple: brute force

[[cost O(n) | O(n)]]

Build a clean copy of the text with only lowercase letters and digits. Reverse it and compare the two. This is easy to read and already takes O(n) time. Its weakness is memory: it creates two more strings as long as the input.

```js
function isPalindrome(s) {
  const clean = s.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean === [...clean].reverse().join('');
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Use **two pointers**. `lo` starts at the first character and `hi` at the last. If one of them stands on a character that does not count, move it one step inward. If both stand on characters that count, compare them in lowercase. If they differ, the answer is no. If they match, move both inward.

## The solution, step by step

1. Set lo to the first index and hi to the last.
1. While lo is smaller than hi: if the character at lo is not a letter or digit, move lo right.
1. Otherwise, if the character at hi is not a letter or digit, move hi left.
1. Otherwise compare them in lowercase. If they are different, return false. If equal, move both.
1. If the pointers meet, every pair matched, so return true.

## The full code

```js
function isPalindrome(s) {
  const ok = ch => /[a-z0-9]/i.test(ch);
  let lo = 0, hi = s.length - 1;
  while (lo < hi) {
    if (!ok(s[lo])) lo++;
    else if (!ok(s[hi])) hi--;
    else if (s[lo++].toLowerCase() !== s[hi--].toLowerCase()) return false;
  }
  return true;
}
```

```py
def isPalindrome(s):
    lo, hi = 0, len(s) - 1
    while lo < hi:
        if not s[lo].isalnum():
            lo += 1
        elif not s[hi].isalnum():
            hi -= 1
        elif s[lo].lower() != s[hi].lower():
            return False
        else:
            lo += 1
            hi -= 1
    return True
```

```cpp
bool isPalindrome(string s) {
    int lo = 0, hi = (int)s.size() - 1;
    while (lo < hi) {
        if (!isalnum(s[lo])) lo++;
        else if (!isalnum(s[hi])) hi--;
        else if (tolower(s[lo++]) != tolower(s[hi--])) return false;
    }
    return true;
}
```

## Walk through an example

Take `"No, on"`.
1. lo at N, hi at n: in lowercase both are n. Move both.
1. lo at o, hi at o: equal. Move both.
1. lo at the comma: skip it. Now lo and hi meet at the space, and the loop ends.
1. Return true, because the cleaned text `noon` is a palindrome.

## Why it works, and what it costs

Each step moves at least one pointer, and together they can make at most n steps. So the time is O(n). Nothing is copied, so the extra memory is O(1).

## What stays true at every step

Everything outside the two pointers has been compared in pairs and was equal. If they meet, all pairs are checked. Skipped characters are never compared.

## Common mistakes

- Skipping characters in an inner loop without checking lo < hi. For a text like `".,"` the pointer would run past the end.
- Forgetting that digits count too. `"0P"` is not a palindrome.

## An input that breaks a tempting shortcut

`s = "0P"`. A check that only allows letters throws away the 0 and says yes. The right answer is **false**. Digits count too. Also test a text that consists only of commas.

## What the interviewer asks next

- **Remove at most one letter?** At the first difference, try skipping left and skipping right.
- **Other alphabets?** Ask what counts as a letter, and use the Unicode rules of your language.

## Remember this

To check a mirror, put one finger on each end and walk inwards.

## Similar problems to practise

- [Valid Palindrome II](/problems/valid-palindrome-ii) (easy). On the first mismatch, try skipping either side once.
- [Palindrome Linked List](/problems/palindrome-linked-list) (easy). Cannot walk backwards, so reverse the second half.
- [Longest Palindromic Substring](/problems/longest-palindromic-substring) (medium). Turn it around: expand outward from each centre.
- [Reverse Vowels of a String](https://leetcode.com/problems/reverse-vowels-of-a-string/) (easy). Same two ends, swap instead of compare.
