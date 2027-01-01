## The problem

Return the longest part of `s` that appears at least twice. The two places may overlap. If several have this length, return any of them. If nothing repeats, return an empty text.

## Examples

### Example 1

[[example 1]]

`ana` appears at 1 and at 3. They overlap.

### Example 2

[[example 2]]

No letter appears twice.

## Limits

- 2 ≤ s.length ≤ 30,000
- The two places may overlap

[[try-first]]

## Understand it first

If a part of length 5 repeats, then a part of length 4 repeats, too: cut off its last letter. So the lengths answer yes, yes, yes, no, no. You can search the border.

## The limit that decides

30,000 letters: n² = 900 million is too slow with text comparison. You need about n log n.

## Start simple: brute force

[[cost O(n³) | O(n)]]

For each length, longest first, put all parts into a set. Cutting out and comparing long parts makes this O(n³).

```py
def longestDupSubstring(s):
    for size in range(len(s) - 1, 0, -1):
        seen = set()
        for i in range(len(s) - size + 1):
            part = s[i:i + size]
            if part in seen:
                return part
            seen.add(part)
    return ""
```

## The best way: the key idea

[[cost O(n log n) on average | O(n)]]

Binary search the length. To test a length, walk a window over the text and keep a **rolling hash**: a number that stands for its content and can be updated in one step. Equal numbers mean: probably equal. Compare the letters to be sure.

## The solution, step by step

1. The length is between 0 and n - 1.
1. Test the middle: does any hash appear twice?
1. Yes: try longer ones. No: try shorter ones.
1. Return the part that was found last.

## The full code

```js
function longestDupSubstring(s) {
  const M1 = 1000003, M2 = 998927; // two small remainders stay exact in JavaScript
  const find = size => {
    let a = 0, b = 0, p = 1, q = 1;
    const seen = new Map();
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i) - 96;
      a = (a * 31 + c) % M1;
      b = (b * 37 + c) % M2;
      if (i < size) { p = p * 31 % M1; q = q * 37 % M2; }
      else {
        const old = s.charCodeAt(i - size) - 96;
        a = (a + (M1 - old) * p) % M1;
        b = (b + (M2 - old) * q) % M2;
      }
      if (i < size - 1) continue;
      const key = a * M2 + b, start = i - size + 1;
      for (const at of seen.get(key) || [])
        if (s.startsWith(s.slice(at, at + size), start)) return at;
      if (seen.has(key)) seen.get(key).push(start);
      else seen.set(key, [start]);
    }
    return -1;
  };
  let low = 0, high = s.length - 1, best = 0;
  while (low < high) {
    const mid = (low + high + 1) >> 1, at = find(mid);
    if (at < 0) high = mid - 1;
    else { low = mid; best = at; }
  }
  return s.slice(best, best + low);
}
```

```py
def longestDupSubstring(s):
    mod = (1 << 61) - 1

    def find(size):
        power, value, seen = pow(31, size, mod), 0, set()
        for i, c in enumerate(s):
            value = (value * 31 + ord(c)) % mod
            if i >= size:
                value = (value - ord(s[i - size]) * power) % mod
            if i >= size - 1:
                if value in seen:
                    return i - size + 1
                seen.add(value)
        return -1

    low, high, best = 0, len(s) - 1, 0
    while low < high:
        mid = (low + high + 1) // 2
        at = find(mid)
        if at < 0:
            high = mid - 1
        else:
            low, best = mid, at
    return s[best:best + low]
```

```cpp
string longestDupSubstring(string s) {
    const unsigned long long MOD = (1ULL << 61) - 1;
    auto mul = [&](unsigned long long a, unsigned long long b) { return (unsigned long long)((__int128)a * b % MOD); };
    int n = s.size();
    auto find = [&](int size) {
        unsigned long long power = 1, value = 0;
        for (int i = 0; i < size; i++) power = mul(power, 31);
        unordered_set<unsigned long long> seen;
        for (int i = 0; i < n; i++) {
            value = (mul(value, 31) + s[i]) % MOD;
            if (i >= size) value = (value + MOD - mul(s[i - size], power)) % MOD;
            if (i >= size - 1 && !seen.insert(value).second) return i - size + 1;
        }
        return -1;
    };
    int low = 0, high = n - 1, best = 0;
    while (low < high) {
        int mid = (low + high + 1) / 2, at = find(mid);
        if (at < 0) high = mid - 1;
        else { low = mid; best = at; }
    }
    return s.substr(best, low);
}
```

## Walk through an example

Take `banana`.
1. Length 3: ban, ana, nan, ana. Yes.
1. Length 4: bana, anan, nana. No.
1. The answer is `ana`.

## Why it works, and what it costs

About log2(n) tests, each with n steps, if different parts rarely share a hash.

## What stays true at every step

A part with the length `low` repeats, and none longer than `high` does.

## Common mistakes

- A hash with a small range and no comparison. With 30,000 parts and a million values, collisions are certain.
- Numbers above 2⁵³ in JavaScript: the hash becomes wrong without any error.
- Forgetting that the places may overlap.

## An input that breaks a tempting shortcut

`"banana"`. If you only look for parts that do not overlap, you find `an` or `na`. The right answer is **ana**.

## What the interviewer asks next

- **Without any risk of a wrong hash?** A suffix array or suffix automaton gives the exact answer.
- **Where is rolling hash used?** In rsync and in backup programs, to find blocks that are already stored.

## Remember this

Longest that repeats: guess the length, compare by hash.

## Similar problems to practise

- [Longest Repeating Substring](https://leetcode.com/problems/longest-repeating-substring/) (medium). Short texts: dynamic programming is enough.
- [Repeated DNA Sequences](https://leetcode.com/problems/repeated-dna-sequences/) (medium). The length is fixed: 10.
- [Find the Index of the First Occurrence](/problems/find-the-index-of-the-first-occurrence-in-a-string) (easy). One pattern in one text.
