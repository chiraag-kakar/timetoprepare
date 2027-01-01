## The problem

You are given an encoded string `s` and must return the decoded text.

The rule is `k[text]`: the text inside the square brackets is repeated exactly `k` times. `k` is always a positive integer and may have several digits. Such groups can be **nested**, which means that a group may contain other groups.

The input is always valid: the brackets match, there are no extra spaces, and digits are only used as repeat counts, never as part of the text.

## Examples

### Example 1

[[example 1]]

`3[a]` becomes aaa and `2[bc]` becomes bcbc.

### Example 2

[[example 2]]

The inner group `2[c]` becomes cc, so the outer group is acc, repeated three times.

## Limits

- 1 ≤ s.length ≤ 30
- 1 ≤ k ≤ 300
- the output has at most 100,000 characters

[[try-first]]

## Understand it first

When you read `3[a2[c]]` from left to right, you begin the outer group, and in the middle of it another group starts. You must **pause** the outer work, finish the inner group, and then continue where you stopped. The group paused last is the first to continue. That is again the behaviour of a stack.

## The limit that decides

The output can have 100,000 letters, although the input has at most 30.

## Start simple: brute force

[[cost O(output·depth) | O(output)]]

Find the innermost group, the one with no brackets inside. Replace it with its repeated text. Continue until no bracket is left. `3[a2[c]]` becomes `3[acc]` and then `accaccacc`. It is correct, but each replacement rebuilds the entire text.

```js
function decodeString(s) {
  while (s.includes('['))
    s = s.replace(/(\d+)\[([a-z]*)\]/g, (_, times, part) => part.repeat(Number(times)));
  return s;
}
```

## The best way: the key idea

[[cost O(output) | O(output)]]

Keep two current values: the `text` built so far at this level, and the `num` being read. At `[`, put both on the stack and start fresh with an empty text. At `]`, the current text is a finished group. Take the older text and the number from the stack, and set the text to: older text + current text repeated num times.

## The solution, step by step

1. For a digit: num = num × 10 + digit, because the number can have several digits.
1. For `[`: push [text, num], then set text to empty and num to 0.
1. For `]`: pop [before, times]. Set text = before + text repeated times.
1. For a letter: add it to text.
1. At the end, text is the answer.

## The full code

```js
function decodeString(s) {
  const paused = []; // [text before the bracket, repeat count]
  let text = '', num = 0;
  for (const ch of s) {
    if (ch >= '0' && ch <= '9') num = num * 10 + Number(ch);
    else if (ch === '[') {
      paused.push([text, num]);
      text = '';
      num = 0;
    } else if (ch === ']') {
      const [before, times] = paused.pop();
      text = before + text.repeat(times);
    } else text += ch;
  }
  return text;
}
```

```py
def decodeString(s):
    paused = []  # (text before the bracket, repeat count)
    text, num = '', 0
    for ch in s:
        if ch.isdigit():
            num = num * 10 + int(ch)
        elif ch == '[':
            paused.append((text, num))
            text, num = '', 0
        elif ch == ']':
            before, times = paused.pop()
            text = before + text * times
        else:
            text += ch
    return text
```

```cpp
string decodeString(string s) {
    vector<pair<string, int>> paused; // text before the bracket, repeat count
    string text;
    int num = 0;
    for (char ch : s) {
        if (isdigit(ch)) num = num * 10 + (ch - '0');
        else if (ch == '[') {
            paused.push_back({text, num});
            text = "";
            num = 0;
        } else if (ch == ']') {
            auto [before, times] = paused.back();
            paused.pop_back();
            while (times--) before += text;
            text = before;
        } else text += ch;
    }
    return text;
}
```

## Walk through an example

Take `"3[a2[c]]"`.
1. 3: num = 3. Then `[`: push ["", 3], text = "".
1. a: text = "a". 2: num = 2. Then `[`: push ["a", 2], text = "".
1. c: text = "c".
1. `]`: pop ["a", 2]. text = "a" + "cc" = "acc".
1. `]`: pop ["", 3]. text = "" + "accaccacc". This is the answer.

## Why it works, and what it costs

Each character of the input is read once, but the main cost is writing the output, which can be much longer. For moderate nesting the time and memory are proportional to the output length.

## What stays true at every step

The current text belongs to the innermost bracket that is still open. On the stack lie the texts of the outer ones, each with the number that belongs to the next bracket. When it closes, exactly one level is finished.

## Common mistakes

- Reading numbers as one digit. In `12[a]`, the count is 12, not 2.
- Forgetting to reset num to 0 after `[`. The next number would then be wrong.
- Putting the pieces together in the wrong order. The older text comes first.

## An input that breaks a tempting shortcut

`s = "10[a]"`. If you read the number as a single character, only the last digit counts, so 0 times, and nothing is left. The right answer is **"aaaaaaaaaa"**. Build it up with `number * 10 + digit`.

## What the interviewer asks next

- **The output would be huge, and you want only letter number k?** Calculate lengths, and go into the right part without building the text.
- **Protect a server against such inputs?** Limit the length of the result while building it.

## Remember this

When something nested begins, put your current state on a stack, and pick it up again when the nested part ends.

## Similar problems to practise

- [Basic Calculator](https://leetcode.com/problems/basic-calculator/) (hard). Parentheses pause a running sum and a sign.
- [Number of Atoms](https://leetcode.com/problems/number-of-atoms/) (hard). Multiply a map of counts instead of repeating text.
- [Simplify Path](/problems/simplify-path) (medium). Push folders, pop on "..".
- [Mini Parser](https://leetcode.com/problems/mini-parser/) (medium). The nesting builds lists.
- [Exclusive Time of Functions](https://leetcode.com/problems/exclusive-time-of-functions/) (medium). A paused function resumes when the inner one ends.
