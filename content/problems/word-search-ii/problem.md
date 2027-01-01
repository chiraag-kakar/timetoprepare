## The problem

You are given a grid `board` with `m` rows and `n` columns of lowercase letters, and a list `words` of different strings.

Return **all words of the list** that can be read in the grid. As in "Word Search", you move from a cell to the one directly above, below, left or right, and you may not use a cell twice within one word. Each word appears in the result at most once, in any order.

## Examples

### Example 1

[[example 1]]

"oath" and "eat" can be read in the grid. For "pea" there is no p, and "rain" cannot be connected.

### Example 2

[[example 2]]

You would need the b twice, but it exists only once.

## Limits

- 1 ≤ m, n ≤ 12
- 1 ≤ words.length ≤ 30,000
- 1 ≤ words[i].length ≤ 10
- all words are different

[[try-first]]

## Understand it first

You could solve "Word Search" for each single word. But with 30,000 words you would walk the same ways 30,000 times. Many words begin in the same way, such as "eat", "eats" and "eaten". If you search for all of them at the same time, you only walk the common beginning once.

## The limit that decides

30,000 words: one search for each is hopeless.

## Start simple: brute force

[[cost O(w·m·n·4ᴸ) | O(L)]]

Run a separate search in the grid for each word: the time of one search multiplied by the number of words. This is much too slow.

```js
function findWords(board, words) {
  const m = board.length, n = board[0].length;
  const find = (word, i, r, c) => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] !== word[i]) return false;
    board[r][c] = '#';
    const ok = find(word, i + 1, r + 1, c) || find(word, i + 1, r - 1, c) ||
      find(word, i + 1, r, c + 1) || find(word, i + 1, r, c - 1);
    board[r][c] = word[i];
    return ok;
  };
  return words.filter(w => board.some((row, r) => row.some((_, c) => find(w, 0, r, c))));
}
```

## The best way: the key idea

[[cost O(m·n·4ᴸ) | O(total letters)]]

Put all words into a **trie**. This is a tree in which each edge is a letter, so words with the same beginning share the same path. Then walk through the grid and **down the trie at the same time**. If the current trie node has no child with the letter of the cell, no word continues like this, and you turn back immediately. If the node marks the end of a word, you have found it.

## The solution, step by step

1. Build the trie. Store the complete word in the node where it ends.
1. Start a walk from each cell, beginning at the root of the trie.
1. If there is no child for the letter of the cell, return.
1. If the child has a word, add it to the result and delete it from the node, so that it is not reported twice.
1. Mark the cell with `#`, visit the four neighbours, and write the letter back.
1. If the child has no children left, remove it from the trie. Finished branches are then not walked again.

## The full code

```js
function findWords(board, words) {
  const root = { next: new Map(), word: null };
  for (const word of words) {
    let node = root;
    for (const ch of word) {
      if (!node.next.has(ch)) node.next.set(ch, { next: new Map(), word: null });
      node = node.next.get(ch);
    }
    node.word = word;
  }
  const m = board.length, n = board[0].length, out = [];
  const walk = (r, c, parent) => {
    if (r < 0 || c < 0 || r >= m || c >= n) return;
    const ch = board[r][c], node = parent.next.get(ch);
    if (!node) return;
    if (node.word) {
      out.push(node.word);
      node.word = null; // report once
    }
    board[r][c] = '#';
    walk(r + 1, c, node);
    walk(r - 1, c, node);
    walk(r, c + 1, node);
    walk(r, c - 1, node);
    board[r][c] = ch;
    if (!node.next.size) parent.next.delete(ch); // branch is used up
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) walk(r, c, root);
  return out;
}
```

```py
def findWords(board, words):
    root = {}
    for word in words:
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node['word'] = word  # keys are single letters, so 'word' is safe
    m, n, out = len(board), len(board[0]), []

    def walk(r, c, parent):
        if not (0 <= r < m and 0 <= c < n):
            return
        ch = board[r][c]
        node = parent.get(ch)
        if node is None:
            return
        if 'word' in node:
            out.append(node.pop('word'))  # report once
        board[r][c] = '#'
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            walk(r + dr, c + dc, node)
        board[r][c] = ch
        if not node:
            del parent[ch]  # branch is used up

    for r in range(m):
        for c in range(n):
            walk(r, c, root)
    return out
```

```cpp
struct Letter {
    Letter* next[26] = {};
    string word;
};

void walk(vector<vector<char>>& board, int r, int c, Letter* node, vector<string>& out) {
    if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size()) return;
    char ch = board[r][c];
    if (ch == '#' || !node->next[ch - 'a']) return;
    node = node->next[ch - 'a'];
    if (!node->word.empty()) {
        out.push_back(node->word);
        node->word.clear(); // report once
    }
    board[r][c] = '#';
    walk(board, r + 1, c, node, out);
    walk(board, r - 1, c, node, out);
    walk(board, r, c + 1, node, out);
    walk(board, r, c - 1, node, out);
    board[r][c] = ch;
}

vector<string> findWords(vector<vector<char>>& board, vector<string>& words) {
    Letter* root = new Letter();
    for (auto& word : words) {
        Letter* node = root;
        for (char ch : word) {
            if (!node->next[ch - 'a']) node->next[ch - 'a'] = new Letter();
            node = node->next[ch - 'a'];
        }
        node->word = word;
    }
    vector<string> out;
    for (int r = 0; r < (int)board.size(); r++)
        for (int c = 0; c < (int)board[0].size(); c++) walk(board, r, c, root, out);
    return out;
}
```

## Walk through an example

Take a board with the rows "o a" and "e t" and the words "oat", "oe", "at".
1. Start at o: the trie has o. Go to e below: the word "oe" is found.
1. From o go to a on the right: the trie has a. From there to t below: "oat" is found.
1. Start at a: the trie has a. Go to t: "at" is found.
1. Start at e: the trie root has no e. Stop at once.

## Why it works, and what it costs

Building the trie takes one step per letter. The search takes at most O(m · n · 4ᴸ), where L is the length of the longest word (10 here). The important point is that this no longer depends on the number of words. The trie needs memory for all letters.

## What stays true at every step

During the search, the letters of the current way are exactly the way from the root of the trie to the current node. If there is no child for the next letter, **no** word begins like this, and the whole branch is dropped. A marked field belongs to the current way, and only to it.

## Common mistakes

- Returning as soon as a word is found. A longer word may continue here, as "eats" after "eat".
- Reporting the same word several times.
- Not removing used branches. The solution is still correct, but it can be too slow.

## An input that breaks a tempting shortcut

The board `[["a","b"]]` with the words `["a","ab"]`. Whoever stops as soon as a word was found reports only "a". After a hit, the search must **continue**, because longer words can begin with it. And a word that exists twice on the board must appear only once, so clear the mark in the trie.

## What the interviewer asks next

- **Why remove found words from the trie?** Later searches then stop earlier, and no word appears twice.
- **The grid changes often?** Keep the trie. Only the search is repeated.

## Remember this

One word: search in the grid. Many words: put them into a trie and search for all of them at once.

## Similar problems to practise

- [Word Search](/problems/word-search) (medium). One word only, so no trie.
- [Design Add and Search Words Data Structure](/problems/design-add-and-search-words-data-structure) (medium). DFS over a trie without a grid.
- [Concatenated Words](https://leetcode.com/problems/concatenated-words/) (hard). A trie or set plus memo.
- [Palindrome Pairs](https://leetcode.com/problems/palindrome-pairs/) (hard). A trie of reversed words.
- [Stream of Characters](https://leetcode.com/problems/stream-of-characters/) (hard). A trie of reversed words, checked backward.
