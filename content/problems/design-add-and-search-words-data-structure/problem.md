## The problem

Create a dictionary of words that also understands a placeholder. Write a class `WordDictionary`:

- `addWord(word)` stores a word made of lowercase letters.
- `search(word)` returns `true` if some stored word matches. The search text may contain dots. A dot `.` stands for **exactly one letter, no matter which**. All other characters must match exactly, and the lengths must be equal.

## Examples

### Example 1

[[example 1]]

`pad` was never stored. `bad` was. `.ad` matches bad, dad and mad. `b..` matches bad.

### Example 2

[[example 2]]

Only `ab` is stored. `a` is only a beginning of it, and `.` stands for one letter, not two. So both are false.

## Limits

- 1 ≤ word.length ≤ 25
- at most 10,000 calls
- at most 2 dots in a search

[[try-first]]

## Understand it first

Without dots, this is a normal trie: follow the letters. When you come to a dot, you do not know which way to go. So you must try **all** ways that exist. If one of them leads to a match, the answer is true.

## The limit that decides

At most two dots in a search, so at most 26 · 26 branches.

## Start simple: brute force

[[cost O(n·L) search | O(n·L)]]

Store the words in a list and compare the search text with each word, letter by letter. A search costs O(n · L).

```js
class WordDictionary {
  constructor() { this.words = []; }
  addWord(word) { this.words.push(word); }
  search(word) {
    return this.words.some(w => w.length === word.length && [...word].every((ch, i) => ch === '.' || ch === w[i]));
  }
}
```

## A better way

[[cost O(words of that length · L) | O(n·L)]]

Group the words by their length. Only words of the same length can match, so you compare with one group only. This is simple and often quick enough.

```js
class WordDictionary {
  constructor() { this.byLength = new Map(); }
  addWord(word) {
    if (!this.byLength.has(word.length)) this.byLength.set(word.length, new Set());
    this.byLength.get(word.length).add(word);
  }
  search(word) {
    const group = this.byLength.get(word.length) || new Set();
    if (!word.includes('.')) return group.has(word);
    return [...group].some(w => [...word].every((ch, i) => ch === '.' || ch === w[i]));
  }
}
```

## The best way: the key idea

[[cost O(L), more with dots | O(n·L)]]

Store the words in a trie. Write the search as a recursive function with two inputs: the current node and the position in the search text. For a normal letter, go to one child. For a dot, call the function for each child, and return true as soon as one call succeeds.

## The solution, step by step

1. addWord: the same as inserting into a trie, with an end mark at the last node.
1. go(node, i): if the node does not exist, return false.
1. If i is at the end of the text, return the end mark of this node.
1. If the character is a letter, continue with the child for this letter.
1. If it is a dot, try all children. If one returns true, return true, otherwise false.

## The full code

```js
class WordDictionary {
  constructor() {
    this.root = { next: new Map(), isWord: false };
  }
  addWord(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), isWord: false });
      node = node.next.get(ch);
    }
    node.isWord = true;
  }
  search(word) {
    const go = (node, i) => {
      if (!node) return false;
      if (i === word.length) return node.isWord;
      if (word[i] !== '.') return go(node.next.get(word[i]), i + 1);
      for (const child of node.next.values()) if (go(child, i + 1)) return true;
      return false;
    };
    return go(this.root, 0);
  }
}
```

```py
class WordDictionary:
    def __init__(self):
        self.root = {}

    def addWord(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node['end'] = {}  # keys are single letters, so 'end' is safe

    def search(self, word):
        def go(node, i):
            if i == len(word):
                return 'end' in node
            if word[i] != '.':
                return word[i] in node and go(node[word[i]], i + 1)
            return any(go(node[k], i + 1) for k in node if k != 'end')

        return go(self.root, 0)
```

```cpp
class WordDictionary {
    struct Letter {
        Letter* next[26] = {};
        bool isWord = false;
    };
    Letter* root = new Letter();
    bool go(Letter* node, const string& word, int i) {
        if (!node) return false;
        if (i == (int)word.size()) return node->isWord;
        if (word[i] != '.') return go(node->next[word[i] - 'a'], word, i + 1);
        for (Letter* child : node->next) if (go(child, word, i + 1)) return true;
        return false;
    }
public:
    void addWord(string word) {
        Letter* node = root;
        for (char ch : word) {
            if (!node->next[ch - 'a']) node->next[ch - 'a'] = new Letter();
            node = node->next[ch - 'a'];
        }
        node->isWord = true;
    }
    bool search(string word) { return go(root, word, 0); }
};
```

## Walk through an example

Stored: `bad` and `dad`. Search for `.ad`.
1. At the root is a dot, so try the children b and d.
1. Child b: a exists, then d exists. The text is at its end, and the node has the mark. Return true.
1. The branch d does not have to be tested any more.

## Why it works, and what it costs

Without a dot, a search takes O(L) steps. Each dot can multiply the number of paths by up to 26. With at most 2 dots, this is limited. The memory is proportional to the number of stored letters.

## What stays true at every step

The search at a node with position i says whether the rest of the word from i on fits something below it. For a dot, one child for which this is true is enough. For a letter there is only one child that comes into question.

## Common mistakes

- Returning true at the end of the text without checking the mark. `ba` would then match, although only `bad` is stored.
- Letting a dot match "nothing". It always stands for one letter.

## An input that breaks a tempting shortcut

`addWord("at")`, `addWord("be")`, `search(".e")`. The dot first tries a. There, e does not exist. If you **return** the first result without trying the other children, the answer is no. The right answer is **true**.

## What the interviewer asks next

- **Many dots?** Group the words by length first. “.....” then needs no trie.
- **Also * for any number of letters?** At each star you must both stay and go on.

## Remember this

When there is one way, follow it. When there is a placeholder, try them all and stop at the first success.

## Similar problems to practise

- [Implement Trie (Prefix Tree)](/problems/implement-trie-prefix-tree) (medium). No wildcards.
- [Word Search II](/problems/word-search-ii) (hard). Walk a trie over a grid.
- [Implement Magic Dictionary](https://leetcode.com/problems/implement-magic-dictionary/) (medium). Exactly one letter must differ.
- [Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/) (medium). List words under a prefix.
