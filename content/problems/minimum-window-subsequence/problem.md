## The problem

You are given two strings, `s1` and `s2`. Find the **shortest** part of `s1` without gaps, so that all letters of `s2` appear in it **in the same order**. Other letters may stand in between.

If there is no such part, return an empty string. If several are equally short, return the one that starts first.

## Examples

### Example 1

[[example 1]]

"bcde" contains b, d and e in this order. "bdde" does as well and is equally long, but it starts later. "deb" is shorter, but the order is wrong.

### Example 2

[[example 2]]

There is no u in s1, so the answer is an empty string.

## Limits

- 1 ≤ s1.length ≤ 2 · 10^4
- 1 ≤ s2.length ≤ 100
- s1 and s2 contain only lowercase letters

[[try-first]]

## Understand it first

Think of a playlist in which you want to hear three songs in a fixed order, with as little as possible in between. As soon as you have heard the third song, you know an **end**. But the start you happened to choose may be too early: perhaps the first song was played again shortly before the second one. So go back from the end, to find the latest start that still works.

## The limit that decides

s1 has up to 20,000 letters, but s2 only 100. n² would be 400 million steps. n · m is at most 2 million. So the work may grow with s2, but not with the square of s1.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Begin at every position and walk forward until all letters of s2 were found in order. For "aaaa...b" and "ab", every start walks to the end: O(n²).

```js
function minWindow(s1, s2) {
  let best = '';
  for (let start = 0; start < s1.length; start++) {
    let j = 0;
    for (let i = start; i < s1.length; i++) {
      if (s1[i] === s2[j]) j++;
      if (j === s2.length) {
        if (!best || i - start + 1 < best.length) best = s1.slice(start, i + 1);
        break;
      }
    }
  }
  return best;
}
```

```py
def minWindow(s1, s2):
    best = ""
    for start in range(len(s1)):
        j = 0
        for i in range(start, len(s1)):
            if s1[i] == s2[j]:
                j += 1
            if j == len(s2):
                if not best or i - start + 1 < len(best):
                    best = s1[start:i + 1]
                break
    return best
```

```cpp
string minWindow(string s1, string s2) {
    string best;
    for (int start = 0; start < (int)s1.size(); start++) {
        int j = 0;
        for (int i = start; i < (int)s1.size(); i++) {
            if (s1[i] == s2[j]) j++;
            if (j == (int)s2.size()) {
                if (best.empty() || i - start + 1 < (int)best.size()) best = s1.substr(start, i - start + 1);
                break;
            }
        }
    }
    return best;
}
```

## A better way

[[cost O(n·m) | O(m)]]

Go through s1 once. For each beginning of s2 (the first letter, the first two, and so on), remember the **latest** position at which a match of it can start. If the letter fits s2[j], then the start for j is the start for j - 1. When the last letter fits, you know the best window that ends here.

```js
function minWindow(s1, s2) {
  const m = s2.length;
  const start = Array(m).fill(-1); // start[j]: latest start that matches s2[0..j]
  let from = -1, size = Infinity;
  for (let i = 0; i < s1.length; i++) {
    for (let j = m - 1; j >= 0; j--) // from the back, so that one letter is used once
      if (s1[i] === s2[j]) start[j] = j ? start[j - 1] : i;
    if (s1[i] === s2[m - 1] && start[m - 1] >= 0 && i - start[m - 1] + 1 < size) {
      from = start[m - 1];
      size = i - from + 1;
    }
  }
  return from < 0 ? '' : s1.slice(from, from + size);
}
```

```py
def minWindow(s1, s2):
    m = len(s2)
    start = [-1] * m  # start[j]: latest start that matches s2[0..j]
    origin, size = -1, float("inf")
    for i, c in enumerate(s1):
        for j in range(m - 1, -1, -1):  # from the back, so that one letter is used once
            if c == s2[j]:
                start[j] = start[j - 1] if j else i
        if c == s2[-1] and start[-1] >= 0 and i - start[-1] + 1 < size:
            origin = start[-1]
            size = i - origin + 1
    return "" if origin < 0 else s1[origin:origin + size]
```

```cpp
string minWindow(string s1, string s2) {
    int m = s2.size(), from = -1, size = INT_MAX;
    vector<int> start(m, -1); // start[j]: latest start that matches s2[0..j]
    for (int i = 0; i < (int)s1.size(); i++) {
        for (int j = m - 1; j >= 0; j--) // from the back, so that one letter is used once
            if (s1[i] == s2[j]) start[j] = j ? start[j - 1] : i;
        if (s1[i] == s2[m - 1] && start[m - 1] >= 0 && i - start[m - 1] + 1 < size) {
            from = start[m - 1];
            size = i - from + 1;
        }
    }
    return from < 0 ? "" : s1.substr(from, size);
}
```

## The best way: the key idea

[[cost O(n·m) worst case | O(1)]]

Two walks. **Forward**: match the letters of s2 one after the other. The place of the last one is the earliest possible end. **Backward**: from this end, match s2 from its last letter to its first. This gives the **latest** start for this end, so the shortest window that ends here. Then continue directly after this start. Everything that begins earlier has been dealt with.

## The solution, step by step

