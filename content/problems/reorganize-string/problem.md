## The problem

Reorder the letters of `s` so that no two equal letters stand next to each other. Return any such text, or an empty text if it is impossible.

## Examples

### Example 1

[[example 1]]

`aba`. The two a are apart.

### Example 2

[[example 2]]

Three a need at least two other letters between them.

## Limits

- 1 ≤ s.length ≤ 500
- Only small letters
- Not possible: return an empty text

[[try-first]]

## Understand it first

The most frequent letter is the dangerous one. If it can be placed, all others are easy. With n places it fits at most on every second one.

## The limit that decides

The limit (n + 1) / 2 is the whole solution. Derive it aloud: k equal letters need k - 1 others between them.

## Start simple: brute force

[[cost O(n!) | O(n)]]

Try all orders. With 20 letters this is hopeless.

```py
def reorganizeString(s):
    count, out = Counter(s), ""
    if max(count.values()) > (len(s) + 1) // 2:
        return ""
    while len(out) < len(s):
        c = max((c for c in count if not out or c != out[-1]), key=lambda c: (count[c], c))
        out += c
        count[c] -= 1
    return out
```

## A better way

[[cost O(n log 26) | O(26)]]

Keep the letters in a heap by their number. Take the most frequent one that differs from the last. This is easy to explain, and it also works for longer distances.

## The best way: the key idea

[[cost O(n) | O(26)]]

Sort the letters by how often they appear. Fill the places 0, 2, 4, … first, then 1, 3, 5, …. Equal letters come in one block, so they are always two places apart.

## The solution, step by step

1. Count the letters.
1. If one appears more than (n + 1) / 2 times, return an empty text.
1. Begin with the most frequent letter and fill every second place.
1. At the end, go on with place 1.

## The full code

```js
function reorganizeString(s) {
  const count = {};
  for (const c of s) count[c] = (count[c] || 0) + 1;
  const letters = Object.keys(count).sort((a, b) => count[b] - count[a]);
  if (count[letters[0]] > Math.ceil(s.length / 2)) return '';
  const out = new Array(s.length);
  let at = 0;
  for (const c of letters)
    for (let k = 0; k < count[c]; k++) {
      if (at >= s.length) at = 1; // now the places between
      out[at] = c;
      at += 2;
    }
  return out.join('');
}
```

```py
def reorganizeString(s):
    count = Counter(s).most_common()
    if count[0][1] > (len(s) + 1) // 2:
        return ""
    row = [c for c, k in count for _ in range(k)]
    out = [""] * len(s)
    half = (len(s) + 1) // 2
    out[::2] = row[:half]
    out[1::2] = row[half:]  # now the places between
    return "".join(out)
```

```cpp
string reorganizeString(string s) {
    vector<pair<int, char>> count(26);
    for (int i = 0; i < 26; i++) count[i] = {0, 'a' + i};
    for (char c : s) count[c - 'a'].first++;
    sort(count.rbegin(), count.rend());
    if (count[0].first > ((int)s.size() + 1) / 2) return "";
    size_t at = 0;
    for (auto [k, c] : count)
        while (k-- > 0) {
            if (at >= s.size()) at = 1; // now the places between
            s[at] = c;
            at += 2;
        }
    return s;
}
```

## Walk through an example

Take `aabbb`, five places.
1. b has 3: places 0, 2, 4.
1. a has 2: places 1, 3.
1. `babab`.

## Why it works, and what it costs

Counting is O(n), and sorting at most 26 letters is a constant. Only the first letter can be so frequent that it goes around the end, and the check at the start rules this out.

## What stays true at every step

Two equal letters are always placed with a distance of two, except when a block moves from the even to the odd places. Then they are far apart.

## Common mistakes

- Starting with any letter in place of the most frequent one.
- Forgetting the odd length: with 5 places a letter may appear 3 times.

## An input that breaks a tempting shortcut

`"vvvlo"`. If you fill from left to right and only avoid the last letter, in the order of the alphabet, you get `lov` and then two v are left. A right answer is **vlvov**.

## What the interviewer asks next

- **At least k places between equal letters?** Use the heap, and let a used letter wait in a queue.
- **How do schedulers use this?** To spread the tasks of one customer.

## Remember this

The most frequent letter first, on every second place.

## Similar problems to practise

- [Task Scheduler](/problems/task-scheduler) (medium). The same most frequent letter decides, with a longer distance.
- [Rearrange String k Distance Apart](https://leetcode.com/problems/rearrange-string-k-distance-apart/) (hard). Equal letters need k places between them.
