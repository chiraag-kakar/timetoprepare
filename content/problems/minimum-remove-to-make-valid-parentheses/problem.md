## The problem

A text has small letters and round brackets. Remove as few brackets as possible so that every opening bracket has a closing one after it, and every closing one an opening one before it. Letters always stay.

If several answers are equally short, any of them counts.

## Examples

### Example 1

[[example 1]]

The last bracket has no partner.

### Example 2

[[example 2]]

The first `)` has no partner.

## Limits

- 1 ≤ s.length ≤ 100,000
- Small letters and ( )

[[try-first]]

## Understand it first

There are only two kinds of bad brackets: a `)` that comes when nothing is open, and a `(` that is still open at the end. Both must go, and nothing else.

## The limit that decides

100,000 letters. Building a new text for each removal would be O(n²).

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Remove one bracket in all ways, then two, and so on, until the text is valid.

```py
def minRemoveToMakeValid(s):
    while True:  # cross out pairs until only lonely brackets are left
        left = [i for i, c in enumerate(s) if c in "()"]
        gone, changed = set(), True
        while changed:
            changed = False
            rest = [i for i in left if i not in gone]
            for a, b in zip(rest, rest[1:]):
                if s[a] == "(" and s[b] == ")":
                    gone |= {a, b}
                    changed = True
                    break
        return "".join(c for i, c in enumerate(s) if c not in "()" or i in gone)
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Keep the **positions** of open brackets on a stack. A `)` takes the last one away. If there is none, mark this `)`. At the end, mark everything that is still on the stack.

## The solution, step by step

1. `(`: push its position.
1. `)`: pop if possible, otherwise mark it.
1. At the end mark all positions on the stack.
1. Build the text without the marked ones.

## The full code

```js
function minRemoveToMakeValid(s) {
  const open = [], remove = new Set();
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') open.push(i);
    else if (s[i] === ')') {
      if (open.length) open.pop();
      else remove.add(i);
    }
  }
  for (const i of open) remove.add(i);
  return [...s].filter((_, i) => !remove.has(i)).join('');
}
```

```py
def minRemoveToMakeValid(s):
    opened, remove = [], set()
    for i, c in enumerate(s):
        if c == "(":
            opened.append(i)
        elif c == ")":
            if opened:
                opened.pop()
            else:
                remove.add(i)
    remove.update(opened)
    return "".join(c for i, c in enumerate(s) if i not in remove)
```

```cpp
string minRemoveToMakeValid(string s) {
    vector<int> open;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') open.push_back(i);
        else if (s[i] == ')') {
            if (!open.empty()) open.pop_back();
            else s[i] = '*';
        }
    }
    for (int i : open) s[i] = '*';
    s.erase(remove(s.begin(), s.end(), '*'), s.end());
    return s;
}
```

## Walk through an example

Take `a)b(c)d`.
1. `)` at 1: nothing is open. Mark 1.
1. `(` at 3: push. `)` at 5: pop.
1. The result is `ab(c)d`.

## Why it works, and what it costs

Each bracket is pushed and popped at most once: O(n). Each marked bracket must go in every solution, so it is the smallest number.

## What stays true at every step

The stack holds the positions of all brackets that are open so far, the nearest on top.

## Common mistakes

- Only counting. A counter finds the bad `)`, but not which `(` is left over.
- Removing from the text in the middle of the loop. All positions move, and each removal costs O(n).

## An input that breaks a tempting shortcut

`"))(("`. If you only compare the numbers, two open and two closed look fine, and you remove nothing. The right answer is the **empty text**.

## What the interviewer asks next

- **Without a stack?** Two walks: from the left remove bad `)`, from the right remove bad `(`.
- **Three kinds of brackets?** Then removing as few as possible needs dynamic programming.

## Remember this

Put positions on the stack, not letters.

## Similar problems to practise

- [Valid Parentheses](/problems/valid-parentheses) (easy). Only check, do not repair.
- [Minimum Add to Make Parentheses Valid](https://leetcode.com/problems/minimum-add-to-make-parentheses-valid/) (medium). Only count: no stack needed.
- [Longest Valid Parentheses](https://leetcode.com/problems/longest-valid-parentheses/) (hard). Positions on the stack measure lengths.
