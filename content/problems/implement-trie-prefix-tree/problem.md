## The problem

A **trie**, also called a prefix tree, is a tree that stores words letter by letter. It is used for auto-completion and spell checking.

Create a class `Trie` with these functions:

- `Trie()` creates an empty trie.
- `insert(word)` adds a word.
- `search(word)` returns `true` if exactly this word was inserted before, otherwise `false`.
- `startsWith(prefix)` returns `true` if at least one inserted word **begins** with this prefix, otherwise `false`.

All words consist of lowercase letters.

## Examples

### Example 1

[[example 1]]

After inserting `apple`, search("app") is false, because `app` itself was not inserted. startsWith("app") is true. After `app` is inserted too, search("app") is true.

### Example 2

[[example 2]]

The trie is empty, so no word begins with `a`.

## Limits

- 1 ≤ word.length, prefix.length ≤ 2000
- lowercase letters
- at most 30,000 calls

[[try-first]]

## Understand it first

Think of a family of words such as car, card and care. They share their beginning. In a list, you would store the letters c, a, r three times. In a tree, the words walk along the same path as long as they are equal, and separate only where they differ. A prefix is then simply a path from the root.

## The limit that decides

Only 26 letters, so each node may have a fixed array.

## Start simple: brute force

[[cost O(n·L) | O(n·L)]]

Keep all words in a list. Each question reads the whole list and compares. With n words of length L, one question costs O(n · L).

```js
class Trie {
  constructor() { this.words = []; }
  insert(word) { this.words.push(word); }
  search(word) { return this.words.includes(word); }
  startsWith(prefix) { return this.words.some(w => w.startsWith(prefix)); }
}
```

```py
class Trie:
    def __init__(self):
        self.words = []

    def insert(self, word):
        self.words.append(word)

    def search(self, word):
        return word in self.words

    def startsWith(self, prefix):
        return any(word.startswith(prefix) for word in self.words)
```

```cpp
class Trie {
    vector<string> words;

public:
    Trie() {}

    void insert(string word) { words.push_back(word); }

    bool search(string word) { return find(words.begin(), words.end(), word) != words.end(); }

    bool startsWith(string prefix) {
        for (string& word : words) if (word.compare(0, prefix.size(), prefix) == 0) return true;
        return false;
    }
};
```

## A better way

[[cost O(L) | O(n·L²)]]

Keep one set with all the words and a second set with all their prefixes. Both questions are answered with one lookup. But a word of length 2,000 has 2,000 prefixes, so the memory grows enormously.

```js
class Trie {
  constructor() {
    this.words = new Set();
    this.prefixes = new Set();
  }
  insert(word) {
    this.words.add(word);
    for (let i = 1; i <= word.length; i++) this.prefixes.add(word.slice(0, i));
  }
  search(word) { return this.words.has(word); }
  startsWith(prefix) { return this.prefixes.has(prefix); }
}
```

```py
class Trie:
    def __init__(self):
        self.words, self.prefixes = set(), {""}

    def insert(self, word):
        self.words.add(word)
        for i in range(len(word)):
            self.prefixes.add(word[:i + 1])

    def search(self, word):
        return word in self.words

    def startsWith(self, prefix):
        return prefix in self.prefixes
```

```cpp
class Trie {
    unordered_set<string> words, prefixes = {""};

public:
    Trie() {}

    void insert(string word) {
        words.insert(word);
        for (int size = 1; size <= word.size(); size++) prefixes.insert(word.substr(0, size));
    }

    bool search(string word) { return words.count(word); }

    bool startsWith(string prefix) { return prefixes.count(prefix); }
};
```

## The best way: the key idea

[[cost O(L) | O(n·L)]]

Build a tree in which each node has a map from a letter to the next node, and a mark `isWord`. The mark says "an inserted word ends here". It is necessary, because a path such as c-a-r exists even if only `card` was inserted.

## The solution, step by step

1. insert: start at the root. For each letter, go to the child with this letter, and create it if it is missing. At the last node, set isWord to true.
1. Helper walk(text): follow the letters from the root. If a child is missing, return nothing. Otherwise return the last node.
1. search: walk to the end of the word. The node must exist **and** isWord must be true.
1. startsWith: walk to the end of the prefix. It is enough that the node exists.

