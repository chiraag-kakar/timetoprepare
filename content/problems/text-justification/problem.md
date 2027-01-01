## The problem

You are given a list of words and a number `maxWidth`. Arrange the words into lines, so that each line has **exactly** `maxWidth` characters and is aligned on both the left and the right side, as in a newspaper.

Follow these rules:

- Keep the words in order, and put as many words as possible into each line. At least one space must stand between two words.
- Spread the extra spaces between the words as evenly as possible. If they cannot be shared equally, the gaps on the left get one more space than the gaps on the right.
- The **last line** is aligned to the left: one space between words, and the rest of the line is filled with spaces.
- A line with only **one word** is also aligned to the left and filled with spaces.

Return the list of finished lines. No word is longer than `maxWidth`.

## Examples

### Example 1

[[example 1]]

The first line holds "This", "is" and "an": 8 letters, so 8 spaces for 2 gaps, 4 in each. The second line has 7 + 2 + 4 = 13 letters and 3 spaces for 2 gaps, so the left gap gets 2 and the right gap gets 1. The last line is filled on the right.

### Example 2

[[example 2]]

"acknowledgment" is alone on its line, so it is filled with spaces on the right. The last line has single spaces between the words.

## Limits

- 1 ≤ words.length ≤ 300
- 1 ≤ words[i].length ≤ maxWidth ≤ 100

[[try-first]]

## Understand it first

There is no hidden algorithm here. The difficulty is keeping the details in order. So split the job into two separate questions and answer them one after the other: (1) which words go into this line? (2) how are the spaces shared? Solve each question in its own small block of code.

## The limit that decides

All words fit into one line, so no word must be divided.

## Start simple: brute force

[[cost O(n·width) | O(width)]]

Choose the words for a line. Then add one space at a time, to the first gap, the second gap and so on, and start again at the first gap until the line is full. This gives the correct result, and it is easy to believe. It does more small steps than needed.

```js
function fullJustify(words, maxWidth) {
  const out = [];
  for (let i = 0; i < words.length; ) {
    let line = [words[i++]];
    while (i < words.length && [...line, words[i]].join(' ').length <= maxWidth) line.push(words[i++]);
    const last = i === words.length;
    if (line.length === 1 || last) out.push(line.join(' ').padEnd(maxWidth));
    else {
      line = line.map((w, j) => (j < line.length - 1 ? w + ' ' : w));
      for (let j = 0; line.join('').length < maxWidth; j = (j + 1) % (line.length - 1)) line[j] += ' ';
      out.push(line.join(''));
    }
  }
  return out;
}
```

## The best way: the key idea

[[cost O(total letters) | O(width)]]

Calculate the spaces directly by dividing. If a line has `free` spaces to share between `gaps` gaps, then each gap gets `free / gaps` (rounded down), and the remainder tells you how many gaps on the left get one more. It is like sharing 7 sweets between 3 children: each gets 2, and the first child gets 1 more.

## The solution, step by step

1. Let `i` be the first word of the line. Move `j` forward while the letters so far, plus the next word, plus one space for each gap, still fit into `maxWidth`.
1. The line holds the words from i to j - 1, so it has j - i - 1 gaps.
1. If there is no gap, or if this is the last line, join the words with one space and fill the end with spaces.
1. Otherwise free = maxWidth - letters. Each gap gets free / gaps rounded down, and the first (free % gaps) gaps get one more.
1. Continue with i = j.

## The full code

```js
function fullJustify(words, maxWidth) {
  const out = [];
  let i = 0;
  while (i < words.length) {
    let j = i, letters = 0; // the line will hold words[i..j-1]
    while (j < words.length && letters + words[j].length + (j - i) <= maxWidth) letters += words[j++].length;
    const gaps = j - i - 1;
    if (gaps === 0 || j === words.length) {
      out.push(words.slice(i, j).join(' ').padEnd(maxWidth));
    } else {
      const free = maxWidth - letters, each = Math.floor(free / gaps), extra = free % gaps;
      let line = words[i];
      for (let k = 1; k <= gaps; k++) line += ' '.repeat(each + (k <= extra ? 1 : 0)) + words[i + k];
      out.push(line);
    }
    i = j;
  }
  return out;
}
```

