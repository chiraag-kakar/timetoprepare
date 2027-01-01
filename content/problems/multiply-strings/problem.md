## The problem

You get two whole numbers as texts. Return their product, also as a text. You may not turn the whole texts into numbers, and you may not use a library for large numbers.

## Examples

### Example 1

[[example 1]]

2 · 3 = 6.

### Example 2

[[example 2]]

123 · 456 = 56,088.

## Limits

- 1 ≤ length ≤ 200
- Only digits, no zeros at the front (except "0")

[[try-first]]

## Understand it first

Numbers with 200 digits fit into no normal type. But you learned in school how to multiply with pen and paper. It uses only single digits.

## The limit that decides

200 digits: no built-in number type is large enough.

## Start simple: brute force

[[cost O(value) | O(n)]]

Add the first number as many times as the second one says. For large numbers this never ends.

```py
def multiply(num1, num2):
    return str(int(num1) * int(num2))
```

## The best way: the key idea

[[cost O(m · n) | O(m + n)]]

Write the digits from the left, numbered from 0. The product of digit i and digit j has at most two digits. They belong into the boxes `i + j` and `i + j + 1`. Add them there, and keep only one digit in the right box.

## The solution, step by step

1. Make m + n boxes with 0.
1. Go through both numbers from the back.
1. Add the product to box `i + j + 1`. Keep the last digit there and add the rest to box `i + j`.
1. Join the boxes and remove zeros at the front.

## The full code

```js
function multiply(num1, num2) {
  const boxes = new Array(num1.length + num2.length).fill(0);
  for (let i = num1.length - 1; i >= 0; i--)
    for (let j = num2.length - 1; j >= 0; j--) {
      const sum = num1[i] * num2[j] + boxes[i + j + 1];
      boxes[i + j + 1] = sum % 10;
      boxes[i + j] += Math.floor(sum / 10);
    }
  return boxes.join('').replace(/^0+(?=\d)/, '');
}
```

```py
def multiply(num1, num2):
    boxes = [0] * (len(num1) + len(num2))
    for i in range(len(num1) - 1, -1, -1):
        for j in range(len(num2) - 1, -1, -1):
            total = int(num1[i]) * int(num2[j]) + boxes[i + j + 1]
            boxes[i + j + 1] = total % 10
            boxes[i + j] += total // 10
    return "".join(map(str, boxes)).lstrip("0") or "0"
```

```cpp
string multiply(string num1, string num2) {
    int m = num1.size(), n = num2.size();
    string out(m + n, '0');
    for (int i = m - 1; i >= 0; i--) {
        int carry = 0;
        for (int j = n - 1; j >= 0; j--) {
            int sum = (num1[i] - '0') * (num2[j] - '0') + (out[i + j + 1] - '0') + carry;
            out[i + j + 1] = '0' + sum % 10;
            carry = sum / 10;
        }
        out[i] = '0' + carry;
    }
    size_t at = out.find_first_not_of('0');
    return at == string::npos ? "0" : out.substr(at);
}
```

## Walk through an example

Take 12 · 34 with four boxes.
1. 2 · 4 = 8 in box 3. 2 · 3 = 6 in box 2.
1. 1 · 4 = 4: box 2 is 10, so 0 stays and 1 goes to box 1.
1. 1 · 3 = 3: box 1 is 4.
1. 0 4 0 8 becomes 408.

## Why it works, and what it costs

Each pair of digits once: O(m · n). The product never has more than m + n digits.

## What stays true at every step

After each pair, the boxes together hold the sum of all products so far.

## Common mistakes

- Using normal numbers. In JavaScript they are exact only up to about 9 · 10¹⁵.
- Returning `000` for 0.

## An input that breaks a tempting shortcut

`"123456789" · "987654321"`. With normal JavaScript numbers you get 121932631112635260. The right answer is **121932631112635269**.

## What the interviewer asks next

- **Much longer numbers?** There are faster ways, such as Karatsuba with about O(n^1.58).
- **Where is this used?** In cryptography, with numbers of 2,048 bits and more.

## Remember this

Box i + j + 1, and the rest goes one box to the left.

## Similar problems to practise

- [Add Strings](https://leetcode.com/problems/add-strings/) (easy). Only addition, digit by digit.
- [Plus One](https://leetcode.com/problems/plus-one/) (easy). The smallest example of a carry.
