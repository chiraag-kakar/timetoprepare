## The problem

Design a stack that can also tell you its smallest element at any time. Create a class `MinStack` with these operations:

- `push(val)` puts a value on top of the stack.
- `pop()` removes the value on top.
- `top()` returns the value on top without removing it.
- `getMin()` returns the smallest value that is currently in the stack.

**Every** operation must take O(1) time, so you may not search through the stack. `pop`, `top` and `getMin` are only called when the stack is not empty.

## Examples

### Example 1

[[example 1]]

After pushing -2, 0 and -3, the smallest is -3. After removing -3, the top is 0 and the smallest is -2 again.

### Example 2

[[example 2]]

Two equal values are pushed and one is removed. The other 1 is still there, so the minimum is 1.

## Limits

- -2^31 ≤ val ≤ 2^31 - 1
- pop, top and getMin are only called on a stack that is not empty
- at most 30,000 calls

[[try-first]]

## Understand it first

Keeping the minimum in one variable works as long as you only push. The trouble begins when the minimum is removed: what was the smallest value before it? You would have to search. But a stack has a helpful property: when you pop, it goes back to **exactly** the state it had before. So if you wrote down the minimum for each state, you never have to search.

## The limit that decides

All four operations must be O(1), so searching for the minimum is out.

## Start simple: brute force

[[cost O(n) getMin | O(n)]]

Use an ordinary stack and look at all elements when `getMin` is called. Push, pop and top take one step, but getMin takes O(n).

```js
class MinStack {
  constructor() { this.items = []; }
  push(val) { this.items.push(val); }
  pop() { this.items.pop(); }
  top() { return this.items[this.items.length - 1]; }
  getMin() { return Math.min(...this.items); }
}
```

## The best way: the key idea

[[cost O(1) all | O(n)]]

Store two things for each element: its value, and **the minimum of the stack at the moment it was pushed**. When you push a new value, its minimum is the smaller of the value itself and the minimum stored in the element below. When you pop, the element disappears together with its note, and the one below still holds the correct older minimum.

## The solution, step by step

1. The stack holds pairs [value, minimum so far].
1. push(val): if the stack is empty, the minimum is val. Otherwise it is the smaller of val and the current minimum. Push the pair.
1. pop(): remove the top pair.
1. top(): return the first part of the top pair.
1. getMin(): return the second part of the top pair.

## The full code

```js
class MinStack {
  constructor() {
    this.items = []; // [value, smallest so far]
  }
  push(val) {
    const low = this.items.length ? Math.min(val, this.getMin()) : val;
    this.items.push([val, low]);
  }
  pop() {
    this.items.pop();
  }
  top() {
    return this.items[this.items.length - 1][0];
  }
  getMin() {
    return this.items[this.items.length - 1][1];
  }
}
```

```py
class MinStack:
    def __init__(self):
        self.items = []  # (value, smallest so far)

    def push(self, val):
        low = min(val, self.getMin()) if self.items else val
        self.items.append((val, low))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def getMin(self):
        return self.items[-1][1]
```

```cpp
class MinStack {
    vector<pair<int, int>> items; // value, smallest so far
public:
    void push(int val) {
        int low = items.empty() ? val : min(val, getMin());
        items.push_back({val, low});
    }
    void pop() { items.pop_back(); }
    int top() { return items.back().first; }
    int getMin() { return items.back().second; }
};
```

## Walk through an example

Follow push(5), push(2), push(7), getMin, pop, pop, getMin.
1. push(5): [5, 5].
1. push(2): the smaller of 2 and 5 is 2, so [2, 2].
1. push(7): the smaller of 7 and 2 is 2, so [7, 2].
1. getMin: the top pair says 2.
1. pop removes 7, pop removes 2. The top pair is now [5, 5].
1. getMin: 5. The old minimum came back without a search.

## Why it works, and what it costs

Every operation touches only the top pair: O(1) time. The extra note for each of the n elements needs O(n) memory.

## What stays true at every step

Each entry carries the minimum of everything **up to itself**. This never changes, because below an entry nothing changes as long as it is there. So after removing, the old minimum is simply there again.

## Common mistakes

- Keeping the minimum in a single variable. After removing it you do not know the next one.
- If you use a second stack only for the minima: push a value there when it is smaller **or equal**. Otherwise, with two equal minima, one pop would remove the note too early.

## An input that breaks a tempting shortcut

`push(2)`, `push(1)`, `pop()`, `getMin()`. With a single variable for the minimum, 1 remains, although it has gone. The right answer is **2**. With a second stack: a **repeated** minimum must also be stored, otherwise the first `pop` deletes it too early.

## What the interviewer asks next

- **Less memory?** Store the minimum only when it changes, with its count.
- **The maximum as well?** A second helper stack.

## Remember this

Give each element a note about the state at its time, and going back costs nothing.

## Similar problems to practise

- [Max Stack](https://leetcode.com/problems/max-stack/) (hard). popMax needs an ordered structure or a heap with lazy deletion.
- [Implement Queue using Stacks](/problems/implement-queue-using-stacks) (easy). Two stacks, pouring one into the other only when needed.
- [Maximum Frequency Stack](https://leetcode.com/problems/maximum-frequency-stack/) (hard). One stack per frequency.
- [Design a Stack With Increment Operation](https://leetcode.com/problems/design-a-stack-with-increment-operation/) (medium). Store pending additions beside each item.
- [Design Circular Queue](/problems/design-circular-queue) (medium). Array with a moving head and a size.
