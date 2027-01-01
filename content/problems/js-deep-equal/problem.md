## The problem

Write `deepEqual(a, b)`. Simple values are equal if they are identical, and `NaN` equals `NaN`. Objects are equal if they have the same keys with equal values, in any order. Lists must have the same order. A list never equals an object. Dates are compared by time.

## Examples

### Example 1

`{a: 1, b: 2}` and `{b: 2, a: 1}` are equal. The order of the keys does not count.

### Example 2

`{a: 1}` and `{a: 1, b: undefined}` are not equal. One has a key more.

[[try-first]]

## Understand it first

Two suitcases are equal if each thing in one is also in the other, and nothing is left over. Check the number first, then thing by thing.

## The limit that decides

“In any order” rules out comparing texts.

## Start simple: brute force

[[cost O(n), with wrong results]]

Comparing the JSON texts is tempting. But the order of the keys changes the text, `undefined` disappears, and `NaN` becomes `null`.

```js
function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}
```

## The best way: the key idea

[[cost O(n) | O(depth)]]

Work from cheap to expensive: identical? Both objects? The same kind? The same number of keys? Then compare each value with the same function.

## The solution, step by step

1. `Object.is` handles simple values and NaN.
1. One is no object, or null: not equal.
1. List against object: not equal.
1. Dates: compare the time.
1. The same number of keys, and each key exists in b with an equal value.

## The full code

```js
function deepEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (a instanceof Date || b instanceof Date)
    return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every(k => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}
```

## Walk through an example

`{a: undefined}` and `{b: 1}`. Both have one key. Is `a` in b? No: false. Without this question you would compare undefined with undefined and continue.

## Why it works, and what it costs

It stops at the first difference. At worst it visits everything once.

## What stays true at every step

All keys that were checked so far have equal values.

## Common mistakes

- Checking only the keys of a. b can have more.
- `b[k] !== undefined` in place of “has the key”.
- Objects that contain themselves: remember the pairs that you are comparing.

## An input that breaks a tempting shortcut

`{a: undefined}` and `{b: undefined}`. If you only compare values, both are undefined and you say true. The right answer is **false**.

## What the interviewer asks next

- **Why does React not do this?** It costs time for each render. A comparison of the references is one step. This is why data should be replaced and not changed.
- **Maps and sets?** A Map: the same keys with equal values. A Set of objects is hard: you must search a partner for each.

## Remember this

Same number of keys, each key there, each value equal.

## Similar problems to practise

- [Deep clone](/problems/js-deep-clone) (medium). Walk and copy.
- [Same Tree](/problems/same-tree) (easy). The same walk over two trees.
