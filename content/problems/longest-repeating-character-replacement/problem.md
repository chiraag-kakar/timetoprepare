## The problem

You are given a string `s` made of uppercase English letters, and an integer `k`.

You may choose up to `k` positions in the string and change the letter there to any other uppercase letter. After these changes, look for the longest substring (a piece without gaps) in which **all letters are the same**. Return the greatest length you can reach.

## Examples

### Example 1

[[example 1]]

Change both A's to B, or both B's to A. All 4 letters are then equal.

### Example 2

[[example 2]]

Take the piece AABA at the beginning and change its B to an A. This gives AAAA with length 4. Every piece of length 5 would need at least two changes.

## Limits

- 1 ≤ s.length ≤ 100,000
- 0 ≤ k ≤ s.length

[[try-first]]

## Understand it first

Do not think about which letters to change. Take any piece of the text and ask what it would cost to make all its letters equal. The cheapest way is to keep the letter that appears most often and change all the others. So the cost is **length minus the count of the most common letter**. You are looking for the longest piece that costs at most k.

## The limit that decides

Only capital letters, so finding the most frequent one would cost 26 steps at most.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each start, extend the piece letter by letter, update the letter counts, and calculate the cost. Keep the longest piece with a cost of at most k. This is O(n²).

```js
function characterReplacement(s, k) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const count = {};
    let top = 0;
    for (let j = i; j < s.length; j++) {
      count[s[j]] = (count[s[j]] || 0) + 1;
      top = Math.max(top, count[s[j]]);
      if (j - i + 1 - top <= k) best = Math.max(best, j - i + 1);
    }
  }
  return best;
}
```

```py
def characterReplacement(s, k):
    best = 0
    for i in range(len(s)):
        count, most = {}, 0
        for j in range(i, len(s)):
            count[s[j]] = count.get(s[j], 0) + 1
            most = max(most, count[s[j]])
            if j - i + 1 - most <= k:
                best = max(best, j - i + 1)
    return best
```

```cpp
int characterReplacement(string s, int k) {
    int best = 0;
    for (int i = 0; i < s.size(); i++) {
        unordered_map<char, int> count;
        int most = 0;
        for (int j = i; j < s.size(); j++) {
            most = max(most, ++count[s[j]]);
            if (j - i + 1 - most <= k) best = max(best, j - i + 1);
        }
    }
    return best;
}
```

## A better way

[[cost O(26·n) | O(1)]]

Choose one target letter, for example A. Find the longest window that has at most k letters different from A, with a sliding window. Do this for each of the 26 letters and take the best. It is O(26 · n) and very easy to explain.

```js
function characterReplacement(s, k) {
  let best = 0;
  for (const target of new Set(s)) {
    let left = 0, others = 0;
    for (let right = 0; right < s.length; right++) {
      if (s[right] !== target) others++;
      while (others > k) if (s[left++] !== target) others--;
      best = Math.max(best, right - left + 1);
    }
  }
  return best;
}
```

```py
def characterReplacement(s, k):
    best = 0
    for letter in set(s):
        left = others = 0
        for right, ch in enumerate(s):
            others += ch != letter
            while others > k:
                others -= s[left] != letter
                left += 1
            best = max(best, right - left + 1)
    return best
```

```cpp
int characterReplacement(string s, int k) {
    int best = 0;
    for (char letter : set<char>(s.begin(), s.end())) {
        int left = 0, others = 0;
        for (int right = 0; right < s.size(); right++) {
            others += s[right] != letter;
            while (others > k) others -= s[left++] != letter;
            best = max(best, right - left + 1);
        }
    }
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

One window is enough for all letters together. Keep the count of each letter inside the window, and `top`, the highest count seen so far. When a new letter makes the cost `length - top` larger than k, the window is too expensive, so move the left border one step. The window length is then compared with the best.

## The solution, step by step

1. Set left = 0, top = 0, best = 0, and all counts to 0.
1. For each index right: raise the count of the new letter, and update top if this count is higher.
1. While (window length - top) is larger than k, lower the count of the letter at left and move left one step.
1. Compare the window length with best.

## The full code

```js
function characterReplacement(s, k) {
  const count = new Map();
  let left = 0, top = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    count.set(s[right], (count.get(s[right]) || 0) + 1);
    top = Math.max(top, count.get(s[right]));
    while (right - left + 1 - top > k) {
      count.set(s[left], count.get(s[left]) - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

```py
from collections import defaultdict

def characterReplacement(s, k):
    count = defaultdict(int)
    left = top = best = 0
    for right, ch in enumerate(s):
        count[ch] += 1
        top = max(top, count[ch])
        while right - left + 1 - top > k:
            count[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best
```

```cpp
int characterReplacement(string s, int k) {
    vector<int> count(26, 0);
    int left = 0, top = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        top = max(top, ++count[s[right] - 'A']);
        while (right - left + 1 - top > k) count[s[left++] - 'A']--;
        best = max(best, right - left + 1);
    }
    return best;
}
```

## Walk through an example

Take `"AABAB"` and k = 1.
1. After A, A: length 2, top 2, cost 0. best = 2.
1. Add B: length 3, top 2, cost 1, allowed. best = 3.
1. Add A: length 4, top 3, cost 1, allowed. best = 4.
1. Add B: length 5, top 3, cost 2, too much. Move left: the window is ABAB with length 4.
1. The answer is 4: AABA becomes AAAA.

## Why it works, and what it costs

Both borders only move to the right, so there are at most 2n steps: O(n) time. There are 26 counts, a constant: O(1) memory. You may notice that `top` is not lowered when the window shrinks, so it can be out of date. This does no harm. A longer best window is only possible if some letter reaches a **higher** count than ever before, and at that moment `top` is correct again.

## What stays true at every step

The best window never gets shorter: it grows if it is valid and otherwise moves by one. The highest count may be out of date when moving. This does not matter, because only a **higher** one than ever before could give a longer answer.

## Common mistakes

- Trying to decide which letter to change while walking. Only the count matters.
- Recalculating the top count from all 26 letters at every step. It is not wrong, just unnecessary.

## An input that breaks a tempting shortcut

`s = "AABABBA"`, `k = 1`. If you only change letters into the **first** letter of the window, you miss windows whose most frequent letter comes later. The right answer is **4**. Always calculate with the most frequent letter in the window.

## What the interviewer asks next

- **Why may the highest count be out of date?** A smaller count can never give a better result. So the window only grows when it really matters.
- **Also return which letters to change?** In the best window, all that are not the most frequent one.

## Remember this

A window is affordable if its length minus its most common letter is at most k.

## Similar problems to practise

- [Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/) (medium). Two symbols only, so the cost is just the number of zeroes.
- [Maximize the Confusion of an Exam](https://leetcode.com/problems/maximize-the-confusion-of-an-exam/) (medium). Run the zero-cost version for each letter.
- [Get Equal Substrings Within Budget](https://leetcode.com/problems/get-equal-substrings-within-budget/) (medium). The cost is a sum of differences.
- [Minimum Operations to Reduce X to Zero](https://leetcode.com/problems/minimum-operations-to-reduce-x-to-zero/) (medium). Flip it: find the longest middle part with a fixed sum.
- [Longest Subarray of 1's After Deleting One Element](https://leetcode.com/problems/longest-subarray-of-1s-after-deleting-one-element/) (medium). A budget of exactly one zero.
