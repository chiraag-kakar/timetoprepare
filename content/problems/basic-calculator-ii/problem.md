## The problem

You are given a string `s` that contains a correct arithmetic expression. It consists of non-negative integers, the operators `+`, `-`, `*` and `/`, and spaces. There are no brackets.

Calculate the value and return it. The usual rules apply: multiplication and division come before addition and subtraction. Division throws away the fractional part, so `7 / 2` is 3 and a negative result such as `-7 / 2` is -3.

You may not use a built-in function that evaluates text as code, such as `eval`.

## Examples

### Example 1

[[example 1]]

The multiplication comes first: 2 × 2 = 4, and then 3 + 4 = 7.

### Example 2

[[example 2]]

3 / 2 is 1.5. The fraction is cut off, which gives 1. Spaces are ignored.

## Limits

- 1 ≤ s.length ≤ 300,000
- all intermediate results fit in 32 bits

[[try-first]]

## Understand it first

The difficulty is that when you read `3 + 2`, you cannot add yet. A `*` may follow, and it would take the 2 for itself. So plus and minus must **wait** until you know what comes next, while times and divided can be done at once with the number just before them.

## The limit that decides

Only + - * / and no brackets, so one delayed number is enough.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Split the text into numbers and operators. First go through and carry out each `*` and `/`, replacing three parts with one result. Then add and subtract what is left. Replacing parts inside a list again and again can cost O(n²).

```js
function calculate(s) {
  const t = s.replace(/ /g, '').match(/\d+|[+\-*/]/g);
  for (let i = t.findIndex(x => x === '*' || x === '/'); i > 0; i = t.findIndex(x => x === '*' || x === '/')) {
    const a = Number(t[i - 1]), b = Number(t[i + 1]);
    t.splice(i - 1, 3, t[i] === '*' ? a * b : Math.trunc(a / b));
  }
  let total = Number(t[0]);
  for (let i = 1; i < t.length; i += 2) total += (t[i] === '+' ? 1 : -1) * Number(t[i + 1]);
  return total;
}
```

## A better way

[[cost O(n) | O(n)]]

Use a stack of numbers that will be added at the end. For `+` push the number, for `-` push it as a negative number. For `*` and `/`, take the top number, calculate, and push the result. At the end, add everything on the stack. This is O(n) time and O(n) memory.

```js
function calculate(s) {
  const stack = [];
  let num = 0, op = '+';
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch === ' ') continue;
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + Number(ch);
      continue;
    }
    if (op === '+') stack.push(num);
    else if (op === '-') stack.push(-num);
    else if (op === '*') stack.push(stack.pop() * num);
    else stack.push(Math.trunc(stack.pop() / num));
    op = ch;
    num = 0;
  }
  return stack.reduce((a, b) => a + b, 0);
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Look at that stack closely: only its top is ever changed. All the numbers below just wait to be added. So add them immediately. Keep `total` for everything that is finished, and `last` for the most recent part, which may still be multiplied. With `+` or `-`, the old `last` is final, so add it to total.

## The solution, step by step

1. Read the digits and build the current number: num = num × 10 + digit.
1. When you reach an operator or the end of the text, use the operator that stood **before** this number.
1. Before it was `*` or `/`: last = last × num, or last / num without the fraction.
1. Before it was `+` or `-`: add last to total, then set last to num or -num.
1. Remember the new operator and set num to 0. At the end return total + last.

## The full code

```js
function calculate(s) {
  let total = 0, last = 0, num = 0, op = '+';
  for (let i = 0; i <= s.length; i++) {
    const ch = s[i];
    if (ch === ' ') continue;
    if (ch >= '0' && ch <= '9') {
      num = num * 10 + Number(ch);
      continue;
    }
    // next operator or end of text: apply the previous operator
    if (op === '*') last = last * num;
    else if (op === '/') last = Math.trunc(last / num);
    else {
      total += last;
      last = op === '+' ? num : -num;
    }
    op = ch;
    num = 0;
  }
  return total + last;
}
```

```py
def calculate(s):
    total = last = num = 0
    op = '+'
    for ch in s + '+':  # the extra '+' flushes the last number
        if ch == ' ':
            continue
        if ch.isdigit():
            num = num * 10 + int(ch)
            continue
        if op == '*':
            last = last * num
        elif op == '/':
            last = int(last / num)  # int() drops the fraction, // would round down
        else:
            total += last
            last = num if op == '+' else -num
        op, num = ch, 0
    return total + last
```

```cpp
int calculate(string s) {
    long long total = 0, last = 0, num = 0;
    char op = '+';
    s += '+'; // flushes the last number
    for (char ch : s) {
        if (ch == ' ') continue;
        if (isdigit(ch)) {
            num = num * 10 + (ch - '0');
            continue;
        }
        if (op == '*') last *= num;
        else if (op == '/') last /= num;
        else {
            total += last;
            last = op == '+' ? num : -num;
        }
        op = ch;
        num = 0;
    }
    return total + last;
}
```

## Walk through an example

Take `"3+2*2"`. In the beginning the operator is `+`, total 0, last 0.
1. At `+`: num is 3, the operator before is `+`. total = 0, last = 3.
1. At `*`: num is 2, the operator before is `+`. total = 3, last = 2.
1. At the end: num is 2, the operator before is `*`. last = 2 × 2 = 4.
1. Return 3 + 4 = 7.

## Why it works, and what it costs

Every character is read once: O(n) time. Four variables are enough: O(1) memory. Subtraction is treated as adding a negative number, and that is why `last` can be multiplied safely: in `5-2*3`, last is -2 and becomes -6.

## What stays true at every step

`last` is the part that may still be changed by * or /. Everything before it is certain and already in the sum. With + or -, `last` becomes certain, and a new one begins.

## Common mistakes

- Using the operator you have just read. It belongs to the next number, not to the current one.
- Forgetting the last number, which has no operator after it.
- Rounding down negative results. In Python, `-7 // 2` is -4. Use `int(a / b)`.

## An input that breaks a tempting shortcut

`s = "14-3/2"`. The division belongs to the 3 with its **minus**. -3/2 has to be rounded towards zero, so to -1. Rounding down gives -2 and thus 12. The right answer is **13**.

## What the interviewer asks next

- **With brackets?** A stack, or a function for each level of priority.
- **Division by zero?** Ask what is wanted. Here the input is valid.

## Remember this

Hold back the last part until you know that no `*` or `/` will claim it.

## Similar problems to practise

- [Basic Calculator](https://leetcode.com/problems/basic-calculator/) (hard). Only + and -, but with parentheses.
- [Basic Calculator III](https://leetcode.com/problems/basic-calculator-iii/) (hard). Everything at once: recursion on parentheses.
- [Evaluate Reverse Polish Notation](/problems/evaluate-reverse-polish-notation) (medium). Precedence is already resolved, so a plain stack is enough.
- [Expression Add Operators](https://leetcode.com/problems/expression-add-operators/) (hard). Backtracking that carries this same `last` value.
- [Different Ways to Add Parentheses](https://leetcode.com/problems/different-ways-to-add-parentheses/) (medium). Split at each operator and combine the results.
