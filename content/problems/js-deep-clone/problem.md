## The problem

Write `deepClone(value)`. It copies objects and lists with everything inside. After that, changing the copy never changes the original.

It must handle `Date`, `Map`, `Set`, `null`, and objects that contain themselves. If the same object appears twice, it must also be one object in the copy.

## Examples

### Example 1

Changing `copy.list[1].x` does not change the original.

### Example 2

`c.me = c`. The copy must point to itself, not to the original, and the program must not run forever.

[[try-first]]

## Understand it first

An object can point to other objects, and back. That is a graph. You already know how to copy a graph: remember for each original which copy belongs to it.

## The limit that decides

“Contains itself” rules out JSON and the simple recursion.

## Start simple: brute force

[[cost O(n), but loses data]]

`JSON.parse(JSON.stringify(x))` is often enough for plain data. But a date becomes text, a Map becomes `{}`, `undefined` disappears, and a circle throws an error.

```js
function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Simple values are returned as they are. For everything else make an empty copy of the right kind, **write it into the map at once**, and then fill it. If you meet the same original again, return its copy.

## The solution, step by step

1. Not an object, or null: return it.
1. Already in the map: return the copy.
1. Make an empty Date, Map, Set, list or object.
1. Put it into the map.
1. Copy the contents with the same function.

## The full code

```js
function deepClone(value, seen = new Map()) {
  if (typeof value !== 'object' || value === null) return value;
  if (seen.has(value)) return seen.get(value);
  if (value instanceof Date) return new Date(value.getTime());
  const copy = value instanceof Map ? new Map() : value instanceof Set ? new Set()
    : Array.isArray(value) ? [] : Object.create(Object.getPrototypeOf(value));
  seen.set(value, copy); // before going deeper
  if (value instanceof Map) value.forEach((v, k) => copy.set(deepClone(k, seen), deepClone(v, seen)));
  else if (value instanceof Set) value.forEach(v => copy.add(deepClone(v, seen)));
  else for (const key of Object.keys(value)) copy[key] = deepClone(value[key], seen);
  return copy;
}
```

## Walk through an example

`c = {name: "loop", me: c}`.
1. Make an empty copy and note c → copy.
1. `name`: a text, copied.
1. `me`: this is c. It is in the map, so take the copy. Finished.

## Why it works, and what it costs

Each object is copied once, each link is followed once.

## What stays true at every step

Every original that was met has exactly one copy in the map.

## Common mistakes

- Writing into the map only at the end. A circle then never stops.
- `typeof null` is `"object"`.
- `{...x}` copies only the first level.

## An input that breaks a tempting shortcut

`{p: s, q: s}`. Without the map you get two different copies of s. In the original, `p === q`. This must be **true** in the copy, too.

## What the interviewer asks next

- **In real code?** `structuredClone(x)`. It handles circles, dates, maps and sets, but not functions, and it loses the class of your own objects.
- **Very deep objects?** Use your own stack in place of recursion.

## Remember this

Copy, note, fill. In this order.

## Similar problems to practise

- [Deep equal](/problems/js-deep-equal) (medium). Walk through two objects at once.
- [Clone Graph](/problems/clone-graph) (medium). The same map from original to copy.
