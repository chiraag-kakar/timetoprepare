## The problem

In this notation the operator comes **after** its two numbers: `2 1 +` means 2 + 1. No brackets are ever needed.

You get the parts as a list of texts. Calculate the value. The operators are `+`, `-`, `*` and `/`. A division cuts off towards zero, so 7 / -2 is -3.

## Examples

### Example 1

[[example 1]]

(2 + 1) × 3 = 9.

### Example 2

[[example 2]]

13 / 5 is 2, and 4 + 2 = 6.

## Limits

- 1 ≤ tokens.length ≤ 10,000
- Division cuts off towards zero
- The input is always valid

[[try-first]]

## Understand it first

Read from left to right. When you meet an operator, it belongs to the two results that were finished last. “The last ones first” is exactly what a stack does.

## The limit that decides

The input is always valid. Ask about this in the interview. If it were not, you would have to check the height of the stack at every operator.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Look for the first operator, calculate it with the two numbers before it, put the result in place of the three, and begin again. Each round searches and moves the list again.

```js
function evalRPN(tokens) {
  const list = [...tokens];
  while (list.length > 1) {
    const i = list.findIndex(t => t.length === 1 && '+-*/'.includes(t));
    const a = Number(list[i - 2]), b = Number(list[i - 1]), op = list[i];
    const value = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : Math.trunc(a / b);
    list.splice(i - 2, 3, String(value));
  }
  return Number(list[0]) + 0;
}
```

```py
def evalRPN(tokens):
    items = list(tokens)
    while len(items) > 1:
        i = next(k for k, t in enumerate(items) if t in ("+", "-", "*", "/"))
        a, b, op = int(items[i - 2]), int(items[i - 1]), items[i]
        if op == "+": value = a + b
        elif op == "-": value = a - b
        elif op == "*": value = a * b
        else: value = abs(a) // abs(b) * (1 if a * b >= 0 else -1)
        items[i - 2:i + 1] = [str(value)]
    return int(items[0])
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Keep a stack of finished results. A number goes on top. An operator takes the top two, and its result goes back on top. At the end one value is left.

## The solution, step by step

1. For each part: if it is a number, push it.
1. If it is an operator, pop `b`, then pop `a`.
1. Push `a operator b`.
1. The last value on the stack is the answer.

## The full code

```js
function evalRPN(tokens) {
  const stack = [];
  for (const t of tokens) {
    if (t.length > 1 || !'+-*/'.includes(t)) { stack.push(Number(t)); continue; }
    const b = stack.pop(), a = stack.pop(); // the second number comes off first
    if (t === '+') stack.push(a + b);
    else if (t === '-') stack.push(a - b);
    else if (t === '*') stack.push(a * b);
    else stack.push(Math.trunc(a / b) + 0);
  }
  return stack[0];
}
```

```py
def evalRPN(tokens):
    stack = []
    for t in tokens:
        if t not in ("+", "-", "*", "/"):
            stack.append(int(t))
            continue
        b, a = stack.pop(), stack.pop()  # the second number comes off first
        if t == "+":
            stack.append(a + b)
        elif t == "-":
            stack.append(a - b)
        elif t == "*":
            stack.append(a * b)
        else:
            stack.append(int(a / b))  # cuts off towards zero
    return stack[0]
```

```cpp
int evalRPN(vector<string>& tokens) {
    vector<long long> stack;
    for (auto& t : tokens) {
        if (t.size() > 1 || isdigit(t[0])) { stack.push_back(stoi(t)); continue; }
        long long b = stack.back(); stack.pop_back();
        long long a = stack.back(); stack.pop_back();
        if (t == "+") stack.push_back(a + b);
        else if (t == "-") stack.push_back(a - b);
        else if (t == "*") stack.push_back(a * b);
        else stack.push_back(a / b);
    }
    return (int)stack[0];
}
```

## Walk through an example

Take `4 13 5 / +`.
1. Push 4, 13, 5.
1. `/`: b is 5, a is 13. 13 / 5 = 2. The stack is 4, 2.
1. `+`: 4 + 2 = 6.

## Why it works, and what it costs

Each part is pushed once and popped at most once, so O(n). The stack can hold about half of the parts.

## What stays true at every step

After each part, the stack holds the values of all finished pieces that still wait for an operator, in reading order.

## Common mistakes

- Swapping a and b. With + and * nobody notices. With - and / the result is wrong.
- Rounding down in place of cutting off: in Python `7 // -2` is -4.
- Treating `-11` as an operator because it begins with a minus.

## An input that breaks a tempting shortcut

`["3", "8", "-"]`. If you calculate `first popped - second popped` you get 8 - 3 = 5. The right answer is **-5**.

## What the interviewer asks next

- **How do calculators turn usual notation into this one?** With a second stack for operators. The method is called shunting-yard.
- **What if the input is not valid?** Two checks are enough: at least two values at every operator, and exactly one at the end.

## Remember this

The last two results belong to the next operator: a stack.

## Similar problems to practise

- [Basic Calculator II](/problems/basic-calculator-ii) (medium). The usual notation: * and / bind tighter.
- [Decode String](/problems/decode-string) (medium). A stack for nested brackets.
- [Basic Calculator](https://leetcode.com/problems/basic-calculator/) (hard). Brackets and signs.
