## The problem

Child i is happy with a cookie of at least the size `g[i]`. Cookie j has the size `s[j]`. Each child gets at most one cookie. Return the largest number of happy children.

## Examples

### Example 1

[[example 1]]

Both cookies have the size 1. Only one child is happy with that.

### Example 2

[[example 2]]

Both children get a cookie.

## Limits

- 1 ≤ g.length ≤ 30,000
- 0 ≤ s.length ≤ 30,000
- One cookie per child

[[try-first]]

## Understand it first

A large cookie is valuable. Do not waste it on a child who would be happy with a small one.

## The limit that decides

30,000 children and cookies: n · m is 900 million. Sorting is the way.

## Start simple: brute force

[[cost O(n · m) | O(n)]]

For each cookie, search among all children who are left.

```py
def findContentChildren(g, s):
    left, happy = list(g), 0
    for size in s:
        fits = [x for x in left if x <= size]
        if fits:
            left.remove(max(fits))
            happy += 1
    return happy
```

## The best way: the key idea

[[cost O(n log n + m log m) | O(1)]]

Sort both. Take the cookies from small to large. Give each to the least greedy child without a cookie, if it is enough. If it is not, it is enough for nobody, and you put it aside.

## The solution, step by step

1. Sort the children and the cookies.
1. For each cookie: if it is enough for the current child, go to the next child.
1. Return the number of children served.

## The full code

```js
function findContentChildren(g, s) {
  g.sort((a, b) => a - b);
  s.sort((a, b) => a - b);
  let child = 0;
  for (const size of s) if (child < g.length && size >= g[child]) child++;
  return child;
}
```

```py
def findContentChildren(g, s):
    g.sort()
    child = 0
    for size in sorted(s):
        if child < len(g) and size >= g[child]:
            child += 1
    return child
```

```cpp
int findContentChildren(vector<int>& g, vector<int>& s) {
    sort(g.begin(), g.end());
    sort(s.begin(), s.end());
    size_t child = 0;
    for (int size : s) if (child < g.size() && size >= g[child]) child++;
    return child;
}
```

## Walk through an example

Children 1, 2, 3, cookies 1, 1. The first cookie goes to child 1. The second is too small for 2. Result: 1.

## Why it works, and what it costs

The sorting decides the time. Why it is right: take any best solution and give the least greedy child the smallest cookie that is enough. The solution does not get worse. This is called an **exchange argument**.

## What stays true at every step

After each cookie, as many children are happy as is possible with the cookies so far.

## Common mistakes

- Sorting only one of the lists.
- Going to the next child although the cookie was too small.

## An input that breaks a tempting shortcut

`g = [1, 2]`, `s = [2, 1]`. Without sorting, the 2 goes to child 1, and the 1 is not enough for child 2: result 1. The right answer is **2**.

## What the interviewer asks next

- **Prove it.** Say the exchange argument in two sentences. This is what the question is for.
- **Each child pays a different price?** Then greedy by size is wrong. It becomes an assignment problem.

## Remember this

Smallest that is enough, for the smallest wish.

## Similar problems to practise

- [Boats to Save People](https://leetcode.com/problems/boats-to-save-people/) (medium). Pair the heaviest with the lightest.
- [Two City Scheduling](https://leetcode.com/problems/two-city-scheduling/) (medium). Sort by the difference.
- [Non-overlapping Intervals](/problems/non-overlapping-intervals) (medium). Greedy by the earliest end.
