## The problem

You are given two strings, `haystack` and `needle`. Search for `needle` in `haystack` and return the **index** at which it appears for the first time. If it does not appear, return `-1`. Both strings consist of lowercase letters.

## Examples

### Example 1

[[example 1]]

"sad" appears at index 0 and at index 6. The first one counts.

### Example 2

[[example 2]]

"leeto" does not appear in "leetcode".

## Limits

- 1 ≤ haystack.length, needle.length ≤ 10,000
- lowercase letters

[[try-first]]

## Understand it first

This is the search function that you use every day with Ctrl + F. The simple way: put the pattern on the text, compare the letters, and move it one place to the right if it does not fit. The disadvantage: after a mismatch you throw away what you already know, although you have just read these letters.

## The limit that decides

10,000 letters each: 100 million comparisons at worst. KMP needs 20,000.

## Start simple: brute force

[[cost O(n·m) | O(1)]]

Compare the pattern at each position. In bad cases, such as "aaaaaaab" in a long row of a's, this takes O(n · m). For normal texts it is fast, and in an interview it is a good start.

```js
function strStr(haystack, needle) {
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    let j = 0;
    while (j < needle.length && haystack[i + j] === needle[j]) j++;
    if (j === needle.length) return i;
  }
  return -1;
}
```

## A better way

[[cost O(n + m) average | O(1)]]

**Rabin-Karp**: calculate a number, a hash, for the pattern and for each window of the text. When the window moves on, you can update the hash in one step. Only if the hashes are equal, compare the letters. On average O(n + m).

```js
function strStr(haystack, needle) {
  const m = needle.length, MOD = 1000003, BASE = 257;
  if (m > haystack.length) return -1;
  let want = 0, have = 0, top = 1; // top = BASE^(m-1)
  for (let i = 0; i < m; i++) {
    want = (want * BASE + needle.charCodeAt(i)) % MOD;
    have = (have * BASE + haystack.charCodeAt(i)) % MOD;
    if (i) top = (top * BASE) % MOD;
  }
  for (let i = 0; ; i++) {
    if (want === have && haystack.startsWith(needle, i)) return i;
    if (i + m >= haystack.length) return -1;
    const without = (have - ((haystack.charCodeAt(i) * top) % MOD) + MOD) % MOD;
    have = (without * BASE + haystack.charCodeAt(i + m)) % MOD;
  }
}
```

## The best way: the key idea

[[cost O(n + m) | O(m)]]

**KMP** never goes back in the text. Suppose you have matched "abab" and the next letter does not fit. The end of "abab" is "ab", and the pattern also **begins** with "ab". So you can move the pattern so that its beginning lies on this end, and continue. How far this is for each length is stored in a table: `table[i]` is the length of the longest beginning of the pattern that is also the end of the pattern up to i.

## The solution, step by step

1. Build the table by comparing the pattern with itself. table[0] = 0.
1. Walk through the text with k, the number of letters matched so far.
1. While k > 0 and the next letter does not fit, set k = table[k - 1].
1. If the letter fits, raise k.
1. If k equals the length of the pattern, return i - k + 1.
1. If the text ends, return -1.

## The full code

```js
function strStr(haystack, needle) {
  const table = [0]; // table[i]: longest start of needle that also ends at i
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k > 0 && needle[i] !== needle[k]) k = table[k - 1];
    if (needle[i] === needle[k]) k++;
    table[i] = k;
  }
  for (let i = 0, k = 0; i < haystack.length; i++) {
    while (k > 0 && haystack[i] !== needle[k]) k = table[k - 1];
    if (haystack[i] === needle[k]) k++;
    if (k === needle.length) return i - k + 1;
  }
  return -1;
}
```

```py
def strStr(haystack, needle):
    table = [0] * len(needle)  # longest start of needle that also ends at i
    k = 0
    for i in range(1, len(needle)):
        while k and needle[i] != needle[k]:
            k = table[k - 1]
        if needle[i] == needle[k]:
            k += 1
        table[i] = k
    k = 0
    for i, ch in enumerate(haystack):
        while k and ch != needle[k]:
            k = table[k - 1]
        if ch == needle[k]:
            k += 1
        if k == len(needle):
            return i - k + 1
    return -1
```

```cpp
int strStr(string haystack, string needle) {
    int n = haystack.size(), m = needle.size();
    vector<int> table(m, 0); // longest start of needle that also ends at i
    for (int i = 1, k = 0; i < m; i++) {
        while (k > 0 && needle[i] != needle[k]) k = table[k - 1];
        if (needle[i] == needle[k]) k++;
        table[i] = k;
    }
    for (int i = 0, k = 0; i < n; i++) {
        while (k > 0 && haystack[i] != needle[k]) k = table[k - 1];
        if (haystack[i] == needle[k]) k++;
        if (k == m) return i - k + 1;
    }
    return -1;
}
```

## Walk through an example

Search for "aab" in "aaab". The table is [0, 1, 0].
1. i = 0: a fits, k = 1. i = 1: a fits, k = 2.
1. i = 2: a does not fit b. k = table[1] = 1. Now a fits, k = 2.
1. i = 3: b fits, k = 3. Found at the index 3 - 3 + 1 = 1.

## Why it works, and what it costs

The position in the text only moves forward. k can fall only as often as it has risen before. So the time is O(n + m), and the table needs O(m) memory.

## What stays true at every step

After each letter, `k` is the length of the longest beginning of the pattern that ends exactly here. On a mismatch, only shorter beginnings that also end here come into question. The table knows them. The text never goes backwards.

## Common mistakes

- Using table[k] in place of table[k - 1] after a mismatch.
- Setting k to 0 after each mismatch. You would then miss matches, as in the walk-through.

## An input that breaks a tempting shortcut

`haystack = "aaab"`, `needle = "aab"`. If you start again from 0 on a mismatch **without** going back in the text, you miss the place. The right answer is **1**.

## What the interviewer asks next

- **All places?** Continue with the border after each hit.
- **Thousands of words?** A trie with links: Aho-Corasick.

## Remember this

After a mismatch, do not start again. Ask the table how much of your match is still useful.

## Similar problems to practise

- [Repeated Substring Pattern](/problems/repeated-substring-pattern) (easy). The KMP table answers it directly.
- [Shortest Palindrome](https://leetcode.com/problems/shortest-palindrome/) (hard). KMP on s + "#" + reversed s.
- [Longest Happy Prefix](https://leetcode.com/problems/longest-happy-prefix/) (hard). The last table value.
- [Rotate String](/problems/rotate-string) (easy). Search inside s + s.
- [Longest Duplicate Substring](/problems/longest-duplicate-substring) (hard). Binary search on length plus rolling hash.
- [Repeated String Match](https://leetcode.com/problems/repeated-string-match/) (medium). Repeat the text, then search.