## The full code

```js
class Trie {
  constructor() {
    this.root = { next: new Map(), isWord: false };
  }
  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), isWord: false });
      node = node.next.get(ch);
    }
    node.isWord = true;
  }
  walk(text) { // the node reached by text, or undefined
    let node = this.root;
    for (const ch of text) {
      node = node.next.get(ch);
      if (!node) return undefined;
    }
    return node;
  }
  search(word) {
    const node = this.walk(word);
    return !!node && node.isWord;
  }
  startsWith(prefix) {
    return !!this.walk(prefix);
  }
}
```

```py
class Trie:
    def __init__(self):
        self.next = {}
        self.is_word = False

    def insert(self, word):
        node = self
        for ch in word:
            node = node.next.setdefault(ch, Trie())
        node.is_word = True

    def _walk(self, text):  # the node reached by text, or None
        node = self
        for ch in text:
            node = node.next.get(ch)
            if node is None:
                return None
        return node

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_word

    def startsWith(self, prefix):
        return self._walk(prefix) is not None
```

```cpp
class Trie {
    struct Letter {
        Letter* next[26] = {};
        bool isWord = false;
    };
    Letter* root = new Letter();
    Letter* walk(const string& text) { // the node reached by text, or nullptr
        Letter* node = root;
        for (char ch : text) {
            node = node->next[ch - 'a'];
            if (!node) return nullptr;
        }
        return node;
    }
public:
    void insert(string word) {
        Letter* node = root;
        for (char ch : word) {
            if (!node->next[ch - 'a']) node->next[ch - 'a'] = new Letter();
            node = node->next[ch - 'a'];
        }
        node->isWord = true;
    }
    bool search(string word) {
        Letter* node = walk(word);
        return node && node->isWord;
    }
    bool startsWith(string prefix) { return walk(prefix) != nullptr; }
};
```

## Walk through an example

Insert `car` and `card`, then ask.
1. insert car: create c, a, r. The node r gets the mark.
1. insert card: c, a, r exist already. Create d, and mark it.
1. search("ca"): the path exists, but a has no mark: false.
1. startsWith("ca"): the path exists: true.
1. search("card"): the path exists and d has the mark: true.

## Why it works, and what it costs

Each operation takes one step per letter: O(L), no matter how many words are stored. The memory is at most the total number of letters, and less when words share their beginnings.

## What stays true at every step

The way from the root to a node spells a beginning that appears in at least one word. The mark at the node says whether a word **ends** exactly here. The two are different questions: `startsWith` only asks for the way, `search` also for the mark.

## Common mistakes

- Leaving out the isWord mark. Then search and startsWith would give the same answers.
- Setting the mark on every node of the path. Only the last one gets it.

## An input that breaks a tempting shortcut

`insert("apple")`, `search("app")`. The way a - p - p exists. Without the end mark, the answer is yes. The right answer is **false**.

## What the interviewer asks next

- **Less memory?** Join chains without a branch into one edge (radix tree).
- **Delete a word?** Remove the mark, and then nodes without children from below.

## Remember this

In a trie, a word is a path from the root, and a mark says where a word ends.

## Similar problems to practise

- [Design Add and Search Words Data Structure](/problems/design-add-and-search-words-data-structure) (medium). A dot matches any letter, so branch with DFS.
- [Search Suggestions System](https://leetcode.com/problems/search-suggestions-system/) (medium). Walk to the prefix, then list three words.
- [Replace Words](https://leetcode.com/problems/replace-words/) (medium). Stop at the first end flag.
- [Map Sum Pairs](https://leetcode.com/problems/map-sum-pairs/) (medium). Store a running sum in each node.
- [Maximum XOR of Two Numbers in an Array](https://leetcode.com/problems/maximum-xor-of-two-numbers-in-an-array/) (medium). A trie of bits: take the opposite bit when you can.
- [Find the Length of the Longest Common Prefix](https://leetcode.com/problems/find-the-length-of-the-longest-common-prefix/) (medium). A trie of digits.
