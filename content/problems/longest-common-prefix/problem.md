## The problem

Return the longest text with which **all** words begin. If there is none, return an empty text.

## Examples

### Example 1

[[example 1]]

All begin with `fl`.

### Example 2

[[example 2]]

The first letters already differ.

## Limits

- 1 ≤ strs.length ≤ 200
- 0 ≤ length of each word ≤ 200

[[try-first]]

## Understand it first

Write the words under each other. Read column by column. As long as a column has only one letter, it belongs to the answer.

## The limit that decides

At most 40,000 letters. Everything works. Show clean code.

## Start simple: brute force

[[cost O(n · m²) | O(m)]]

Take the first word and check whether all others begin with it. If not, cut off a letter and try again.

```py
def longestCommonPrefix(strs):
    return next(strs[0][:k] for k in range(len(strs[0]), -1, -1) if all(w.startswith(strs[0][:k]) for w in strs))
```

## The best way: the key idea

[[cost O(n · m) | O(1)]]

Compare the letter at position i of every word with that of the first word. At the first difference, or when a word ends, stop.

## The solution, step by step

1. For each position of the first word: look at all words.
1. A difference or the end of a word: return what comes before.
1. No difference: return the first word.

## The full code

```js
function longestCommonPrefix(strs) {
  for (let i = 0; i < strs[0].length; i++)
    for (const word of strs)
      if (word[i] !== strs[0][i]) return strs[0].slice(0, i);
  return strs[0];
}
```

```py
def longestCommonPrefix(strs):
    for i, c in enumerate(strs[0]):
        for word in strs:
            if i == len(word) or word[i] != c:
                return strs[0][:i]
    return strs[0]
```

```cpp
string longestCommonPrefix(vector<string>& strs) {
    for (size_t i = 0; i < strs[0].size(); i++)
        for (auto& word : strs)
            if (i == word.size() || word[i] != strs[0][i]) return strs[0].substr(0, i);
    return strs[0];
}
```

## Walk through an example

`flower`, `flow`, `flight`: f f f, l l l, o o i. Stop: `fl`.

## Why it works, and what it costs

In the worst case every letter is read once.

## What stays true at every step

Before position i, all words agree.

## Common mistakes

- Not checking the end of a shorter word.
- Forgetting an empty word.

## An input that breaks a tempting shortcut

`["ab", "a"]`. Without the check for the end you read outside of the word. The right answer is **a**.

## What the interviewer asks next

- **Thousands of questions on the same words?** Build a trie: walk down as long as each node has one child and no word ends.
- **The words are sorted?** Then compare only the first and the last.

## Remember this

Read the columns.

## Similar problems to practise

- [Implement Trie](/problems/implement-trie-prefix-tree) (medium). Many questions about the same words.
- [Longest Common Subsequence](/problems/longest-common-subsequence) (medium). The letters need not stand together.
