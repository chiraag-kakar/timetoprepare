## The problem

One move takes the first letter of `s` and puts it at the end. Return `true` if some number of moves turns `s` into `goal`.

## Examples

### Example 1

[[example 1]]

After two moves.

### Example 2

[[example 2]]

The letters are the same, but the order is not.

## Limits

- 1 ≤ s.length, goal.length ≤ 10,000

[[try-first]]

## Understand it first

Write the letters in a circle. A rotation only changes where you begin to read. If you write the text twice in a row, you can begin anywhere and still read the whole circle.

## The limit that decides

No tricks here. The interviewer waits for the search function, and then asks how it works inside.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Make all n rotations and compare each.

```py
def rotateString(s, goal):
    return any(s[i:] + s[:i] == goal for i in range(len(s)))
```

## The best way: the key idea

[[cost O(n) | O(n)]]

`s + s` contains every rotation of `s` and nothing else of the same length. So check the length and search for `goal`.

## The solution, step by step

1. Different lengths: false.
1. Search `goal` in `s + s`.

## The full code

```js
function rotateString(s, goal) {
  return s.length === goal.length && (s + s).includes(goal);
}
```

```py
def rotateString(s, goal):
    return len(s) == len(goal) and goal in s + s
```

```cpp
bool rotateString(string s, string goal) {
    return s.size() == goal.size() && (s + s).find(goal) != string::npos;
}
```

## Walk through an example

`abcde` twice is `abcdeabcde`. `cdeab` begins at position 2: true.

## Why it works, and what it costs

One search in a text of length 2n.

## What stays true at every step

The part of length n at position k in `s + s` is the rotation by k.

## Common mistakes

- Forgetting the lengths. `a` is inside `aaaa`, but it is no rotation of `aa`.
- Only comparing which letters appear.

## An input that breaks a tempting shortcut

`s = "aa"`, `goal = "a"`. Without the check of the length you return true. The right answer is **false**.

## What the interviewer asks next

- **By how many moves?** The position of the hit.
- **The smallest rotation in the alphabet?** Booth’s algorithm finds it in O(n).

## Remember this

Circle: write it twice.

## Similar problems to practise

- [Repeated Substring Pattern](/problems/repeated-substring-pattern) (easy). A text that is its own rotation.
- [Rotate Array](/problems/rotate-array) (medium). Do it, and with constant memory.
