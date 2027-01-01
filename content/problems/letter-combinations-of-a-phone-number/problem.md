## The problem

On an old phone, 2 stands for a, b, c; 3 for d, e, f; 4 for g, h, i; 5 for j, k, l; 6 for m, n, o; 7 for p, q, r, s; 8 for t, u, v; and 9 for w, x, y, z.

You get a text of digits. Return every text that these digits could mean, in any order. For no digits, return an empty list.

## Examples

### Example 1

[[example 1]]

Three letters for 2 and three for 3 make nine words.

### Example 2

[[example 2]]

The key 7 has four letters.

## Limits

- 0 ≤ digits.length ≤ 8
- Each digit is 2 to 9
- No digits: return an empty list

[[try-first]]

## Understand it first

With two digits you would write two loops, one in the other. With three digits, three loops. But you do not know how many digits come. A function that calls itself is a loop with a changing depth.

## The limit that decides

Few digits (4 in the original, 8 here) tell you that trying everything is allowed: 4⁸ is 65,536 words.

## Start simple: brute force

[[cost O(4ⁿ · n) | O(4ⁿ · n)]]

Start with one empty word. For each digit, make every word longer by every letter. It works well. It keeps all half-finished words in memory at once.

```js
function letterCombinations(digits) {
  const keys = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
  if (!digits) return [];
  let words = [''];
  for (const d of digits) words = words.flatMap(w => [...keys[d]].map(c => w + c));
  return words;
}
```

```py
def letterCombinations(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    words = [""] if digits else []
    for d in digits:
        words = [w + c for w in words for c in keys[d]]
    return words
```

## The best way: the key idea

[[cost O(4ⁿ · n) | O(n)]]

Keep only **one** word. At digit i, try each of its letters: add the letter, go on with digit i + 1, and then take the letter back. When all digits have a letter, the word is finished.

## The solution, step by step

1. Write down which letters belong to which digit.
1. `go(i)`: if all digits are done, store the word.
1. Otherwise, for each letter: add it, call `go(i + 1)`, remove it.
1. Call `go(0)`, unless there are no digits.

## The full code

```js
function letterCombinations(digits) {
  const keys = ['', '', 'abc', 'def', 'ghi', 'jkl', 'mno', 'pqrs', 'tuv', 'wxyz'];
  const out = [], word = [];
  const go = i => {
    if (i === digits.length) { out.push(word.join('')); return; }
    for (const c of keys[digits[i]]) {
      word.push(c);
      go(i + 1);
      word.pop();
    }
  };
  if (digits) go(0);
  return out;
}
```

```py
def letterCombinations(digits):
    keys = {"2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz"}
    out, word = [], []

    def go(i):
        if i == len(digits):
            out.append("".join(word))
            return
        for c in keys[digits[i]]:
            word.append(c)
            go(i + 1)
            word.pop()

    if digits:
        go(0)
    return out
```

```cpp
vector<string> letterCombinations(string digits) {
    vector<string> keys = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"}, out;
    string word;
    function<void(size_t)> go = [&](size_t i) {
        if (i == digits.size()) { out.push_back(word); return; }
        for (char c : keys[digits[i] - '0']) {
            word.push_back(c);
            go(i + 1);
            word.pop_back();
        }
    };
    if (!digits.empty()) go(0);
    return out;
}
```

## Walk through an example

Take `23`.
1. a: then d, e, f give ad, ae, af.
1. b: bd, be, bf.
1. c: cd, ce, cf.
1. Nine words.

## Why it works, and what it costs

There are at most 4ⁿ words of length n, and each must be written down. Nobody can be faster than the size of the answer. Apart from the answer, only one word and n calls are stored.

## What stays true at every step

When `go(i)` starts, the word holds exactly one letter for each of the first i digits.

## Common mistakes

- Returning `[""]` for no digits. The list must be empty.
- Forgetting to take the letter back. Then the words grow longer and longer.
- Joining a list of letters is fine, but storing the list itself stores the same list many times.

## An input that breaks a tempting shortcut

`digits = ""`. Without the check, `go(0)` is finished at once and stores an empty word: `[""]`. The right answer is **[]**.

## What the interviewer asks next

- **Only real words, from a dictionary?** Put the dictionary into a trie and stop as soon as no word begins like this.
- **Return only the k-th word?** Calculate it directly: it is like counting in a number system with 3 or 4 digits.

## Remember this

Choose, go on, take it back.

## Similar problems to practise

- [Subsets](/problems/subsets) (medium). Two choices per item: in or out.
- [Generate Parentheses](/problems/generate-parentheses) (medium). Not every choice is allowed.
- [Combination Sum](/problems/combination-sum) (medium). The same item may be taken again.
