---
tags: ["KMP", "rolling hash", "string matching"]
sources: [["CP-Algorithms: prefix function and KMP", "https://cp-algorithms.com/string/prefix-function.html"], ["CP-Algorithms: string hashing", "https://cp-algorithms.com/string/string-hashing.html"]]
---

You search for `ABABC` in a long text. Four letters fit: A, B, A, B. The fifth is wrong. The simple way moves the word by one place and begins again. But wait: you **know** the last four letters of the text. They are ABAB. The end `AB` is also the beginning of your word. So two letters already fit, and you can go on from there.

This is all of **KMP** (Knuth, Morris, Pratt).

## The simple way, and when it is enough
Compare the word at each place: O(n · m) at worst. With `AAAA…A` and the word `AAAB` it really happens. On ordinary text the first letter usually fails, and the simple way is fast. Built-in functions like `indexOf` are good. Use them, unless the interviewer asks how it works.

## KMP: the table of borders
For each beginning of the word, ask: what is the longest part that is **both its start and its end**, without being all of it?

```
word     A  B  A  B  C
border   0  0  1  2  0
```

For `ABAB` the answer is 2, because `AB` stands at the start and at the end.

**Use it.** When letter number k does not fit, do not go back in the text. Go to `border[k - 1]` in the word and compare again. The text pointer never moves back. So O(n + m).

**Trace** with the text `ABABABC`:

- ABAB fits. The next letter is A, but C is expected.
- The border of ABAB is 2. Compare A with letter 2 of the word, which is A. It fits.
- B fits, C fits. Found at position 2. No letter of the text was read twice from the start.

## Rolling hash: compare numbers
Turn each part of the text with the length of the word into a number. Two different numbers mean different parts. The trick is that the next number comes from the last one in **one step**:

```
hash("bcd") = (hash("abc") - a · 31²) · 31 + d     (all modulo a large prime)
```

Like an odometer: one digit leaves on the left, all move, one comes in on the right.

**Collisions.** Different texts can have the same number. With a range of a million and 30,000 parts there are about 450 million pairs, so you must expect about 450 wrong hits. Use a range of about 2⁶¹, or two numbers, or compare the letters after each hit.

## Which one when?

| Question | Tool |
|---|---|
| One word in one text | built-in search, or KMP |
| Does a text repeat itself? | the border table |
| Longest part that appears twice | rolling hash and binary search |
| Many words in one text | trie, or Aho-Corasick |
| Longest palindrome | grow from the middle |

**When not to use them.** For fewer than about 10,000 letters nobody notices the difference. And for “find words that are similar” both are useless: that is edit distance or a search index.

## Common mistakes
- Setting the border back to 0 after a mismatch. You must try the next shorter border first.
- A rolling hash that becomes negative after the subtraction. Add the prime before you take the remainder.
- Products above 2⁵³ in JavaScript. The result is silently wrong.

## The code to know by heart

[[solution find-the-index-of-the-first-occurrence-in-a-string]]

## Interview questions
**Explain KMP without code.** After some letters fit and one fails, I know the last letters of the text. If their end is also a beginning of my word, I continue there. A table says for each length how long this part is. The text is read only once from left to right.

**Why is KMP O(n + m), although there is a loop inside a loop?** The number of matching letters grows by at most one for each letter of the text. Each step of the inner loop makes it smaller. It cannot shrink more often than it grew.

**A rolling hash says “equal”. Can you trust it?** Not without thinking. It can be a collision. Either compare the letters, or choose such a large range that the chance is negligible, and say how you estimated it.

**How would you find a virus signature list of 10,000 words in a file?** Not one search for each word. Build a trie of all words with links to the longest fitting end (Aho-Corasick). Then one walk over the file finds all of them.
