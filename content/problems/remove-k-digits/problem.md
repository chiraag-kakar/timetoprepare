## The problem

You are given a non-negative integer as a string `num`, and an integer `k`.

Remove **exactly** `k` digits from the number, so that the number that remains is as small as possible. The remaining digits must stay in their order. Return the result as a string.

The result must not have leading zeros, unless it is the number 0 itself. If no digit is left, return `"0"`.

## Examples

### Example 1

[[example 1]]

Remove 4, 3 and one 2. What remains is 1219, and no other choice gives a smaller number.

### Example 2

[[example 2]]

Remove the 1. What remains is 0200, and without the leading zero it is 200.

## Limits

- 1 ≤ k ≤ num.length ≤ 100,000
- num has no leading zeroes except for 0 itself

[[try-first]]

## Understand it first

Which digit matters most? The first one, because it has the highest place value. All results have the same length, so the one with the smaller first digit always wins, then the second digit decides, and so on. So whenever a digit is larger than the digit right after it, removing the larger one lets the smaller digit move forward, and that makes the number smaller.

## The limit that decides

100,000 digits: no number type holds this, so work with the text.

## Start simple: brute force

[[cost O(C(n,k)·n) | O(n)]]

Try every choice of k digits to remove and keep the smallest number. The number of choices grows explosively.

```js
function removeKdigits(num, k) {
  const keep = num.length - k;
  let best = null;
  const go = (i, text) => {
    if (text.length === keep) {
      if (best === null || text < best) best = text;
      return;
    }
    if (i === num.length) return;
    go(i + 1, text + num[i]);
    go(i + 1, text);
  };
  go(0, '');
  return best.replace(/^0+/, '') || '0';
}
```

## A better way

[[cost O(n·k) | O(n)]]

Do the following k times: walk from the left to the first digit that is larger than its right neighbour and remove it. If there is none, the digits are rising, so remove the last one. Each round reads the text again: O(n · k).

```js
function removeKdigits(num, k) {
  while (k--) {
    let i = 0;
    while (i + 1 < num.length && num[i] <= num[i + 1]) i++;
    num = num.slice(0, i) + num.slice(i + 1);
  }
  return num.replace(/^0+/, '') || '0';
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Do all rounds in one pass with a stack of the digits you keep. When a new digit arrives, look at the last kept digit. As long as that one is larger and you may still remove something, remove it. Then keep the new digit. The kept digits rise from left to right as much as possible, and that is what makes the number small.

## The solution, step by step

1. For each digit: while k > 0 and the last kept digit is larger than the new one, remove the last kept digit and lower k by one.
1. Append the new digit.
1. If k is still above 0 at the end, remove k digits from the end. The digits are rising, so the largest are at the end.
1. Remove leading zeros. If nothing is left, return "0".

## The full code

```js
function removeKdigits(num, k) {
  const kept = [];
  for (const digit of num) {
    while (k > 0 && kept.length && kept[kept.length - 1] > digit) {
      kept.pop();
      k--;
    }
    kept.push(digit);
  }
  while (k-- > 0) kept.pop();
  return kept.join('').replace(/^0+/, '') || '0';
}
```

```py
def removeKdigits(num, k):
    kept = []
    for digit in num:
        while k > 0 and kept and kept[-1] > digit:
            kept.pop()
            k -= 1
        kept.append(digit)
    if k > 0:
        kept = kept[:-k]
    return ''.join(kept).lstrip('0') or '0'
```

```cpp
string removeKdigits(string num, int k) {
    string kept;
    for (char digit : num) {
        while (k > 0 && !kept.empty() && kept.back() > digit) {
            kept.pop_back();
            k--;
        }
        kept.push_back(digit);
    }
    while (k-- > 0) kept.pop_back();
    size_t start = kept.find_first_not_of('0');
    return start == string::npos ? "0" : kept.substr(start);
}
```

## Walk through an example

Take `"1432219"` and k = 3.
1. 1: keep. Kept: 1.
1. 4: 1 is not larger. Kept: 14.
1. 3: 4 is larger, remove it (k = 2). Kept: 13.
1. 2: 3 is larger, remove it (k = 1). Kept: 12.
1. 2: equal, so keep. Kept: 122.
1. 1: 2 is larger, remove it (k = 0). Kept: 121.
1. 9: keep. The result is 1219.

## Why it works, and what it costs

Each digit is added once and removed at most once: O(n) time and O(n) memory. This is a **greedy** method: it takes the best step at each moment. It is safe because a smaller digit at an earlier place always outweighs everything that comes after it.

## What stays true at every step

The digits on the stack never fall from bottom to top, as long as removals are left. A smaller digit further to the front is worth more than anything behind it. So removing a larger one directly before it is always right.

## Common mistakes

- Forgetting that k may be left over. For `12345` with k = 2, nothing is removed in the loop, so cut the last two digits.
- Not removing leading zeros, or returning an empty text in place of "0".
- Removing equal digits. That wastes removals.

## An input that breaks a tempting shortcut

`num = "112"`, `k = 1`. The digits never fall, so nothing is ever removed in the loop, and you return all three. The right answer is **"11"**: remove what is left over from the **end**. And for "10200" with k = 1, zeros at the front have to go.

## What the interviewer asks next

- **The largest number?** Turn the comparison around.
- **Keep exactly k digits?** The same with n - k to remove. Cut off what is too long at the end.

## Remember this

To make a sequence small, let each smaller item push out the larger ones just before it.

## Similar problems to practise

- [Remove Duplicate Letters](https://leetcode.com/problems/remove-duplicate-letters/) (medium). Only pop a letter if it appears again later.
- [Create Maximum Number](https://leetcode.com/problems/create-maximum-number/) (hard). Best subsequence of each length from two arrays, then merge.
- [Maximum Swap](https://leetcode.com/problems/maximum-swap/) (medium). Only one swap: use the last position of each digit.
- [Find the Most Competitive Subsequence](https://leetcode.com/problems/find-the-most-competitive-subsequence/) (medium). Keep k items instead of removing k.