1. Forward: move i and match s2 letter by letter. If s1 ends before s2 is complete, stop.
1. Remember the end.
1. Backward: move i to the left and match s2 from the last letter to the first.
1. Now i is the latest start. If the window is **shorter** than the best one, remember it. If it is equally long, keep the earlier one.
1. Set i to one position after this start, and begin again with the first letter of s2.

## The full code

```js
function minWindow(s1, s2) {
  let from = -1, size = Infinity, i = 0;
  while (i < s1.length) {
    let j = 0;
    while (i < s1.length) { // forward: find the first end
      if (s1[i] === s2[j]) j++;
      if (j === s2.length) break;
      i++;
    }
    if (j < s2.length) break; // no further match
    const end = i;
    for (j = s2.length - 1; j >= 0; i--) if (s1[i] === s2[j]) j--; // backward
    i++; // now the latest start for this end
    if (end - i + 1 < size) {
      from = i;
      size = end - i + 1;
    }
    i++; // the next match must start later
  }
  return from < 0 ? '' : s1.slice(from, from + size);
}
```

```py
def minWindow(s1, s2):
    origin, size, i = -1, float("inf"), 0
    while i < len(s1):
        j = 0
        while i < len(s1):  # forward: find the first end
            if s1[i] == s2[j]:
                j += 1
            if j == len(s2):
                break
            i += 1
        if j < len(s2):
            break  # no further match
        end = i
        j = len(s2) - 1
        while j >= 0:  # backward
            if s1[i] == s2[j]:
                j -= 1
            i -= 1
        i += 1  # now the latest start for this end
        if end - i + 1 < size:
            origin, size = i, end - i + 1
        i += 1  # the next match must start later
    return "" if origin < 0 else s1[origin:origin + size]
```

```cpp
string minWindow(string s1, string s2) {
    int n = s1.size(), m = s2.size(), from = -1, size = INT_MAX, i = 0;
    while (i < n) {
        int j = 0;
        while (i < n) { // forward: find the first end
            if (s1[i] == s2[j]) j++;
            if (j == m) break;
            i++;
        }
        if (j < m) break; // no further match
        int end = i;
        for (j = m - 1; j >= 0; i--) if (s1[i] == s2[j]) j--; // backward
        i++; // now the latest start for this end
        if (end - i + 1 < size) {
            from = i;
            size = end - i + 1;
        }
        i++; // the next match must start later
    }
    return from < 0 ? "" : s1.substr(from, size);
}
```

## Walk through an example

Take s1 = "abcdebdde" and s2 = "bde".
1. Forward: b at 1, d at 3, e at 4. The end is 4.
1. Backward from 4: e at 4, d at 3, b at 1. The window is 1 to 4, "bcde", with length 4.
1. Continue at 2. Forward: b at 5, d at 6, e at 8.
1. Backward from 8: e at 8, d at 7, b at 5. The window is 5 to 8, also length 4. Not shorter, so keep the first.
1. Continue at 6: no b any more. The answer is "bcde".

## Why it works, and what it costs

After each match, i goes back to the start and continues one position later. A letter can be read again by several matches, but only while s2 is being matched around it. The worst case is O(n · m), and usually it is much less. Only a few numbers are stored: O(1) memory.

## What stays true at every step

When a backward walk ends at the start a, no window that ends at or before the current end is shorter than the best one so far. Every window that begins at or before a has already been considered. That is why you may continue at a + 1 and not at the end + 1.

## Common mistakes

- Continuing after the **end** of a match. The next match may begin inside the current one.
- Forgetting to go back. You would then return a window with a start that is too early.
- Using ≤ when comparing lengths. The first of the shortest windows is asked for.

## An input that breaks a tempting shortcut

`s1 = "abcdebdde"`, `s2 = "bed"`. A window that only **counts** letters, as in Minimum Window Substring, is satisfied with "deb": b, d and e are all there. But the order is d, e, b. The right answer is "bcdebd", with b, then e, then d. A count knows how many letters there are. It does not know in which order they came.

## Compare it with its neighbours

[Minimum Window Substring](/problems/minimum-window-substring) ignores the order. So there a count is enough, and the left side can shrink step by step. Here removing one letter on the left can destroy the whole match, because another b does not automatically stand before the d. That is why the window is found again from its end. The table in "A better way" is a relative of [Longest Common Subsequence](/problems/longest-common-subsequence).

## What the interviewer asks next

- **Many questions on the same s1?** Prepare for each position and letter where it comes next. Then each start needs m jumps.
- **Why walk backwards after a hit?** It finds the latest possible start, and so the shortest window for this end.

## Remember this

Order matters: forward to find the end, backward to find the latest start.

## Similar problems to practise

- [Is Subsequence](https://leetcode.com/problems/is-subsequence/) (easy). Only the forward half: is it in there at all?
- [Minimum Window Substring](/problems/minimum-window-substring) (hard). The order of the letters does not matter.
- [Number of Matching Subsequences](https://leetcode.com/problems/number-of-matching-subsequences/) (medium). Many words are matched against one text.
- [Distinct Subsequences](https://leetcode.com/problems/distinct-subsequences/) (hard). Count all ways in place of the shortest one.
