## The problem

You are given two strings, `s` and `p`, with lowercase letters only. Find every position in `s` at which an **anagram** of `p` begins. An anagram uses exactly the same letters, each one the same number of times, in any order.

Return the start positions. Their order does not matter.

## Examples

### Example 1

[[example 1]]

"cba" begins at 0 and "bac" begins at 6. Both use a, b and c exactly once.

### Example 2

[[example 2]]

"ab", "ba" and "ab" begin at 0, 1 and 2. The places may overlap.

## Limits

- 1 ≤ s.length, p.length ≤ 3 · 10^4
- s and p contain only lowercase letters

[[try-first]]

## Understand it first

Every anagram of p has the **same length** as p. So you never have to ask how long the window should be. It always has the length k = p.length, and it moves one step at a time. This makes the problem a good bridge between counting letters and windows that grow and shrink.

## The limit that decides

Both strings can have 30,000 letters. If p has 15,000, there are about 15,000 windows of 15,000 letters. Looking at each window again would be 225 million steps, before any sorting. When the window moves, only **two** letters change. So the work for each step should not depend on k.

## Start simple: brute force

[[cost O(n·k log k) | O(k)]]

Take each part of length k, sort its letters and compare it with the sorted p. It is correct and easy to explain. But neighbouring windows share k - 1 letters, and you sort them all again.

```js
function findAnagrams(s, p) {
  const want = [...p].sort().join('');
  const out = [];
  for (let i = 0; i + p.length <= s.length; i++)
    if ([...s.slice(i, i + p.length)].sort().join('') === want) out.push(i);
  return out;
}
```

```py
def findAnagrams(s, p):
    want = sorted(p)
    k = len(p)
    return [i for i in range(len(s) - k + 1) if sorted(s[i:i + k]) == want]
```

```cpp
vector<int> findAnagrams(string s, string p) {
    sort(p.begin(), p.end());
    int k = p.size();
    vector<int> out;
    for (int i = 0; i + k <= (int)s.size(); i++) {
        string part = s.substr(i, k);
        sort(part.begin(), part.end());
        if (part == p) out.push_back(i);
    }
    return out;
}
```

## A better way

[[cost O(26·n) | O(26)]]

Count the letters of p once: 26 numbers. Keep a second list of 26 numbers for the window. If the window moves, add one letter and remove one. Then compare the two lists. This takes 26 steps for each position, however long p is.

```js
function findAnagrams(s, p) {
  const at = c => c.charCodeAt(0) - 97;
  const want = Array(26).fill(0), have = Array(26).fill(0), out = [];
  for (const c of p) want[at(c)]++;
  for (let i = 0; i < s.length; i++) {
    have[at(s[i])]++;
    if (i >= p.length) have[at(s[i - p.length])]--;
    if (have.every((x, j) => x === want[j])) out.push(i - p.length + 1);
  }
  return out;
}
```

```py
def findAnagrams(s, p):
    at = lambda c: ord(c) - 97
    want, have, out = [0] * 26, [0] * 26, []
    for c in p:
        want[at(c)] += 1
    for i, c in enumerate(s):
        have[at(c)] += 1
        if i >= len(p):
            have[at(s[i - len(p)])] -= 1
        if have == want:
            out.append(i - len(p) + 1)
    return out
```

```cpp
vector<int> findAnagrams(string s, string p) {
    vector<int> want(26), have(26), out;
    int k = p.size();
    for (char c : p) want[c - 'a']++;
    for (int i = 0; i < (int)s.size(); i++) {
        have[s[i] - 'a']++;
        if (i >= k) have[s[i - k] - 'a']--;
        if (have == want) out.push_back(i - k + 1);
    }
    return out;
}
```

## The best way: the key idea

[[cost O(n) | O(26)]]

You do not have to compare 26 numbers if you know how many letters are still **missing**. `need[c]` says how many more c the window could use. It may be negative: then the window has too many. A letter that comes in reduces `missing` only if it was needed. A letter that goes out increases `missing` only if it is needed again afterwards. If nothing is missing in a window of exactly k letters, there is also nothing too much in it.

## The solution, step by step

1. Count the letters of p in `need`, and set missing = k.
1. For each position right, take the letter in: if need was above 0, reduce missing. Then reduce need.
1. If the window is now longer than k, take the letter at right - k out: increase need. If it is now above 0, increase missing.
1. If missing is 0, the window is an anagram: write down its start, right - k + 1.

