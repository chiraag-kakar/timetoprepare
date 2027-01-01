## The problem

Write `flatten(list, depth)`. It returns a new list in which nested lists are replaced by their contents, at most `depth` levels deep. Without `depth`, everything is flattened. The original does not change. Do not use `flat`.

## Examples

### Example 1

`[1, [2, [3, [4]]]]` becomes `[1, 2, 3, 4]`.

### Example 2

With the depth 1 only the outer brackets go: `[1, 2, [3, [4]]]`.

[[try-first]]

## Understand it first

Boxes in boxes. Open a box: what is no box goes on the table. What is a box gets opened, as long as you may go deeper.

## The limit that decides

The depth turns a one-liner into a small design question.

## Start simple: brute force

[[cost O(n · depth) | O(n)]]

Join the first level with `concat`, and repeat. Each round copies everything, and `concat(...out)` fails with very many values, because they all become arguments of one call.

```js
function flatten(list, depth = Infinity) {
  let out = list;
  while (depth-- > 0 && out.some(Array.isArray)) out = [].concat(...out);
  return out.slice();
}
```

## The best way: the key idea

[[cost O(n) | O(depth)]]

One result list, and one function that walks through a list and knows how many levels it may still open.

## The solution, step by step

1. For each item: a list, and levels left? Go into it with one less.
1. Otherwise add it to the result.

## The full code

```js
function flatten(list, depth = Infinity) {
  const out = [];
  const go = (items, left) => {
    for (const x of items)
      if (Array.isArray(x) && left > 0) go(x, left - 1);
      else out.push(x);
  };
  go(list, depth);
  return out;
}
```

## Walk through an example

`[1, [2, [3]]]` with depth 1.
1. 1: add.
1. [2, [3]]: open, 0 levels left.
1. 2: add. [3]: no level left, add it as a list.
1. `[1, 2, [3]]`.

## Why it works, and what it costs

Each value is touched once for itself.

## What stays true at every step

`out` holds all values to the left of the current place, in their order.

## Common mistakes

- `out = out.concat(…)` in each call. This copies the result again and again: O(n²).
- Returning the original for depth 0. It should be a new list.
- Dropping `null` or 0 with `if (x)`.

## An input that breaks a tempting shortcut

`[[], 0, null]`. A test like `if (x.length)` fails on null and drops 0. The right answer is **[0, null]**.

## What the interviewer asks next

- **Without recursion?** A stack of pairs (item, depth), worked off from the back.
- **Flatten an object to `a.b.c` keys?** The same walk, with the path in place of the depth.

## Remember this

One result, and a counter for the depth.

## Similar problems to practise

- [Deep clone](/problems/js-deep-clone) (medium). Walk through every kind of value.
- [Flatten Nested List Iterator](https://leetcode.com/problems/flatten-nested-list-iterator/) (medium). One value at a time.
