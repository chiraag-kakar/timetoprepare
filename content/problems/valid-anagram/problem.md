## The problem

You are given two strings, `s` and `t`.

Return `true` if `t` is an anagram of `s`, and `false` if it is not.

An anagram is made by rearranging the letters of a word. It must use exactly the same letters, and each letter must appear exactly as many times as in the original. No letter may be added and none may be left out.

## Examples

### Example 1

[[example 1]]

Both words contain a three times and n, g, r and m once each. Only the order is different, so the answer is true.

### Example 2

[[example 2]]

`rat` contains a t, and `car` does not. The letters are different, so the answer is false.

## Limits

- 1 ≤ s.length, t.length ≤ 50,000
- both contain only lowercase English letters

[[try-first]]

## Understand it first

Order does not matter here. Only two things matter: which letters are used, and how often. So picture each word as a small bag of letter tiles. The two words are anagrams exactly when the two bags hold the same tiles.

## The limit that decides

Only 26 letters, so 26 counters are enough, however long the texts are.

## Start simple: brute force

[[cost O(n²) | O(n)]]

For each letter of `s`, look for the same letter in `t` and cross it out, so it cannot be used twice. If a letter cannot be found, return false. If nothing is left over at the end, return true. Every search reads through `t`, so two words of length n need about n² steps.

```js
function isAnagram(s, t) {
  const left = [...t];
  for (const ch of s) {
    const at = left.indexOf(ch);
    if (at < 0) return false;
    left.splice(at, 1);
  }
  return left.length === 0;
}
```

## A better way

[[cost O(n log n) | O(n)]]

Sort the letters of both words. Two anagrams become the same string, because sorting removes the only difference between them, the order. `rat` and `tar` both become `art`. Then compare the two sorted strings. This is short and clear, and it costs O(n log n) because of the sorting.

```js
function isAnagram(s, t) {
  return [...s].sort().join('') === [...t].sort().join('');
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

You never needed the order, so sorting does more work than necessary. **Count the letters** instead. Go through `s` and add one for each letter. Then go through `t` and take one away for each letter. If the words are anagrams, every letter you want to take away is still available.

## The solution, step by step

1. If the lengths differ, return false. Words of different length cannot be anagrams.
1. Go through `s` and count each letter in a map from letter to count.
1. Go through `t`. If the count of the current letter is 0 or missing, return false, because `t` needs a letter that `s` does not have any more.
1. Otherwise lower the count by one.
1. If you reach the end, return true.

## The full code

```js
function isAnagram(s, t) {
  if (s.length !== t.length) return false;
  const count = new Map();
  for (const ch of s) count.set(ch, (count.get(ch) || 0) + 1);
  for (const ch of t) {
    if (!count.get(ch)) return false;
    count.set(ch, count.get(ch) - 1);
  }
  return true;
}
```

```py
from collections import Counter

def isAnagram(s, t):
    return Counter(s) == Counter(t)
```

```cpp
bool isAnagram(string s, string t) {
    if (s.size() != t.size()) return false;
    int count[26] = {};
    for (char ch : s) count[ch - 'a']++;
    for (char ch : t) if (--count[ch - 'a'] < 0) return false;
    return true;
}
```

## Walk through an example

Take `s = "rat"` and `t = "car"`.
1. The lengths are both 3, so continue.
1. Count `s`: r 1, a 1, t 1.
1. Read c from `t`. Its count is missing, so `s` has no c. Return false.
1. With `t = "tar"` instead, you would lower t, a and r to 0 and reach the end: true.

## Why it works, and what it costs

You read each word once, so the time is O(n). The map holds at most 26 letters however long the words are, so the extra memory is O(1), a constant amount. Why is it enough to check that no count goes below zero? Because the lengths are equal. If `t` had too few of one letter, it would need too many of another, and that one would fail the check.

## What stays true at every step

After both words, each count is the number of this letter in s minus the number in t. If the lengths are equal, all counts add up to 0. So a count above 0 always comes together with one below 0, and it is enough to look for one of them.

## Common mistakes

- Forgetting the length check. Then `s = "aab"` and `t = "ab"` would pass, although one a is left over.
- Comparing only which letters appear and not how often. `aab` and `abb` use the same letters but are not anagrams.

## An input that breaks a tempting shortcut

`s = "aab"`, `t = "abb"`. Both have the same length and the same **set** of letters, so a comparison of two sets says yes. The right answer is **false**.

## What the interviewer asks next

- **All of Unicode?** Use a hash map, and decide first whether é written in two ways counts as equal.
- **Many pairs against the same word?** Keep its counts and compare each new word with them.

## Remember this

If order does not matter, compare counts and not the words themselves.

## Similar problems to practise

- [Group Anagrams](/problems/group-anagrams) (medium). Counts become a key for grouping.
- [Find All Anagrams in a String](/problems/find-all-anagrams-in-a-string) (medium). Counts inside a sliding window.
- [Ransom Note](https://leetcode.com/problems/ransom-note/) (easy). One side may have letters left over.
- [Minimum Number of Steps to Make Two Strings Anagram](https://leetcode.com/problems/minimum-number-of-steps-to-make-two-strings-anagram/) (medium). Add up the differences in counts.
