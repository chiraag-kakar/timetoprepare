## The problem

You are given two strings, `s` and `t`. Find the **shortest** substring of `s` that contains all the characters of `t`, and return it.

If a character appears more than once in `t`, the substring must contain it at least that many times. The characters may stand in any order, and other characters may stand between them. If no such substring exists, return the empty string `""`. If there is an answer, the shortest one is unique in the tests.

Uppercase and lowercase letters are different characters. Follow-up: can you solve it in O(m + n) time, for the lengths of the two strings?

## Examples

### Example 1

[[example 1]]

`BANC` contains A, B and C. No shorter piece contains all three.

### Example 2

[[example 2]]

The entire string is the answer.

## Limits

- 1 ≤ s.length, t.length ≤ 100,000
- upper- and lowercase English letters. Follow-up: O(m + n) time

[[try-first]]

## Understand it first

Imagine shopping with a list. You walk along a street (the string s) and collect things. Once you have everything on your list, you ask: "Did I have to start so early?" Then you drop things from the beginning of your walk as long as the list stays complete. That is a window which first grows and then shrinks.

## The limit that decides

100,000 letters in both texts: O(m + n) is asked for.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Check every substring of `s`: does it contain all characters of `t`? Keep the shortest one that does. This is O(n³) with a simple check.

```js
function minWindow(s, t) {
  const covers = part => {
    const letters = [...part];
    for (const ch of t) {
      const at = letters.indexOf(ch);
      if (at < 0) return false;
      letters.splice(at, 1);
    }
    return true;
  };
  for (let len = t.length; len <= s.length; len++)
    for (let i = 0; i + len <= s.length; i++)
      if (covers(s.slice(i, i + len))) return s.slice(i, i + len);
  return '';
}
```

```py
def minWindow(s, t):
    best = ""
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            part = s[i:j]
            if all(part.count(ch) >= t.count(ch) for ch in set(t)):
                if not best or len(part) < len(best):
                    best = part
    return best
```

```cpp
string minWindow(string s, string t) {
    string best;
    auto covers = [&](const string& part) {
        for (char ch : t)
            if (count(part.begin(), part.end(), ch) < count(t.begin(), t.end(), ch)) return false;
        return true;
    };
    for (int i = 0; i < s.size(); i++)
        for (int size = 1; i + size <= s.size(); size++) {
            string part = s.substr(i, size);
            if (covers(part) && (best.empty() || part.size() < best.size())) best = part;
        }
    return best;
}
```

## A better way

[[cost O(n²) | O(1)]]

From each start, extend to the right until all characters are covered, and stop there, because going further only makes the piece longer. Each start needs up to n steps: O(n²).

```js
function minWindow(s, t) {
  let best = '';
  for (let i = 0; i < s.length; i++) {
    const need = {};
    for (const ch of t) need[ch] = (need[ch] || 0) + 1;
    let missing = t.length;
    for (let j = i; j < s.length; j++) {
      if (need[s[j]]-- > 0) missing--;
      if (missing === 0) {
        if (!best || j - i + 1 < best.length) best = s.slice(i, j + 1);
        break;
      }
    }
  }
  return best;
}
```

```py
def minWindow(s, t):
    best = ""
    for i in range(len(s)):
        need = {}
        for ch in t:
            need[ch] = need.get(ch, 0) + 1
        missing = len(t)
        for j in range(i, len(s)):
            if need.get(s[j], 0) > 0:
                missing -= 1
            if s[j] in need:
                need[s[j]] -= 1
            if missing == 0:
                if not best or j - i + 1 < len(best):
                    best = s[i:j + 1]
                break
    return best
```

```cpp
string minWindow(string s, string t) {
    string best;
    for (int i = 0; i < s.size(); i++) {
        unordered_map<char, int> need;
        for (char ch : t) need[ch]++;
        int missing = t.size();
        for (int j = i; j < s.size(); j++) {
            if (need[s[j]]-- > 0) missing--;
            if (missing == 0) {
                if (best.empty() || j - i + 1 < best.size()) best = s.substr(i, j - i + 1);
                break;
            }
        }
    }
    return best;
}
```

## The best way: the key idea

[[cost O(n + m) | O(1)]]

Use one sliding window with a counter called `missing`: how many characters of the list still have to be found. Move the right side until missing is 0. Now the window is valid. Then move the left side as long as the window **stays** valid, and save the shortest version. When you drop a character that was needed, the window becomes invalid, and the right side has to move again.

## The solution, step by step

