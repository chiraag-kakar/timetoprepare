## The problem

You are given a string `s` that contains only the six bracket characters `(`, `)`, `{`, `}`, `[` and `]`.

Return `true` if the brackets are used correctly, and `false` if not. They are used correctly when all of these are true:

- Every opening bracket is closed by a bracket of the same type.
- Brackets are closed in the right order: the one opened last must be closed first.
- Every closing bracket belongs to an opening bracket that came before it.

## Examples

### Example 1

[[example 1]]

Three pairs stand next to each other, and each is closed by its own type.

### Example 2

[[example 2]]

The round bracket is closed by a square one, which is not allowed.

## Limits

- 1 ≤ s.length ≤ 10,000

[[try-first]]

## Understand it first

Think of boxes inside boxes. If you open a big box, and then a small box inside it, you must close the small one first. So at each closing bracket only one opening bracket matters: the **most recent one that is still open**. A structure where you always take out the item you put in last is called a stack, like a stack of plates.

## The limit that decides

Three kinds of brackets. With only one kind, a counter would be enough.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Search for a neighbouring pair such as `()`, `[]` or `{}` and delete it. Repeat until no pair is left. If the text is empty in the end, it was valid. For `([])` you first remove `[]` and then `()`. It is correct, but deleting again and again costs O(n²).

```js
function isValid(s) {
  let before;
  do {
    before = s;
    s = s.replace('()', '').replace('[]', '').replace('{}', '');
  } while (s !== before);
  return s === '';
}
```

```py
def isValid(s):
    before = None
    while s != before:
        before = s
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""
```

```cpp
bool isValid(string s) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (string pair : {"()", "[]", "{}"}) {
            size_t at = s.find(pair);
            if (at != string::npos) {
                s.erase(at, 2);
                changed = true;
            }
        }
    }
    return s.empty();
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Read the brackets from left to right with a stack. For each opening bracket, push the closing bracket that you now **expect**. For each closing bracket, take the top of the stack: it must be exactly this bracket. If it is another one, or the stack is empty, the text is invalid. At the end, nothing may be left on the stack.

## The solution, step by step

1. Prepare a map: `(` expects `)`, `[` expects `]`, `{` expects `}`.
1. For an opening bracket, push the bracket it expects.
1. For a closing bracket, pop the top of the stack and compare. If it is different or missing, return false.
1. After the last character, return true only if the stack is empty.

## The full code

```js
function isValid(s) {
  const closing = { '(': ')', '[': ']', '{': '}' };
  const expected = [];
  for (const ch of s) {
    if (closing[ch]) expected.push(closing[ch]);
    else if (expected.pop() !== ch) return false;
  }
  return expected.length === 0;
}
```

```py
def isValid(s):
    closing = {'(': ')', '[': ']', '{': '}'}
    expected = []
    for ch in s:
        if ch in closing:
            expected.append(closing[ch])
        elif not expected or expected.pop() != ch:
            return False
    return not expected
```

```cpp
bool isValid(string s) {
    stack<char> expected;
    for (char ch : s) {
        if (ch == '(') expected.push(')');
        else if (ch == '[') expected.push(']');
        else if (ch == '{') expected.push('}');
        else {
            if (expected.empty() || expected.top() != ch) return false;
            expected.pop();
        }
    }
    return expected.empty();
}
```

## Walk through an example

Take `"([)]"`.
1. `(`: push `)`. The stack is `)`.
1. `[`: push `]`. The stack is `) ]`, with `]` on top.
1. `)`: pop gives `]`, but we read `)`. They differ, so return false.
1. For `"([])"` you would pop `]`, then `)`, and end with an empty stack: true.

## Why it works, and what it costs

Each character is pushed at most once and popped at most once, so the time is O(n). In the worst case, such as `((((`, the stack holds all n characters: O(n) memory.

## What stays true at every step

The stack holds exactly the closing brackets that are still expected, the next one on top. A closing bracket can only fit the top one, because the last one opened must be closed first.

## Common mistakes

- Forgetting the check at the end. In `((` nothing ever fails, but two brackets are never closed.
- Popping from an empty stack, for example with `)` as the first character. In C++ and Python, check first that the stack is not empty.
- Only counting opening and closing brackets. `([)]` has correct counts, but the order is wrong.

## An input that breaks a tempting shortcut

`s = "([)]"`. Counting each kind of bracket gives 1 and 1 everywhere, so it looks valid. The right answer is **false**. Also test "(" (something is left at the end) and ")" (the stack is empty).

## What the interviewer asks next

- **Which bracket is wrong?** Store positions on the stack, and report the first that does not fit.
- **A file of 10 GB?** The stack holds only open brackets, so read the file as a stream.

## Remember this

Last opened, first closed: that is a stack.

## Similar problems to practise

- [Minimum Remove to Make Valid Parentheses](/problems/minimum-remove-to-make-valid-parentheses) (medium). Store indices of brackets that have no partner.
- [Longest Valid Parentheses](https://leetcode.com/problems/longest-valid-parentheses/) (hard). Store the index just before the current valid run.
- [Valid Parenthesis String](/problems/valid-parenthesis-string) (medium). A star can be anything: track the lowest and highest possible open count.
- [Score of Parentheses](https://leetcode.com/problems/score-of-parentheses/) (medium). Push scores instead of brackets.
- [Remove All Adjacent Duplicates in String II](https://leetcode.com/problems/remove-all-adjacent-duplicates-in-string-ii/) (medium). Push (letter, count) pairs.
- [Minimum Add to Make Parentheses Valid](https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/) (medium). One bracket type, so two counters replace the stack.
