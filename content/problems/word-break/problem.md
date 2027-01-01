## The problem

You are given a string `s` and a list of words `wordDict`. Return `true` if you can cut `s` into one or more pieces so that **each piece is a word of the list**. You may use the same word as often as you like, and you do not have to use all the words.

## Examples

### Example 1

[[example 1]]

"leet" + "code".

### Example 2

[[example 2]]

You can begin with "cats" or "cat", but in both cases you are left with "og" at the end, which is not a word.

## Limits

- 1 ≤ s.length ≤ 300
- 1 ≤ wordDict.length ≤ 1000
- 1 ≤ wordDict[i].length ≤ 20

[[try-first]]

## Understand it first

Suppose you know that the first 4 letters can be cut into words. If the letters 5 to 8 also form a word, then the first 8 letters can be cut too. So you can answer the question for longer and longer beginnings of the text, and each answer uses earlier ones.

## The limit that decides

Words have at most 20 letters, so look back at most 20 places.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Try each word that fits at the beginning, and continue with the rest. The same rest is tested many times. For "aaaa…b" with the words "a", "aa", "aaa" this is exponential.

```js
function wordBreak(s, wordDict) {
  if (!s) return true;
  const go = rest => !rest || wordDict.some(w => rest.startsWith(w) && go(rest.slice(w.length)));
  return go(s);
}
```

## A better way

[[cost O(n³) | O(n)]]

`ok[i]` says whether the first i letters can be cut. ok[i] is true if there is a place j before it with ok[j] true and the piece from j to i in the list. For each i you try all j: O(n²) pairs, and cutting out a piece costs up to n steps.

```js
function wordBreak(s, wordDict) {
  const words = new Set(wordDict), ok = [true];
  for (let i = 1; i <= s.length; i++) {
    ok[i] = false;
    for (let j = 0; j < i && !ok[i]; j++) ok[i] = ok[j] && words.has(s.slice(j, i));
  }
  return ok[s.length];
}
```

## The best way: the key idea

[[cost O(n·L²) | O(n)]]

Words are short, at most 20 letters here. A piece that is longer than the longest word can never be in the list. So for each i you only need to try the last L places, where L is the length of the longest word.

## The solution, step by step

1. Put the words into a set, and find the length L of the longest one.
1. Set ok[0] = true: nothing can always be cut.
1. For i from 1 to the length of s: try j from max(0, i - L) to i - 1.
1. If ok[j] is true and the piece s[j..i) is in the set, set ok[i] = true and stop the inner loop.
1. Return ok[length].

## The full code

```js
function wordBreak(s, wordDict) {
  const words = new Set(wordDict);
  const longest = Math.max(...wordDict.map(w => w.length));
  const ok = new Array(s.length + 1).fill(false); // ok[i]: first i letters work
  ok[0] = true;
  for (let i = 1; i <= s.length; i++)
    for (let j = Math.max(0, i - longest); j < i; j++)
      if (ok[j] && words.has(s.slice(j, i))) {
        ok[i] = true;
        break;
      }
  return ok[s.length];
}
```

```py
def wordBreak(s, wordDict):
    words = set(wordDict)
    longest = max(map(len, words))
    ok = [True] + [False] * len(s)  # ok[i]: first i letters work
    for i in range(1, len(s) + 1):
        for j in range(max(0, i - longest), i):
            if ok[j] and s[j:i] in words:
                ok[i] = True
                break
    return ok[-1]
```

```cpp
bool wordBreak(string s, vector<string>& wordDict) {
    unordered_set<string> words(wordDict.begin(), wordDict.end());
    int longest = 0, n = s.size();
    for (auto& w : wordDict) longest = max(longest, (int)w.size());
    vector<bool> ok(n + 1, false); // ok[i]: first i letters work
    ok[0] = true;
    for (int i = 1; i <= n; i++)
        for (int j = max(0, i - longest); j < i; j++)
            if (ok[j] && words.count(s.substr(j, i - j))) {
                ok[i] = true;
                break;
            }
    return ok[n];
}
```

## Walk through an example

Take s = "leetcode" with "leet" and "code".
1. i = 1, 2, 3: "l", "le", "lee" are not words. All false.
1. i = 4: j = 0 is ok, and "leet" is a word. ok[4] = true.
1. i = 8: j = 4 is ok, and "code" is a word. ok[8] = true. Return true.

## Why it works, and what it costs

For each of the n positions you try at most L pieces, and creating a piece costs up to L steps: with n for the length of the text this is O(n · L²). ok needs O(n) memory.

## What stays true at every step

`ok[i]` says whether the first i letters can be divided. If they can, there is a last word, and what stands before it can also be divided. All shorter beginnings are already known.

## Common mistakes

- Always taking the longest word that fits. "aaaaaaa" with "aaaa" and "aaa" works only as 4 + 3, and with other numbers the longest word leads into a dead end.
- Searching in the list and not in a set, which is slow.

## An input that breaks a tempting shortcut

`s = "aaab"`, `wordDict = ["a","aa","aab"]`. Whoever always takes the **longest** fitting word takes aa and is stuck at "ab" after it. The right answer is **true**: a + aab.

## What the interviewer asks next

- **All sentences?** Backtracking with a memory for the ends that cannot work.
- **A huge dictionary?** A trie, and stop when no word begins like this.

## Remember this

ok[i]: is there an earlier good place from which one single word leads to here?

## Similar problems to practise

- [Word Break II](https://leetcode.com/problems/word-break-ii/) (hard). Return all sentences: DFS with a memo.
- [Concatenated Words](https://leetcode.com/problems/concatenated-words/) (hard). Run this for each word, using the others.
- [Extra Characters in a String](https://leetcode.com/problems/extra-characters-in-a-string/) (medium). Allow leftovers and count the fewest.
- [Palindrome Partitioning II](https://leetcode.com/problems/palindrome-partitioning-ii/) (hard). Pieces must be palindromes; use the fewest cuts.
- [Coin Change](/problems/coin-change) (medium). Pieces are coins instead of words.
