## The problem

You are given a string `s` of lowercase letters. Cut it into **as many parts as possible**, so that each letter appears in **at most one part**. If you join the parts in their order, you must get `s` again.

Return a list with the length of each part.

## Examples

### Example 1

[[example 1]]

The parts are "ababcbaca", "defegde" and "hijhklij". No letter appears in two of them.

### Example 2

[[example 2]]

The letter e appears at the beginning and near the end, and c is the last letter as well as the second. So nothing can be cut.

## Limits

- 1 ≤ s.length ≤ 500
- lowercase letters

[[try-first]]

## Understand it first

When a part contains the letter a, it must contain **all** a's in the string. So the part has to go at least to the last a. But on the way there you meet other letters, for example a b, and their last places may be even further back. So the end can move while you walk. When you finally arrive at the end, and nothing has moved it further, you can cut.

## The limit that decides

Only small letters, so 26 last positions.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each possible cut, check whether a letter appears on both sides: O(n) cuts with O(n) work each, O(n²).

```js
function partitionLabels(s) {
  const out = [];
  let start = 0;
  for (let i = 0; i < s.length; i++) {
    const later = s.slice(i + 1);
    if (![...s.slice(start, i + 1)].some(ch => later.includes(ch))) {
      out.push(i - start + 1);
      start = i + 1;
    }
  }
  return out;
}
```

## A better way

[[cost O(n log n) | O(1)]]

Turn each letter into an interval from its first to its last place. Sort the intervals and merge those that overlap, as in "Merge Intervals". Each merged interval is one part. This is correct, but sorting is not necessary.

```js
function partitionLabels(s) {
  const spans = [...new Set(s)].map(ch => [s.indexOf(ch), s.lastIndexOf(ch)]);
  spans.sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const [start, end] of spans) {
    const last = merged[merged.length - 1];
    if (last && start < last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged.map(([start, end]) => end - start + 1);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

First store the last place of each letter. Then walk through the string and keep `end`, the farthest last place of all letters in the current part. When your index is equal to `end`, all letters of this part are finished. Cut here.

## The solution, step by step

1. First pass: for each letter, store the index of its last appearance.
1. Set start = 0 and end = 0.
1. Second pass: end = the larger of end and the last place of the letter.
1. If i equals end, save end - start + 1, and set start = i + 1.

## The full code

```js
function partitionLabels(s) {
  const last = new Map();
  for (let i = 0; i < s.length; i++) last.set(s[i], i);
  const out = [];
  let start = 0, end = 0;
  for (let i = 0; i < s.length; i++) {
    end = Math.max(end, last.get(s[i]));
    if (i === end) {
      out.push(end - start + 1);
      start = i + 1;
    }
  }
  return out;
}
```

```py
def partitionLabels(s):
    last = {ch: i for i, ch in enumerate(s)}
    out = []
    start = end = 0
    for i, ch in enumerate(s):
        end = max(end, last[ch])
        if i == end:
            out.append(end - start + 1)
            start = i + 1
    return out
```

```cpp
vector<int> partitionLabels(string s) {
    int last[128] = {}, start = 0, end = 0;
    for (int i = 0; i < (int)s.size(); i++) last[(int)s[i]] = i;
    vector<int> out;
    for (int i = 0; i < (int)s.size(); i++) {
        end = max(end, last[(int)s[i]]);
        if (i == end) {
            out.push_back(end - start + 1);
            start = i + 1;
        }
    }
    return out;
}
```

## Walk through an example

Take s = "abac".
1. Last places: a at 2, b at 1, c at 3.
1. i = 0 (a): end = 2. i = 1 (b): end stays 2. i = 2 (a): i equals end, so cut. The length is 3.
1. i = 3 (c): end = 3, so cut. The length is 1. The result is [3, 1].

## Why it works, and what it costs

Two passes: O(n) time. The table has at most 26 entries: O(1) memory. Cutting at the first possible place is the best choice, because a longer part can never create more parts.

## What stays true at every step

The end of the current part is the last place of any letter seen in it. When you arrive there, no letter of this part appears later. An earlier cut would divide a letter, so the parts are as small as possible.

## Common mistakes

- Trying it in only one pass. You cannot know the last place before you have seen the whole string.
- Forgetting the + 1 in the length.

## An input that breaks a tempting shortcut

`s = "abab"`. If you cut at the last place of the **first** letter, after "aba", the b appears on both sides. The right answer is **[4]**. The end has to be moved for each letter.

## What the interviewer asks next

- **At most k different letters in each part?** That is another problem. Use a window.
- **As a stream?** No. You must know the last position of each letter first.

## Remember this

Know the last place of everything, and close a part when you arrive at the farthest one.

## Similar problems to practise

- [Merge Intervals](/problems/merge-intervals) (medium). The general version of this idea.
- [Optimal Partition of String](https://leetcode.com/problems/optimal-partition-of-string/) (medium). Each part must have distinct letters.
- [Max Chunks To Make Sorted](https://leetcode.com/problems/max-chunks-to-make-sorted/) (medium). Cut when the running max equals the index.
- [Split a String in Balanced Strings](https://leetcode.com/problems/split-a-string-in-balanced-strings/) (easy). Cut when a counter returns to zero.
- [Merge Triplets to Form Target Triplet](https://leetcode.com/problems/merge-triplets-to-form-target-triplet/) (medium). Skip what would overshoot, check what is left.
