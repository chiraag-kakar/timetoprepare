---
sources: [["CP-Algorithms: knapsack", "https://cp-algorithms.com/dynamic_programming/knapsack.html"], ["CP-Algorithms: introduction to dynamic programming", "https://cp-algorithms.com/dynamic_programming/intro-to-dp.html"]]
---

In **two-dimensional dynamic programming**, an answer depends on **two** things, for example on a row and a column, or on a position in each of two texts. So you store the answers in a table.

## Example 1: ways through a grid
A robot may go only right or down. In how many ways can it reach a cell? It comes either from above or from the left:

ways[row][column] = ways[row - 1][column] + ways[row][column - 1]

For 3 by 3 cells, the table looks like this: `1 1 1`, then `1 2 3`, then `1 3 6`. There are 6 ways.

## Example 2: two texts
What is the longest common subsequence of "abc" and "ac"? Let table[i][j] be the answer for the first i letters of the first text and the first j letters of the second.

- The last letters are **equal**: use them. The answer is table[i - 1][j - 1] + 1, so diagonal + 1.
- They are **different**: leave out one of them. The answer is the larger of table[i - 1][j] (above) and table[i][j - 1] (left).

The answer here is 2, "ac". Tools that compare two versions of a file are based on exactly this table. Spelling correction uses a similar one, the edit distance.

## How to begin
1. Say the sentence: "table[i][j] is ... for the first i ... and the first j ...".
2. Draw a small table on paper and fill in the first row and the first column. They are the cases with an empty text or only one direction.
3. Fill in two or three more cells by hand, and note which neighbours you used. This is your formula.

## Common mistakes
- An error of one: row i belongs to letter i - 1, because row 0 stands for the empty text.
- Wrong values in the first row and column. For the edit distance they are 0, 1, 2, 3, not 0.
- Creating the table in Python with `[[0] * n] * m`. All rows are then the same list.


## A table by hand
“cat” into “cut”, edit distance. Row 0 and column 0 count the letters.

| | – | c | u | t |
|---|---|---|---|---|
| – | 0 | 1 | 2 | 3 |
| c | 1 | **0** | 1 | 2 |
| a | 2 | 1 | **1** | 2 |
| t | 3 | 2 | 2 | **1** |

c = c: take the diagonal, 0. a and u differ: 1 + the smallest of the three neighbours (0) = 1. t = t: diagonal, 1. Answer: 1 change.

## One row is enough, but remember the diagonal
You only need the row above. But when you overwrite it from the left, the diagonal value is already gone. Save it first:

```
diagonal = row[0]; row[0] = i
for j from 1 to n:
    above = row[j]                 // save before overwriting
    row[j] = equal ? diagonal : 1 + min(diagonal, above, row[j - 1])
    diagonal = above
```

The price: you can no longer walk back and show the way.

## Three kinds of second dimension
- **Another position**: two texts, a grid.
- **What is left**: money, capacity.
- **A mode**: with or without a share, resting or not.

**When not to use it:** with 100,000 letters in both texts, n · m is 10 billion. Then you need another idea, or a limit for the difference.

## When the state is a range, a set or a digit
Three kinds of problem look very different, but only the state is new.

- **A range** `dp[l][r]`: which one in this range comes **last**? Fill in short ranges first. Example: [Burst Balloons](/problems/burst-balloons).
- **A set** `dp[mask]`: which items are already used? Only for n up to about 20. See [bits](/lessons/bits-and-number-theory), and [Partition to K Equal Sum Subsets](/problems/partition-to-k-equal-sum-subsets).
- **A digit**: count the numbers up to n that follow a rule. Trying all of them is hopeless with n = 10¹⁸. But n has only 19 digits.

**Digit by digit, by hand.** How many numbers from 1 to 345 contain no 4? There are 9 allowed digits.

1. First digit 0, 1 or 2: already smaller than 3, so the rest is **free**: 3 · 9 · 9 = 243.
2. First digit 3, second 0, 1, 2 or 3: again smaller, the last is free: 4 · 9 = 36.
3. First digit 3, second 4: this is forbidden. Stop.
4. Together 279. The number 0 was counted too, so the answer is **278**.

The idea is one question at each place: am I still **equal** to the beginning of n, or already **smaller**? Equal limits the next digit. Smaller makes everything free, and then the count can be stored and used again.

```
count(place, equal, state):
    if place == length: return 1 if state is allowed else 0
    top = digit[place] if equal else 9
    return sum of count(place + 1, equal and d == top, next(state, d))
           for each allowed d from 0 to top
```

`state` is what the rule must remember: nothing here, the sum so far for "digit sum 10", the last digit for "no two equal neighbours". Store results only for `equal = false`; the equal way happens just once.

**Two traps.** Leading zeros: 007 is the number 7, so a rule about zeros needs to know whether the number has begun. And for "from a to b", calculate count(b) - count(a - 1).

Practise with [Numbers At Most N Given Digit Set](/problems/numbers-at-most-n-given-digit-set).

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Pascal's Triangle](/problems/pascals-triangle): each number is the sum of the two above it.
2. [Unique Paths](/problems/unique-paths): fill a grid from its edges.
3. [Longest Common Subsequence](/problems/longest-common-subsequence): compare two strings position by position.
4. [Coin Change II](/problems/coin-change-ii): coins outside, amounts inside: then the order does not count.
5. [Edit Distance](/problems/edit-distance): choose among three edits.
6. [Burst Balloons](/problems/burst-balloons): choose what happens last.

## The code to know by heart

[[template knapsack]]

## Interview questions
**Can you save memory?** Yes, if each row needs only the row above it. Then two rows are enough, or even one, if you save the diagonal value before you overwrite it. The memory falls from O(m · n) to O(n). The price: you can no longer trace back **how** the answer came about.

**In which order do you fill the table?** So that everything a cell needs is already finished. Write down the arrows: for two texts from above and from the left. For ranges (`dp[l][r]` needs shorter ranges) by **length**, not by rows. A wrong order gives no error message but wrong numbers.

**What do the first row and column mean?** The empty beginning. For edit distance, they are 0, 1, 2, ..., for the longest common subsequence all 0, for matching with `*` you have to calculate. Most errors in two-dimensional tables are here, so test with an empty text.

**How do you count the numbers up to 10¹⁸ with a digit sum of 50?** Not one by one, but place by place. The state is the place, the sum so far, and whether the number still equals the beginning of n. That is about 19 · 51 · 2, so 2,000 states with 10 digits each: 20,000 steps.
