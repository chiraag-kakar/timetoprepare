## The problem

A palindrome reads the same from both sides, like `aba`. Cut the text `s` into pieces so that every piece is a palindrome. Return all ways to do this.

## Examples

### Example 1

[[example 1]]

`a | a | b` and `aa | b`. The piece `ab` is not a palindrome.

### Example 2

[[example 2]]

One letter is always a palindrome.

## Limits

- 1 ≤ s.length ≤ 12
- Only small letters

[[try-first]]

## Understand it first

Think only about the **first** piece. It can be one letter, two letters, and so on, but it must be a palindrome. Once it is cut off, the rest is the same problem with a shorter text.

## The limit that decides

At most 12 letters here (16 in the original): 2¹¹ = 2,048 ways to cut. “Return all ways” and a tiny n mean backtracking.

## Start simple: brute force

[[cost O(2ⁿ · n) | O(n)]]

Between n letters there are n - 1 places to cut or not to cut. Try all of them and check every piece at the end. Most of them already fail at the first piece.

```js
function partition(s) {
  const good = t => t === [...t].reverse().join(''), out = [];
  for (let cuts = 0; cuts < 1 << (s.length - 1); cuts++) {
    const parts = [''];
    for (let i = 0; i < s.length; i++) {
      parts[parts.length - 1] += s[i];
      if (i < s.length - 1 && cuts >> i & 1) parts.push('');
    }
    if (parts.every(good)) out.push(parts);
  }
  return out;
}
```

```py
def partition(s):
    if not s:
        return [[]]
    return [[s[:i]] + rest for i in range(1, len(s) + 1) if s[:i] == s[:i][::-1] for rest in partition(s[i:])]
```

## The best way: the key idea

[[cost O(2ⁿ · n) | O(n)]]

Choose the first piece, but go on only if it is a palindrome. Then do the same with the rest. When nothing is left, all pieces are good.

## The solution, step by step

1. `go(start)`: if `start` is the end of the text, store the pieces.
1. For each `end` from `start` on, check whether this piece is a palindrome.
1. If yes: add it, call `go(end + 1)`, and remove it.

## The full code

```js
function partition(s) {
  const out = [], parts = [];
  const good = (a, b) => {
    while (a < b) if (s[a++] !== s[b--]) return false;
    return true;
  };
  const go = start => {
    if (start === s.length) { out.push([...parts]); return; }
    for (let end = start; end < s.length; end++) {
      if (!good(start, end)) continue;
      parts.push(s.slice(start, end + 1));
      go(end + 1);
      parts.pop();
    }
  };
  go(0);
  return out;
}
```

```py
def partition(s):
    out, parts = [], []

    def go(start):
        if start == len(s):
            out.append(parts[:])
            return
        for end in range(start + 1, len(s) + 1):
            piece = s[start:end]
            if piece == piece[::-1]:
                parts.append(piece)
                go(end)
                parts.pop()

    go(0)
    return out
```

```cpp
vector<vector<string>> partition(string s) {
    vector<vector<string>> out;
    vector<string> parts;
    auto good = [&](int a, int b) {
        while (a < b) if (s[a++] != s[b--]) return false;
        return true;
    };
    function<void(int)> go = [&](int start) {
        if (start == (int)s.size()) { out.push_back(parts); return; }
        for (int end = start; end < (int)s.size(); end++) {
            if (!good(start, end)) continue;
            parts.push_back(s.substr(start, end - start + 1));
            go(end + 1);
            parts.pop_back();
        }
    };
    go(0);
    return out;
}
```

## Walk through an example

Take `aab`.
1. Piece `a`. Rest `ab`: piece `a`, rest `b`: piece `b`. Done: a, a, b.
1. Rest `ab` with piece `ab`: not a palindrome.
1. Piece `aa`. Rest `b`: piece `b`. Done: aa, b.
1. Piece `aab`: not a palindrome.

## Why it works, and what it costs

In the worst case (`aaaa…`) every cut works, and there are 2ⁿ⁻¹ answers. The work is at most n for each. The early check helps for all other texts.

## What stays true at every step

At each call, the pieces cover exactly the letters before `start`, and all of them are palindromes.

## Common mistakes

- Checking the pieces only at the end.
- Going on with `start + 1` in place of `end + 1`.
- Storing `parts` itself, not a copy.

## An input that breaks a tempting shortcut

`s = "aba"`. If you always take only the longest first piece, you get just `aba`. The right answer also has **a | b | a**.

## What the interviewer asks next

- **The check is repeated. Can you save it?** Prepare a table that says for each pair (a, b) whether it is a palindrome: O(n²).
- **Only the number of ways?** Then do not build them. Count with dynamic programming from the back.

## Remember this

Cut the first piece, trust the function with the rest.

## Similar problems to practise

- [Palindrome Partitioning II](https://leetcode.com/problems/palindrome-partitioning-ii/) (hard). Only the smallest number of cuts: dynamic programming.
- [Word Break](/problems/word-break) (medium). The pieces must be words.
- [Restore IP Addresses](https://leetcode.com/problems/restore-ip-addresses/) (medium). Exactly four pieces, each between 0 and 255.