```py
def fullJustify(words, maxWidth):
    out, i = [], 0
    while i < len(words):
        j, letters = i, 0  # the line will hold words[i:j]
        while j < len(words) and letters + len(words[j]) + (j - i) <= maxWidth:
            letters += len(words[j])
            j += 1
        gaps = j - i - 1
        if gaps == 0 or j == len(words):
            out.append(' '.join(words[i:j]).ljust(maxWidth))
        else:
            each, extra = divmod(maxWidth - letters, gaps)
            line = words[i]
            for k in range(1, gaps + 1):
                line += ' ' * (each + (k <= extra)) + words[i + k]
            out.append(line)
        i = j
    return out
```

```cpp
vector<string> fullJustify(vector<string>& words, int maxWidth) {
    vector<string> out;
    int n = words.size(), i = 0;
    while (i < n) {
        int j = i, letters = 0; // the line will hold words[i..j-1]
        while (j < n && letters + (int)words[j].size() + (j - i) <= maxWidth) letters += words[j++].size();
        int gaps = j - i - 1;
        bool left = gaps == 0 || j == n; // left-aligned line
        int each = left ? 1 : (maxWidth - letters) / gaps;
        int extra = left ? 0 : (maxWidth - letters) % gaps;
        string line = words[i];
        for (int k = 1; k <= gaps; k++) line += string(each + (k <= extra), ' ') + words[i + k];
        line.resize(maxWidth, ' ');
        out.push_back(line);
        i = j;
    }
    return out;
}
```

## Walk through an example

Take the second line of example 1: `example`, `of`, `text`, with width 16.
1. Letters: 7 + 2 + 4 = 13, plus 2 gaps with at least one space makes 15, which fits. The next word has 14 letters and does not fit.
1. free = 16 - 13 = 3 and gaps = 2.
1. Each gap gets 3 / 2 = 1 space, with a remainder of 1.
1. So the first gap gets 2 spaces and the second gets 1: `example  of text`. Together that is 16 characters.

## Why it works, and what it costs

Every word is looked at a constant number of times and every character is written once, so the time grows with the size of the output, and building one line needs O(maxWidth) memory.

## What stays true at every step

Before each line begins, all earlier words have been placed for good. A line takes a word exactly if the letters **plus one space per gap** still fit. The free space is divided so that two gaps never differ by more than 1.

## Common mistakes

- Forgetting the spaces when checking whether a word fits. Count the letters and the gaps.
- Dividing by zero when a line has one word. Handle that case first.
- Treating the last line like the others. It must not be stretched.

## An input that breaks a tempting shortcut

`words = ["abc","def"]`. Whoever only adds up the letters puts both words into one line: 3 + 3 = 6 fits. But then there is no room for the space. The right answer is **["abc   ","def   "]**.

## What the interviewer asks next

- **The nicest distribution of the spaces?** Minimise the sum of the squared gaps with dynamic programming. TeX works in a similar way.
- **Proportional fonts?** Measure widths in pixels. The logic stays the same.

## Remember this

Separate "what goes in the line" from "how to spread the spaces", and let division and remainder do the sharing.

## Similar problems to practise

- [Reverse Words in a String](https://leetcode.com/problems/reverse-words-in-a-string/) (medium). Split, handle extra spaces, join.
- [Zigzag Conversion](https://leetcode.com/problems/zigzag-conversion/) (medium). Send letters to rows with a moving direction.
- [Longest Common Prefix](/problems/longest-common-prefix) (easy). Compare letter by letter across all words.
- [Integer to English Words](https://leetcode.com/problems/integer-to-english-words/) (hard). Break into groups of three digits.
- [Count and Say](https://leetcode.com/problems/count-and-say/) (medium). Generate each line from the one before it.
