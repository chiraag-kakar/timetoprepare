## The problem

You are given an integer `n`. Write down all **well-formed** strings that consist of exactly `n` pairs of round brackets, that is, n times `(` and n times `)`.

A string is well-formed if each opening bracket is closed by a later closing bracket, and no closing bracket appears without an open one before it. For example, `(())` and `()()` are well-formed, but `())(` is not. You may return the strings in any order.

## Examples

### Example 1

[[example 1]]

There are exactly five ways to arrange three pairs.

### Example 2

[[example 2]]

One pair can only be written in one way.

## Limits

- 1 ≤ n ≤ 8

[[try-first]]

## Understand it first

You write the string from left to right, one sign at a time. At each point you ask: which signs **may** I write now? An opening bracket is allowed as long as you have not used all n of them. A closing bracket is allowed only if there is something to close. If you obey these two rules, a wrong string can never appear.

## The limit that decides

n is at most 8: 1,430 results.

## Start simple: brute force

[[cost O(n·4ⁿ) | O(n)]]

Write all strings of length 2n from the two signs, which are 2²ⁿ, and check each one. For n = 8 these are 65,536 strings, but only 1,430 of them are correct.

```js
function generateParenthesis(n) {
  const out = [];
  const valid = s => {
    let open = 0;
    for (const ch of s) if ((open += ch === '(' ? 1 : -1) < 0) return false;
    return open === 0;
  };
  const go = s => {
    if (s.length === 2 * n) {
      if (valid(s)) out.push(s);
      return;
    }
    go(s + '(');
    go(s + ')');
  };
  go('');
  return out;
}
```

## The best way: the key idea

[[cost O(4ⁿ / √n) | O(n)]]

Do not check at the end, but **only make allowed steps**. Two counters are enough: `opened` and `closed`. Write `(` if opened < n. Write `)` if closed < opened. Every string that reaches the length 2n is automatically correct.

## The solution, step by step

1. Define go(text, opened, closed).
1. If the text has the length 2n, save it and return.
1. If opened < n, call go with `(` added and opened + 1.
1. If closed < opened, call go with `)` added and closed + 1.

## The full code

```js
function generateParenthesis(n) {
  const out = [];
  const go = (text, opened, closed) => {
    if (text.length === 2 * n) {
      out.push(text);
      return;
    }
    if (opened < n) go(text + '(', opened + 1, closed);
    if (closed < opened) go(text + ')', opened, closed + 1);
  };
  go('', 0, 0);
  return out;
}
```

```py
def generateParenthesis(n):
    out = []

    def go(text, opened, closed):
        if len(text) == 2 * n:
            out.append(text)
            return
        if opened < n:
            go(text + '(', opened + 1, closed)
        if closed < opened:
            go(text + ')', opened, closed + 1)

    go('', 0, 0)
    return out
```

```cpp
void go(int n, string text, int opened, int closed, vector<string>& out) {
    if ((int)text.size() == 2 * n) {
        out.push_back(text);
        return;
    }
    if (opened < n) go(n, text + '(', opened + 1, closed, out);
    if (closed < opened) go(n, text + ')', opened, closed + 1, out);
}

vector<string> generateParenthesis(int n) {
    vector<string> out;
    go(n, "", 0, 0, out);
    return out;
}
```

## Walk through an example

Take n = 2.
1. Start with "(". Two ways are open now.
1. "((": all opening brackets are used. Only ")" is possible: "(()" and then "(())". Save.
1. "()": nothing is open, so only "(" is possible: "()(" and then "()()". Save.
1. The result has 2 strings.

## Why it works, and what it costs

The number of correct strings is the so-called Catalan number, about 4ⁿ / (n·√n). Each one has 2n signs. So the time is about O(4ⁿ / √n). The recursion is 2n deep: O(n) memory. Why is there no "undo" here? The text is passed on as a new string, so the old one stays unchanged.

## What stays true at every step

At any time, at least as many brackets have been opened as closed, and never more than n. Every such beginning can be completed to a valid text. So no way ends in vain.

## Common mistakes

- Comparing closed with n and not with opened. This allows strings such as "())(".
- Using only one rule. Both are necessary.

## An input that breaks a tempting shortcut

n = 2. If you add "()" in front, behind and around the results for n - 1, you find everything for 2 and 3. But for n = 4, `(())(())` is missing. An idea that is right for small cases still has to be proven. Compare the number: 1, 2, 5, 14.

## What the interviewer asks next

- **How many are there?** The Catalan number: C(2n, n) / (n + 1).
- **Three kinds of brackets?** A stack must say which one may close.

## Remember this

The best backtracking does not repair wrong states. It never enters them.

## Similar problems to practise

- [Valid Parentheses](/problems/valid-parentheses) (easy). The checker this brute force uses.
- [Remove Invalid Parentheses](https://leetcode.com/problems/remove-invalid-parentheses/) (hard). Remove as few as possible: BFS by removals.
- [Different Ways to Add Parentheses](https://leetcode.com/problems/different-ways-to-add-parentheses/) (medium). Split at each operator.
- [Unique Binary Search Trees](https://leetcode.com/problems/unique-binary-search-trees/) (medium). The same count: Catalan numbers.
- [Unique Binary Search Trees II](https://leetcode.com/problems/unique-binary-search-trees-ii/) (medium). Build every tree from the left and right lists.
