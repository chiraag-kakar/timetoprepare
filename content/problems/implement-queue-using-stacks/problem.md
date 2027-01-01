## The problem

A queue works like a line of people: the first one to arrive is the first one to leave. A stack works the other way round: the last one in is the first one out.

Build a queue, using **only two stacks** to store the data. Create a class `MyQueue` with:

- `push(x)` adds x to the back of the queue.
- `pop()` removes the element at the front and returns it.
- `peek()` returns the element at the front without removing it.
- `empty()` returns true if the queue has no elements.

You may only use the normal stack operations: push on top, take from the top, look at the top, ask for the size. `pop` and `peek` are only called when the queue is not empty.

## Examples

### Example 1

[[example 1]]

1 went in first, so peek and pop both give 1. Then 3 is added at the back. The next pops give 2 and 3, and the queue is empty.

## Limits

- 1 ≤ x ≤ 9
- at most 100 calls
- pop and peek are only called on a queue that is not empty

[[try-first]]

## Understand it first

If you pour a stack of plates into a second stack, one plate at a time, the order is turned around. The plate that was at the bottom is now on top. That is exactly the oldest element, the one a queue must give out next. Two reversals give the original order.

## The limit that decides

pop and peek are only called when something is there, so no error case is needed.

## Start simple: brute force

[[cost O(n) push | O(n)]]

At each push, pour everything into the second stack, put the new element at the bottom, and pour everything back. The oldest element is then always on top. It is correct, but every push moves all elements: O(n).

```js
class MyQueue {
  constructor() { this.main = []; }
  push(x) {
    const side = [];
    while (this.main.length) side.push(this.main.pop());
    this.main.push(x);
    while (side.length) this.main.push(side.pop());
  }
  pop() { return this.main.pop(); }
  peek() { return this.main[this.main.length - 1]; }
  empty() { return this.main.length === 0; }
}
```

## The best way: the key idea

[[cost O(1) average | O(n)]]

Give each stack one job. New elements go into the `inbox`. Elements leave from the `outbox`. When you need the front and the outbox is empty, pour the **entire** inbox into the outbox once. The oldest elements are then on top, and you can take several of them without pouring again.

## The solution, step by step

1. push(x): push x onto the inbox.
1. For pop and peek, first check the outbox. If it is empty, move all elements from the inbox to the outbox, one by one.
1. pop(): take the top of the outbox. peek(): look at the top of the outbox.
1. empty(): true if both stacks are empty.

## The full code

```js
class MyQueue {
  constructor() {
    this.inbox = [];
    this.outbox = [];
  }
  push(x) {
    this.inbox.push(x);
  }
  pour() { // only when the outbox is empty
    if (!this.outbox.length) while (this.inbox.length) this.outbox.push(this.inbox.pop());
  }
  pop() {
    this.pour();
    return this.outbox.pop();
  }
  peek() {
    this.pour();
    return this.outbox[this.outbox.length - 1];
  }
  empty() {
    return !this.inbox.length && !this.outbox.length;
  }
}
```

```py
class MyQueue:
    def __init__(self):
        self.inbox = []
        self.outbox = []

    def push(self, x):
        self.inbox.append(x)

    def _pour(self):  # only when the outbox is empty
        if not self.outbox:
            while self.inbox:
                self.outbox.append(self.inbox.pop())

    def pop(self):
        self._pour()
        return self.outbox.pop()

    def peek(self):
        self._pour()
        return self.outbox[-1]

    def empty(self):
        return not self.inbox and not self.outbox
```

```cpp
class MyQueue {
    stack<int> inbox, outbox;
    void pour() { // only when the outbox is empty
        if (!outbox.empty()) return;
        while (!inbox.empty()) {
            outbox.push(inbox.top());
            inbox.pop();
        }
    }
public:
    void push(int x) { inbox.push(x); }
    int pop() {
        pour();
        int x = outbox.top();
        outbox.pop();
        return x;
    }
    int peek() {
        pour();
        return outbox.top();
    }
    bool empty() { return inbox.empty() && outbox.empty(); }
};
```

## Walk through an example

Follow push(1), push(2), pop, push(3), pop, pop.
1. After two pushes: inbox [1, 2], outbox empty.
1. pop: the outbox is empty, so pour. The outbox is [2, 1] with 1 on top. Take 1.
1. push(3): inbox [3], outbox [2].
1. pop: the outbox is not empty, so do not pour. Take 2.
1. pop: the outbox is empty. Pour 3. Take 3. The order was 1, 2, 3.

## Why it works, and what it costs

One pour can take n steps, but it is rare. Follow a single element: it is pushed into the inbox once, moved once, and taken out once. So each element causes at most four small steps in its whole life, which is O(1) per operation **on average**. This is called amortised O(1). The memory is O(n).

## What stays true at every step

The outbox read from top to bottom, then the inbox from bottom to top: this is always the correct order. Each element is moved at most once, so all operations together cost at most a few steps per element.

## Common mistakes

- Pouring while the outbox still has elements. The newer ones would land on top of the older ones, and the order is destroyed.
- Checking only the inbox in empty(). Elements may be waiting in the outbox.

## An input that breaks a tempting shortcut

`push(1)`, `push(2)`, `pop()`, `push(3)`, `pop()`. If you pour although the outbox still holds something, 3 lies on top of 2 and comes out first. The right last answer is **2**. Pour only when the outbox is **empty**.

## What the interviewer asks next

- **Why O(1) on average?** Each value is moved exactly once from one stack to the other.
- **A stack from two queues?** Possible, but one of the two operations then costs O(n).

## Remember this

Pouring one stack into another reverses the order, so do it only when the outgoing side is empty.

## Similar problems to practise

- [Implement Stack using Queues](https://leetcode.com/problems/implement-stack-using-queues/) (easy). The other way round.
- [Design Circular Queue](/problems/design-circular-queue) (medium). A queue in a fixed array.
- [Number of Recent Calls](https://leetcode.com/problems/number-of-recent-calls/) (easy). A queue as a time window.
- [Design Front Middle Back Queue](https://leetcode.com/problems/design-front-middle-back-queue/) (medium). Two halves kept balanced.
