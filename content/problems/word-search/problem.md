## The problem

You are given a grid `board` with `m` rows and `n` columns. Each cell contains one letter. You are also given a string `word`.

Return `true` if you can read the word in the grid by moving from cell to cell. Each next letter must be in a cell directly above, below, to the left or to the right of the previous one. Within the word, **no cell may be used twice**. Upper and lower case letters are different.

## Examples

### Example 1

[[example 1]]

Start at the A in the upper left corner, go right to B and C, down to C, down to E, and left to D.

### Example 2

[[example 2]]

After A, B, C you would need another B. The only one next to C has already been used.

## Limits

- 1 ≤ m, n ≤ 6
- 1 ≤ word.length ≤ 15

[[try-first]]

## Understand it first

Put your finger on a cell with the first letter. Look at the four neighbours for the second letter, and so on. If you get stuck, go back one step and try another neighbour. If nothing works from here, try the next cell as the start. You must also remember where your finger has already been.

## The limit that decides

A grid of 6 × 6 and 15 letters: trying is allowed.

## Start simple: brute force

[[cost O(m·n·4ᴸ) | O(L²)]]

Do exactly this, but give each step its own copy of the list of visited cells. The copies cost up to L steps each, for a word of length L, and they also cost memory.

```js
function exist(board, word) {
  const go = (r, c, i, seen) => {
    const key = r + ',' + c;
    if (board[r]?.[c] !== word[i] || seen.includes(key)) return false;
    if (i === word.length - 1) return true;
    const next = [...seen, key];
    return go(r + 1, c, i + 1, next) || go(r - 1, c, i + 1, next) ||
      go(r, c + 1, i + 1, next) || go(r, c - 1, i + 1, next);
  };
  return board.some((row, r) => row.some((_, c) => go(r, c, 0, [])));
}
```

## The best way: the key idea

[[cost O(m·n·3ᴸ) | O(L)]]

Mark the visited cells **in the grid itself**. When you enter a cell, replace its letter with `#`. No letter of the word is equal to `#`, so you cannot enter it again. After you have tried all four directions, write the letter back, because another way may need this cell.

## The solution, step by step

1. Define go(r, c, i): can the word be read from letter i on, beginning at the cell (r, c)?
1. If i is the length of the word, everything was found: return true.
1. If the cell is outside the grid, or its letter is not word[i], return false.
1. Replace the letter with `#`. Try the four neighbours with i + 1. Write the letter back.
1. Start go(r, c, 0) from each cell. Return true as soon as one succeeds.

## The full code

```js
function exist(board, word) {
  const m = board.length, n = board[0].length;
  const go = (r, c, i) => {
    if (i === word.length) return true;
    if (r < 0 || c < 0 || r >= m || c >= n || board[r][c] !== word[i]) return false;
    board[r][c] = '#'; // in use
    const found = go(r + 1, c, i + 1) || go(r - 1, c, i + 1) || go(r, c + 1, i + 1) || go(r, c - 1, i + 1);
    board[r][c] = word[i]; // restore
    return found;
  };
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (go(r, c, 0)) return true;
  return false;
}
```

```py
def exist(board, word):
    m, n = len(board), len(board[0])

    def go(r, c, i):
        if i == len(word):
            return True
        if not (0 <= r < m and 0 <= c < n) or board[r][c] != word[i]:
            return False
        board[r][c] = '#'  # in use
        found = (go(r + 1, c, i + 1) or go(r - 1, c, i + 1)
                 or go(r, c + 1, i + 1) or go(r, c - 1, i + 1))
        board[r][c] = word[i]  # restore
        return found

    return any(go(r, c, 0) for r in range(m) for c in range(n))
```

```cpp
bool go(vector<vector<char>>& board, string& word, int r, int c, int i) {
    if (i == (int)word.size()) return true;
    if (r < 0 || c < 0 || r >= (int)board.size() || c >= (int)board[0].size() || board[r][c] != word[i])
        return false;
    board[r][c] = '#'; // in use
    bool found = go(board, word, r + 1, c, i + 1) || go(board, word, r - 1, c, i + 1) ||
                 go(board, word, r, c + 1, i + 1) || go(board, word, r, c - 1, i + 1);
    board[r][c] = word[i]; // restore
    return found;
}

bool exist(vector<vector<char>>& board, string word) {
    for (int r = 0; r < (int)board.size(); r++)
        for (int c = 0; c < (int)board[0].size(); c++)
            if (go(board, word, r, c, 0)) return true;
    return false;
}
```

## Walk through an example

Take the board with the rows A B and C D, and the word "ABD".
1. Start at A: it matches. Mark it.
1. Below is C, which is not B. To the right is B: it matches. Mark it.
1. Below B is D: it matches. The next index is 3, the length of the word. Return true.

## Why it works, and what it costs

There are m · n starting cells. After the first letter there are at most 3 directions, since you cannot go back: O(m · n · 3ᴸ) time in the worst case. In practice most ways end after one or two letters. The recursion is L deep: O(L) memory.

## What stays true at every step

The marked cells are exactly those of the current way. When going back, the letter is written in again. So the grid is unchanged after every failed attempt, and the next start sees the original.

## Common mistakes

- Forgetting to write the letter back, also when the search was successful.
- Checking the borders after reading the cell, which crashes.
- Checking the letter before the end of the word. If the word ends in the last cell, the next step may be outside the grid, although you have won.

## An input that breaks a tempting shortcut

`board = [["a","b"]]`, `word = "aba"`. Without marks, you go from a to b and **back** to the same a. The right answer is **false**. And if you do not restore the letter, later attempts fail although they were possible.

## What the interviewer asks next

- **Fail earlier?** Count the letters first, and begin from the rarer end of the word.
- **Many words?** A trie. See “Word Search II”.

## Remember this

Mark, try all directions, unmark. The grid is your list of visited cells.

## Similar problems to practise

- [Word Search II](/problems/word-search-ii) (hard). Many words: add a trie.
- [Number of Islands](/problems/number-of-islands) (medium). Never un-mark, because each cell belongs to one island.
- [Unique Paths III](https://leetcode.com/problems/unique-paths-iii/) (hard). Walk every free cell exactly once.
- [Path with Maximum Gold](https://leetcode.com/problems/path-with-maximum-gold/) (medium). Take the best path, not just any.
- [Sudoku Solver](https://leetcode.com/problems/sudoku-solver/) (hard). Undoing choices on a grid with rules.