1. In a map `need`, count how often each character of t is required. Set missing to the length of t.
1. For each index right: if the need for this character is above 0, lower missing by one. In every case lower its need by one. A negative need means there are spare copies.
1. While missing is 0: if this window is the shortest so far, save its start and size.
1. Then give back the character at left: raise its need by one. If its need is now above 0, it was essential, so raise missing. Move left one step.
1. At the end, return the saved piece, or the empty string.

## The full code

```js
function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) || 0) + 1);
  let missing = t.length, left = 0, start = 0, size = Infinity;
  for (let right = 0; right < s.length; right++) {
    const n = need.get(s[right]) || 0;
    if (n > 0) missing--;
    need.set(s[right], n - 1);
    while (missing === 0) {
      if (right - left + 1 < size) {
        size = right - left + 1;
        start = left;
      }
      const back = need.get(s[left]) + 1;
      need.set(s[left], back);
      if (back > 0) missing++;
      left++;
    }
  }
  return size === Infinity ? '' : s.slice(start, start + size);
}
```

```py
from collections import Counter

def minWindow(s, t):
    need = Counter(t)
    missing = len(t)
    left = start = 0
    size = float('inf')
    for right, ch in enumerate(s):
        if need[ch] > 0:
            missing -= 1
        need[ch] -= 1
        while missing == 0:
            if right - left + 1 < size:
                size = right - left + 1
                start = left
            need[s[left]] += 1
            if need[s[left]] > 0:
                missing += 1
            left += 1
    return '' if size == float('inf') else s[start:start + size]
```

```cpp
string minWindow(string s, string t) {
    int need[128] = {}, missing = t.size(), left = 0, start = 0, size = INT_MAX;
    for (char ch : t) need[(int)ch]++;
    for (int right = 0; right < (int)s.size(); right++) {
        if (need[(int)s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < size) {
                size = right - left + 1;
                start = left;
            }
            if (++need[(int)s[left++]] > 0) missing++;
        }
    }
    return size == INT_MAX ? "" : s.substr(start, size);
}
```

## Walk through an example

Take `s = "ADOBEC"` followed by `"ODEBANC"`, and `t = "ABC"`.
1. Grow until C at index 5: the window `ADOBEC` contains A, B and C. Save it with length 6.
1. Drop the A at the left. A is missing now, so grow again.
1. At the next A (index 10) the window is complete again. Drop spare letters from the left until the window is `CODEBA`, length 6. It is not shorter. Dropping the C makes C missing.
1. At the last C (index 12) the window is complete. Drop O, D and E. The window `BANC` has length 4. Save it.
1. Dropping the B breaks it, and the text ends. The answer is `BANC`.

## Why it works, and what it costs

Each border moves to the right at most n times, so the time is O(n + m). The map holds at most one entry per letter: O(1) for a fixed alphabet. With the counter `missing` you never have to compare two whole maps.

## What stays true at every step

`missing` counts how many letters are still needed, **including repeated ones**. While it is 0, the window is valid, and the left edge may move. The left edge never has to go back: if a start was already too late for an earlier right edge, it was measured there.

## Common mistakes

- Ignoring repeated letters. For t = `AA`, one A is not enough.
- Saving the window after shrinking it too far. For "shortest" questions save **while** you shrink. For "longest" questions save after the window is valid again.
- Building the substring each time you find a shorter one. Save the start and size, and cut once at the end.

## An input that breaks a tempting shortcut

`s = "aab"`, `t = "aab"`. If you compare only **which** letters occur, the window `ab` counts as valid with length 2. The right answer is **"aab"**, because two a are needed. Always test with a t in which a letter appears twice.

## What the interviewer asks next

- **The letters must appear in order?** Then it is the problem “Minimum Window Subsequence”, and a window alone is not enough.
- **t is short and s is huge?** First keep only the letters of s that appear in t, with their positions.

## Remember this

Grow until it is valid, then shrink while it stays valid, and save the best on the way.

## Similar problems to practise

- [Minimum Size Subarray Sum](/problems/minimum-size-subarray-sum) (medium). The simplest shortest-window question: sum at least target.
- [Permutation in String](https://leetcode.com/problems/permutation-in-string/) (medium). A window that is valid only at exactly t's length.
- [Smallest Range Covering Elements from K Lists](https://leetcode.com/problems/smallest-range-covering-elements-from-k-lists/) (hard). Merge the lists, then run this over which list each value came from.
- [Replace the Substring for Balanced String](https://leetcode.com/problems/replace-the-substring-for-balanced-string/) (medium). Shrink the window while everything outside it is fine.
- [Minimum Window Subsequence](/problems/minimum-window-subsequence) (hard). Order matters now, so scan back after each match.