## The full code

```js
function findAnagrams(s, p) {
  const need = {}; // how many of each letter the window still needs
  for (const c of p) need[c] = (need[c] || 0) + 1;
  let missing = p.length;
  const out = [];
  for (let right = 0; right < s.length; right++) {
    const c = s[right];
    if (need[c] > 0) missing--; // this letter was really needed
    need[c] = (need[c] || 0) - 1;
    const left = right - p.length; // the letter that now falls out
    if (left >= 0) {
      need[s[left]]++;
      if (need[s[left]] > 0) missing++; // now it is missing again
    }
    if (missing === 0) out.push(left + 1);
  }
  return out;
}
```

```py
from collections import Counter

def findAnagrams(s, p):
    need = Counter(p)  # how many of each letter the window still needs
    missing = len(p)
    out = []
    for right, c in enumerate(s):
        if need[c] > 0:  # this letter was really needed
            missing -= 1
        need[c] -= 1
        left = right - len(p)  # the letter that now falls out
        if left >= 0:
            need[s[left]] += 1
            if need[s[left]] > 0:  # now it is missing again
                missing += 1
        if missing == 0:
            out.append(left + 1)
    return out
```

```cpp
vector<int> findAnagrams(string s, string p) {
    vector<int> need(26), out; // how many of each letter the window still needs
    for (char c : p) need[c - 'a']++;
    int k = p.size(), missing = k;
    for (int right = 0; right < (int)s.size(); right++) {
        if (need[s[right] - 'a']-- > 0) missing--; // this letter was really needed
        int left = right - k; // the letter that now falls out
        if (left >= 0 && ++need[s[left] - 'a'] > 0) missing++; // now it is missing again
        if (missing == 0) out.push_back(left + 1);
    }
    return out;
}
```

## Walk through an example

Take s = "baa" and p = "aa", so k = 2, need a = 2, missing = 2.
1. b comes in: need b was 0, so missing stays 2. need b = -1.
1. a comes in: it was needed, missing = 1. The window is "ba".
1. a comes in: missing = 0. b goes out: need b goes from -1 to 0. That is not above 0, so missing stays 0.
1. The window "aa" fits. Its start is 1.

## Why it works, and what it costs

Each letter comes in once and goes out at most once, and both cost O(1): O(n) time. The counts need 26 places.

## What stays true at every step

After each step, `need[c]` is the count of c in p **minus** the count of c in the window, and `missing` is the sum of all positive values in need. Because the window has exactly k letters, all values add up to 0. So if no value is positive, none can be negative either, and the counts are equal.

## Common mistakes

- Increasing missing for **every** letter that goes out. A letter that was too much does not leave a gap.
- Checking need after it was changed when a letter comes in. Check first, then reduce.
- Reporting right and not right - k + 1.

## An input that breaks a tempting shortcut

`s = "baa"`, `p = "aa"`. If you write "a letter goes out, so missing goes up", the b that nobody needed increases missing from 0 to 1. You then return nothing, although "aa" begins at 1. A letter that goes out changes whether the window fits **only** if its need is above 0 afterwards.

## Compare it with its neighbours

[Valid Anagram](/problems/valid-anagram) compares two fixed words with the same counts. Here one of the words slides. In [Minimum Window Substring](/problems/minimum-window-substring) the counter `missing` is the same, but extra letters are allowed. So there the window has no fixed size, and an inner loop shrinks it.

## What the interviewer asks next

- **Compare without looking at 26 counters each time?** Keep the number of letters that already fit, and update it with each step.
- **Only tell whether one exists?** Stop at the first hit. This is the problem “Permutation in String”.

## Remember this

Same length, so a fixed window. One letter in, one out, and count only what is missing.

## Similar problems to practise

- [Permutation in String](https://leetcode.com/problems/permutation-in-string/) (medium). Only say whether one such place exists.
- [Minimum Window Substring](/problems/minimum-window-substring) (hard). The size of the window is no longer fixed.
- [Maximum Number of Vowels in a Substring of Given Length](https://leetcode.com/problems/maximum-number-of-vowels-in-a-substring-of-given-length/) (medium). A fixed window with a single counter.
- [Substring with Concatenation of All Words](https://leetcode.com/problems/substring-with-concatenation-of-all-words/) (hard). The same idea with words in place of letters.
