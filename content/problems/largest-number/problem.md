## The problem

You are given a list of non-negative integers `nums`. Write them one directly after the other, in an order that you choose, so that they form the **largest possible number**.

Return this number as a string, because it may be too long for a normal number type.

## Examples

### Example 1

[[example 1]]

`210` is larger than `102`.

### Example 2

[[example 2]]

The order 9, 5, 34, 3, 30 gives 9534330.

## Limits

- 1 ≤ nums.length ≤ 100
- 0 ≤ nums[i] ≤ 10^9

[[try-first]]

## Understand it first

Sorting by size does not work: 10 is larger than 2, but 2 has to come first. Sorting like words in a dictionary is almost right, but what about 3 and 30? `330` is larger than `303`, so 3 comes first. The clean idea is to stop comparing the numbers and compare **the two possible results**.

## The limit that decides

Together the digits can be far too long for a number, so return a text.

## Start simple: brute force

[[cost O(n!·n) | O(n)]]

Try all orders and keep the largest result. For 10 numbers there are already 3.6 million orders.

```js
function largestNumber(nums) {
  let best = '';
  const build = (text, rest) => {
    if (!rest.length && text > best) best = text; // same length, so text order works
    rest.forEach((x, i) => build(text + x, rest.filter((_, j) => j !== i)));
  };
  build('', nums);
  return best[0] === '0' ? '0' : best;
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

For two numbers a and b, there are only two ways to write them next to each other: "ab" or "ba". If "ab" is larger, then a must stand before b. Use exactly this as the **rule for sorting**. Both texts have the same length, so comparing them as text gives the same result as comparing them as numbers.

## The solution, step by step

1. Turn all numbers into strings.
1. Sort them with this rule: a comes before b if a + b is larger than b + a (joined as text).
1. If the first string is "0", all numbers are 0, so return "0".
1. Otherwise join all the strings and return the result.

## The full code

```js
function largestNumber(nums) {
  const words = nums.map(String);
  words.sort((a, b) => (a + b > b + a ? -1 : a + b < b + a ? 1 : 0));
  return words[0] === '0' ? '0' : words.join('');
}
```

```py
from functools import cmp_to_key

def largestNumber(nums):
    def compare(a, b):
        if a + b > b + a:
            return -1
        return 1 if a + b < b + a else 0

    words = sorted(map(str, nums), key=cmp_to_key(compare))
    return '0' if words[0] == '0' else ''.join(words)
```

```cpp
string largestNumber(vector<int>& nums) {
    vector<string> words;
    for (int x : nums) words.push_back(to_string(x));
    sort(words.begin(), words.end(), [](const string& a, const string& b) {
        return a + b > b + a;
    });
    if (words[0] == "0") return "0";
    string out;
    for (auto& w : words) out += w;
    return out;
}
```

## Walk through an example

Take `[3, 30, 34]`.
1. 3 and 30: "330" is larger than "303", so 3 comes before 30.
1. 3 and 34: "343" is larger than "334", so 34 comes before 3.
1. 30 and 34: "3430" is larger than "3034", so 34 comes before 30.
1. The order is 34, 3, 30. The result is `34330`.

## Why it works, and what it costs

Sorting makes O(n log n) comparisons, and each one joins two short strings. The memory is O(n) for the strings. The rule never contradicts itself: if a should come before b, and b before c, then a also comes before c. That is what a sort function needs.

## What stays true at every step

The rule "a before b if a+b > b+a" does not contradict itself: if a comes before b and b before c, then a also comes before c. So sorting is allowed. If two neighbours stood in the wrong order, swapping them would make the number larger.

## Common mistakes

- Returning "000" for `[0, 0, 0]`. The correct answer is "0".
- Comparing the values and not the joined texts.
- In JavaScript, returning only true or false from the comparison. The sort function expects a negative number, 0 or a positive number.

## An input that breaks a tempting shortcut

`nums = [3,30]`. Sorted as text in falling order, you get "303". The right answer is **"330"**. And [0, 0] must give "0" and not "00".

## What the interviewer asks next

- **Why may you sort by “ab before ba”?** This comparison is transitive. Mention it, because sorting needs it.
- **The smallest number?** Turn it around, and take care that no zero stands in front.

## Remember this

If you do not know which of two items comes first, build both results and compare them.

## Similar problems to practise

- [Custom Sort String](https://leetcode.com/problems/custom-sort-string/) (medium). The order is handed to you, so sort by rank.
- [Reorder Data in Log Files](https://leetcode.com/problems/reorder-data-in-log-files/) (medium). A comparator with tie-breaks.
- [Sort Characters By Frequency](https://leetcode.com/problems/sort-characters-by-frequency/) (medium). Sort by count.
- [Queue Reconstruction by Height](https://leetcode.com/problems/queue-reconstruction-by-height/) (medium). Pick the right sort order, then insert greedily.
