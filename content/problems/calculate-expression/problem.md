## The problem

You are given a text `s` with an arithmetic expression. It contains whole numbers, the operators `+ - * /`, round brackets and spaces. Calculate its value. Do not use a function such as eval, which runs text as a program.

- Multiplication and division come before addition and subtraction.
- Operators of the same kind are calculated from left to right.
- A minus may also stand directly before a number or a bracket, as in `-(2 + 3)`.
- A division is cut off **toward zero**: 7 / 2 = 3 and -7 / 2 = -3.

The expression is always valid, and there is never a division by zero.

## Examples

### Example 1

[[example 1]]

First 2 · 3 = 6, then 1 + 6 = 7.

### Example 2

[[example 2]]

-5 · 4 = -20. -20 / 3 is about -6.67, cut off toward zero it is -6.

## Limits

- the expression is valid and never divides by zero
- length ≤ 10000
- all results fit in a 32-bit integer

[[try-first]]

## Understand it first

How do you read an expression like `1 + 2 * 3 - 4`? You see a **sum** of three parts: 1, 2 * 3 and 4. Each part is a **product** of one or more factors. And each factor is a number, or a bracket that contains a whole expression again. So there are three levels, one inside the other.

## The limit that decides

The expression is valid, so you need no error messages.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Find the innermost bracket, calculate it, write the result back into the text, and repeat. Copying the text again and again costs O(n²).

## The best way: the key idea

[[cost O(n) | O(depth)]]

Write **one function for each level**. `sum()` reads products and adds or subtracts them. `product()` reads factors and multiplies or divides them. `unit()` reads a number, or a minus followed by a factor, or a bracket. For the bracket it calls sum() again. The right order comes by itself, because sum() can only continue when product() has finished.

## The solution, step by step

1. Let i be the position in the text. peek() skips spaces and shows the next character.
1. unit(): for a minus, return -unit(). For an opening bracket, calculate sum(), and skip the closing bracket. Otherwise read the digits of a number.
1. product(): calculate a unit. As long as `*` or `/` follows, continue with the next unit.
1. sum(): calculate a product. As long as `+` or `-` follows, continue with the next product.
1. Return sum().

## The full code

```js
function calculate(s) {
  let i = 0;
  const peek = () => { while (s[i] === ' ') i++; return s[i]; };
  const unit = () => {
    const c = peek();
    if (c === '-') return i++, -unit();
    if (c === '(') {
      i++;
      const v = sum();
      peek();
      i++; // the closing bracket
      return v;
    }
    let v = 0;
    while (s[i] >= '0' && s[i] <= '9') v = v * 10 + +s[i++];
    return v;
  };
  const product = () => {
    let v = unit();
    while (peek() === '*' || peek() === '/') v = s[i++] === '*' ? v * unit() : Math.trunc(v / unit());
    return v;
  };
  const sum = () => {
    let v = product();
    while (peek() === '+' || peek() === '-') v = s[i++] === '+' ? v + product() : v - product();
    return v;
  };
  return sum() + 0; // turns -0 into 0
}
```

```py
def calculate(s):
    s = s.replace(' ', '') + '$'
    i = 0

    def unit():
        nonlocal i
        if s[i] == '-':
            i += 1
            return -unit()
        if s[i] == '(':
            i += 1
            v = total()
            i += 1                          # the closing bracket
            return v
        v = 0
        while s[i].isdigit():
            v = v * 10 + int(s[i])
            i += 1
        return v

    def product():
        nonlocal i
        v = unit()
        while s[i] in '*/':
            op = s[i]
            i += 1
            w = unit()
            if op == '*':
                v *= w
            else:                           # // rounds down, we want toward zero
                v = abs(v) // abs(w) * (1 if (v < 0) == (w < 0) else -1)
        return v

    def total():
        nonlocal i
        v = product()
        while s[i] in '+-':
            op = s[i]
            i += 1
            v = v + product() if op == '+' else v - product()
        return v

    return total()
```

```cpp
int calculate(string s) {
    size_t i = 0;
    auto peek = [&]() -> char {
        while (i < s.size() && s[i] == ' ') i++;
        return i < s.size() ? s[i] : '\0';
    };
    function<long long()> sum, product, unit;
    unit = [&]() -> long long {
        char c = peek();
        if (c == '-') { i++; return -unit(); }
        if (c == '(') {
            i++;
            long long v = sum();
            peek();
            i++;                               // the closing bracket
            return v;
        }
        long long v = 0;
        while (i < s.size() && isdigit((unsigned char)s[i])) v = v * 10 + (s[i++] - '0');
        return v;
    };
    product = [&]() -> long long {
        long long v = unit();
        while (peek() == '*' || peek() == '/') {
            if (s[i++] == '*') v *= unit();
            else v /= unit();                  // cuts toward zero
        }
        return v;
    };
    sum = [&]() -> long long {
        long long v = product();
        while (peek() == '+' || peek() == '-') {
            if (s[i++] == '+') v += product();
            else v -= product();
        }
        return v;
    };
    return (int)sum();
}
```

## Walk through an example

Take `1 + 2 * 3`.
1. sum calls product, which reads 1. After it comes a +, which product does not know. Return 1.
1. sum sees + and calls product again.
1. product reads 2, sees *, reads 3, and returns 6.
1. sum returns 1 + 6 = 7.

## Why it works, and what it costs

Each character is read a fixed number of times: O(n) time. The recursion is as deep as the brackets: O(depth) memory.

## What stays true at every step

`product()` returns only when the next character is neither * nor /. So `sum()` never sees a product that is only half calculated. A bracket calls `sum()` from the beginning and ends at its closing bracket. In this way, the depth of the calls is exactly the depth of the brackets.

## Common mistakes

- Calculating a - b - c as a - (b - c). The loop prevents this, because it goes from left to right.
- Rounding down in place of cutting off. In Python, -7 // 2 is -4.
- Forgetting numbers with several digits.

## An input that breaks a tempting shortcut

`8 - 3 - 2`. Whoever writes `sum = product - sum` calculates from the right: 8 - (3 - 2) = 7. The right answer is **3**. For minus and division, a **loop** is needed that adds from left to right, and not a call of itself at the end.

## What the interviewer asks next

- **With functions such as max(a, b)?** A name, then a bracket, then a list of expressions.
- **The same expression for a million rows?** Translate it once into a tree and only calculate after that.

## Remember this

One function for each level of strength: sum, product, unit. The bracket begins again at the top.
