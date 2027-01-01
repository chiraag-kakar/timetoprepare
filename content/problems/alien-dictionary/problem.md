## The problem

A foreign language uses the lowercase English letters, but in an **unknown order**. You are given a list `words` from the dictionary of this language. The words are sorted according to the order of this language.

Return a string that contains **each letter that appears** in the words exactly once, in an order that fits the list. If several orders fit, you may return any of them. If no order fits, because the list contradicts itself, return an empty string.

## Examples

### Example 1

[[example 1]]

From the list you learn: t before f, w before e, r before t, and e before r. Together this gives w, e, r, t, f.

### Example 2

[[example 2]]

z stands before x.

## Limits

- 1 ≤ words.length ≤ 100
- 1 ≤ words[i].length ≤ 100

[[try-first]]

## Understand it first

How is a dictionary sorted? You compare two words letter by letter, and the **first different letter** decides. All letters after it say nothing. So each pair of neighbouring words gives you at most one fact: "this letter comes before that one." From these facts you must build one order. You already know this problem: it is the plan of the courses, with letters in place of courses.

## The limit that decides

Only neighbouring words give information. Comparing all pairs adds nothing.

## Start simple: brute force

[[cost O(k!·total) | O(k)]]

Try all orders of the letters and check for each one whether the list is sorted. With 26 letters this is hopeless.

```js
function alienOrder(words) {
  const letters = [...new Set(words.join(''))];
  const sorted = order => words.every((w, i) => {
    if (!i) return true;
    const key = t => [...t].map(ch => String.fromCharCode(65 + order.indexOf(ch))).join('');
    return key(words[i - 1]) <= key(w);
  });
  const go = (order, rest) => {
    if (!rest.length) return sorted(order) ? order : '';
    for (const ch of rest) {
      const found = go(order + ch, rest.filter(x => x !== ch));
      if (found) return found;
    }
    return '';
  };
  return go('', letters);
}
```

## The best way: the key idea

[[cost O(total letters) | O(k²)]]

Two steps. First, collect the facts: compare each word with the next one, find the first difference, and draw an arrow from the first letter to the second. Then sort topologically with Kahn's method: always take a letter that waits for no other. If letters are left over, the facts form a circle.

## The solution, step by step

1. Enter all letters that appear, each with 0 open requirements.
1. For each pair of neighbouring words, find the first place where they differ.
1. If there is no such place, and the first word is longer, return "". A word can never stand after a longer word that begins with it.
1. Otherwise add the arrow, if it does not exist yet, and raise the number of the second letter.
1. Start with all letters that have 0, and process them as in "Course Schedule II".
1. If all letters are in the order, return it. Otherwise return "".

## The full code

```js
function alienOrder(words) {
  const next = new Map(), waitingFor = new Map();
  for (const ch of words.join('')) {
    next.set(ch, new Set());
    waitingFor.set(ch, 0);
  }
  for (let i = 1; i < words.length; i++) {
    const a = words[i - 1], b = words[i];
    let j = 0;
    while (j < a.length && j < b.length && a[j] === b[j]) j++;
    if (j === b.length && a.length > b.length) return ''; // "abc" before "ab"
    if (j < a.length && j < b.length && !next.get(a[j]).has(b[j])) {
      next.get(a[j]).add(b[j]);
      waitingFor.set(b[j], waitingFor.get(b[j]) + 1);
    }
  }
  const order = [...waitingFor.keys()].filter(ch => waitingFor.get(ch) === 0);
  for (const ch of order)
    for (const x of next.get(ch)) {
      waitingFor.set(x, waitingFor.get(x) - 1);
      if (waitingFor.get(x) === 0) order.push(x);
    }
  return order.length === next.size ? order.join('') : '';
}
```

```py
from collections import deque

def alienOrder(words):
    following = {ch: set() for word in words for ch in word}
    waiting_for = {ch: 0 for ch in following}
    for a, b in zip(words, words[1:]):
        for x, y in zip(a, b):
            if x != y:
                if y not in following[x]:
                    following[x].add(y)
                    waiting_for[y] += 1
                break
        else:  # no difference found
            if len(a) > len(b):
                return ''  # "abc" before "ab"
    q = deque(ch for ch in following if waiting_for[ch] == 0)
    order = []
    while q:
        ch = q.popleft()
        order.append(ch)
        for x in following[ch]:
            waiting_for[x] -= 1
            if waiting_for[x] == 0:
                q.append(x)
    return ''.join(order) if len(order) == len(following) else ''
```

```cpp
string alienOrder(vector<string>& words) {
    map<char, set<char>> next;
    map<char, int> waitingFor;
    for (auto& word : words) for (char ch : word) waitingFor[ch] = 0;
    for (int i = 1; i < (int)words.size(); i++) {
        string &a = words[i - 1], &b = words[i];
        int j = 0, n = min(a.size(), b.size());
        while (j < n && a[j] == b[j]) j++;
        if (j == n) {
            if (a.size() > b.size()) return ""; // "abc" before "ab"
        } else if (next[a[j]].insert(b[j]).second) waitingFor[b[j]]++;
    }
    string order;
    for (auto& [ch, count] : waitingFor) if (count == 0) order += ch;
    for (int i = 0; i < (int)order.size(); i++)
        for (char x : next[order[i]]) if (--waitingFor[x] == 0) order += x;
    return order.size() == waitingFor.size() ? order : "";
}
```

## Walk through an example

Take "wrt", "wrf", "er", "ett", "rftt".
1. wrt / wrf: t before f. wrf / er: w before e. er / ett: r before t. ett / rftt: e before r.
1. Only w waits for nothing. Take w, then e is free, then r, then t, then f.
1. The result is "wertf".

## Why it works, and what it costs

Each letter is read a fixed number of times: O(total letters). The arrows need at most 26 · 26 entries, so the memory is small.

## What stays true at every step

From two neighbouring words, you learn exactly **one** rule: from the first letter at which they differ. Everything after it says nothing. Words that are not neighbours bring nothing new, because their rule follows from the ones between them.

## Common mistakes

- Taking more than one fact from a pair, for example also from the letters after the first difference.
- Forgetting the special case "abc" before "ab".
- Counting the same arrow twice. The number would then never fall to 0.
- Leaving out letters about which nothing is known.

## An input that breaks a tempting shortcut

`words = ["abc","ab"]`. The longer word stands before its own beginning. No alphabet allows this, so the right answer is **""**, the empty text. Whoever only compares letters finds no difference here and returns some order.

## What the interviewer asks next

- **Is the order unique?** Only if there is never more than one letter free at the same time.
- **“abc” stands before “ab”?** That contradicts itself. Return an empty text.

## Remember this

Neighbouring words give arrows, arrows give a topological sort.

## Similar problems to practise

- [Verifying an Alien Dictionary](https://leetcode.com/problems/verifying-an-alien-dictionary/) (easy). The order is given; just check it.
- [Course Schedule II](/problems/course-schedule-ii) (medium). The same without building the edges.
- [Sort Items by Groups Respecting Dependencies](https://leetcode.com/problems/sort-items-by-groups-respecting-dependencies/) (hard). Two topological sorts, groups and items.
- [Longest Path With Different Adjacent Characters](https://leetcode.com/problems/longest-path-with-different-adjacent-characters/) (hard). Longest path on a tree with a condition.
