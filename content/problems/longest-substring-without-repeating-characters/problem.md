## The problem

You are given a string `s`. Find the longest substring in which no character appears more than once, and return its **length**.

A substring is a piece of the text without gaps. For example, in `pwwkew` the piece `wke` is a substring, but `pwke` is not, because letters were left out. Letters, digits, symbols and spaces all count as characters. For an empty string the answer is 0.

## Examples

### Example 1

[[example 1]]

`abc` has three different characters. Any longer piece repeats one of them.

### Example 2

[[example 2]]

Every character is b, so the longest piece without a repeat is a single b.

## Limits

- 0 ≤ s.length ≤ 50,000
- letters, digits, symbols and spaces

[[try-first]]

## Understand it first

Imagine a window that you slide over the text. As long as all characters inside are different, you can make it wider on the right. When a new character is already inside, the window is broken. To repair it, move the left side until the old copy is outside. You never have to start again from the beginning.

## The limit that decides

50,000 characters, so the window may never begin again from the start.

## Start simple: brute force

[[cost O(n³) | O(n)]]

Look at every piece of the text and check it for repeated characters. There are about n²/2 pieces, and each check reads up to n characters, so this is O(n³).

```js
function lengthOfLongestSubstring(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++)
    for (let j = i; j < s.length; j++) {
      const part = s.slice(i, j + 1);
      if (new Set(part).size === part.length) best = Math.max(best, part.length);
    }
  return best;
}
```

```py
def lengthOfLongestSubstring(s):
    best = 0
    for i in range(len(s)):
        for j in range(i, len(s)):
            part = s[i:j + 1]
            if len(set(part)) == len(part):
                best = max(best, len(part))
    return best
```

```cpp
int lengthOfLongestSubstring(string s) {
    int best = 0;
    for (int i = 0; i < s.size(); i++)
        for (int j = i; j < s.size(); j++) {
            set<char> letters(s.begin() + i, s.begin() + j + 1);
            if (letters.size() == j - i + 1) best = max(best, j - i + 1);
        }
    return best;
}
```

## A better way

[[cost O(n²) | O(n)]]

From each starting position, extend to the right until a character repeats, using a set to detect it. This is O(n²). It is wasteful, because when you move the start by one, you read almost the same characters again.

```js
function lengthOfLongestSubstring(s) {
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    const seen = new Set();
    for (let j = i; j < s.length && !seen.has(s[j]); j++) seen.add(s[j]);
    best = Math.max(best, seen.size);
  }
  return best;
}
```

```py
def lengthOfLongestSubstring(s):
    best = 0
    for i in range(len(s)):
        seen = set()
        for ch in s[i:]:
            if ch in seen:
                break
            seen.add(ch)
        best = max(best, len(seen))
    return best
```

```cpp
int lengthOfLongestSubstring(string s) {
    int best = 0;
    for (int i = 0; i < s.size(); i++) {
        unordered_set<char> seen;
        for (int j = i; j < s.size() && !seen.count(s[j]); j++) seen.insert(s[j]);
        best = max(best, (int)seen.size());
    }
    return best;
}
```

## The best way: the key idea

[[cost O(n) | O(k)]]

Use a **sliding window** and remember for each character the index where you last saw it. When the new character was last seen inside the window, move the left border directly to the place just after that old copy. One jump, no slow shrinking. After each step the window has no repeats, so compare its length with the best.

## The solution, step by step

1. Create a map `last` from character to its latest index. Set left = 0 and best = 0.
1. For each index right: if the character is in the map, set left to the larger of left and last index + 1.
1. Store the current index for this character.
1. The window length is right - left + 1. Update best.

## The full code

```js
function lengthOfLongestSubstring(s) {
  const last = new Map(); // character -> last index
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    if (last.has(s[right])) left = Math.max(left, last.get(s[right]) + 1);
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

```py
def lengthOfLongestSubstring(s):
    last = {}  # character -> last index
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last:
            left = max(left, last[ch] + 1)
        last[ch] = right
        best = max(best, right - left + 1)
    return best
```

```cpp
int lengthOfLongestSubstring(string s) {
    vector<int> last(256, -1); // character -> last index
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        left = max(left, last[(unsigned char)s[right]] + 1);
        last[(unsigned char)s[right]] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
```

## Walk through an example

Take `"abba"`.
1. a at 0: window `a`, length 1.
1. b at 1: window `ab`, length 2, best = 2.
1. b at 2: last seen at 1, so left = 2. Window `b`, length 1.
1. a at 3: last seen at 0, so left would become 1. But left is already 2, and it must never go back. The larger one is 2. Window `ba`, length 2.
1. The answer is 2.

## Why it works, and what it costs

The right side visits each character once, and each visit takes a constant number of steps: O(n) time. The map holds at most one entry for each different character: O(k) memory for an alphabet of k characters.

## What stays true at every step

The window from the left edge to the current place never contains a letter twice. The left edge only moves to the **right**. So the window is the longest valid one that ends here.

## Common mistakes

- Setting left to last index + 1 without taking the larger value. The example `abba` shows why: the window would grow backwards and include two b's.
- Returning the substring when the question asks only for its length.

## An input that breaks a tempting shortcut

`s = "abba"`. At the last a, its old place is 0, so left of the window that has already moved to 2. If you jump back to 1, the window is "bba", and you get 3. The right answer is **2**. Take the maximum of the old edge and the new one.

## What the interviewer asks next

- **At most k different characters?** Count them in a map and shrink while there are more than k.
- **Return the text itself?** Remember the start of the best window.

## Remember this

Grow the window to the right, and when it breaks, move the left side just enough to repair it.

## Similar problems to practise

- [Longest Substring with At Most K Distinct Characters](https://leetcode.com/problems/longest-substring-with-at-most-k-distinct-characters/) (medium). The rule becomes "map size is at most k".
- [Longest Repeating Character Replacement](/problems/longest-repeating-character-replacement) (medium). The rule becomes "replacements needed is at most k".
- [Fruit Into Baskets](https://leetcode.com/problems/fruit-into-baskets/) (medium). At most 2 distinct values in disguise.
- [Maximum Erasure Value](https://leetcode.com/problems/maximum-erasure-value/) (medium). Track the window sum as well as its rule.
- [Max Consecutive Ones III](https://leetcode.com/problems/max-consecutive-ones-iii/) (medium). At most k zeroes inside the window.
