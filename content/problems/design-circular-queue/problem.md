## The problem

Design a queue with a **fixed** capacity `k`. Use a circular layout: when the end of the storage is reached, the queue continues at the beginning, where places may have become free.

Create a class `MyCircularQueue` with:

- `MyCircularQueue(k)` sets the capacity to k.
- `enQueue(value)` adds a value at the back. Returns true if it worked, and false if the queue is full.
- `deQueue()` removes the value at the front. Returns true if it worked, and false if the queue is empty.
- `Front()` returns the value at the front, or `-1` if the queue is empty.
- `Rear()` returns the value at the back, or `-1` if the queue is empty.
- `isEmpty()` and `isFull()` answer with true or false.

You may not use a ready-made queue from your language.

## Examples

### Example 1

[[example 1]]

Three values fit, the fourth is refused. After one value is removed from the front, 4 fits, and it takes the place that has become free. The rear is then 4 and the front is 2.

### Example 2

[[example 2]]

The queue is empty, so Front gives -1 and removing returns false.

## Limits

- 1 ≤ k ≤ 1000
- 0 ≤ value ≤ 1000
- at most 3,000 calls

[[try-first]]

## Understand it first

Imagine a round table with k chairs. New guests sit down behind the last guest, and guests leave at the front. Nobody has to move to another chair. When you come to the last chair, the next one is chair 0 again. "The next chair in a circle" is calculated with the remainder: `(i + 1) % k`.

## The limit that decides

The size k is fixed, so an array of k places is enough.

## Start simple: brute force

[[cost O(n) remove | O(k)]]

Use an ordinary array and remove the front element by moving all the others one place forward. Adding is quick, but each removal takes O(k) steps.

```js
class MyCircularQueue {
  constructor(k) { this.k = k; this.items = []; }
  enQueue(value) {
    if (this.isFull()) return false;
    this.items.push(value);
    return true;
  }
  deQueue() {
    if (this.isEmpty()) return false;
    this.items.shift();
    return true;
  }
  Front() { return this.items[0] ?? -1; }
  Rear() { return this.items[this.items.length - 1] ?? -1; }
  isEmpty() { return this.items.length === 0; }
  isFull() { return this.items.length === this.k; }
}
```

## A better way

[[cost O(1) | O(k)]]

Use a linked list with a pointer to the first and the last node, and count the nodes. All operations are O(1). It works well, but it creates a new object for every element, although you know the maximum size from the beginning.

```js
class MyCircularQueue {
  constructor(k) { this.k = k; this.count = 0; this.head = this.tail = null; }
  enQueue(value) {
    if (this.isFull()) return false;
    const node = { value, next: null };
    if (this.isEmpty()) this.head = node;
    else this.tail.next = node;
    this.tail = node;
    this.count++;
    return true;
  }
  deQueue() {
    if (this.isEmpty()) return false;
    this.head = this.head.next;
    this.count--;
    return true;
  }
  Front() { return this.isEmpty() ? -1 : this.head.value; }
  Rear() { return this.isEmpty() ? -1 : this.tail.value; }
  isEmpty() { return this.count === 0; }
  isFull() { return this.count === this.k; }
}
```

## The best way: the key idea

[[cost O(1) | O(k)]]

Create one array of size k and remember two numbers: `head`, the index of the front element, and `count`, how many elements there are. Everything else follows from these. The next free place is `(head + count) % k`. The last element is at `(head + count - 1) % k`. Removing means moving head one step and lowering the count. No element is ever moved.

## The solution, step by step

1. Constructor: an array of size k, head = 0, count = 0.
1. enQueue: if count = k, return false. Otherwise write to (head + count) % k and raise the count.
1. deQueue: if count = 0, return false. Otherwise head = (head + 1) % k and lower the count.
1. Front: the element at head. Rear: the element at (head + count - 1) % k. Both give -1 when count = 0.

## The full code

```js
class MyCircularQueue {
  constructor(k) {
    this.ring = new Array(k);
    this.head = 0;
    this.count = 0;
  }
  enQueue(value) {
    if (this.isFull()) return false;
    this.ring[(this.head + this.count) % this.ring.length] = value;
    this.count++;
    return true;
  }
  deQueue() {
    if (this.isEmpty()) return false;
    this.head = (this.head + 1) % this.ring.length;
    this.count--;
    return true;
  }
  Front() {
    return this.isEmpty() ? -1 : this.ring[this.head];
  }
  Rear() {
    return this.isEmpty() ? -1 : this.ring[(this.head + this.count - 1) % this.ring.length];
  }
  isEmpty() {
    return this.count === 0;
  }
  isFull() {
    return this.count === this.ring.length;
  }
}
```

```py
class MyCircularQueue:
    def __init__(self, k):
        self.ring = [0] * k
        self.head = 0
        self.count = 0

    def enQueue(self, value):
        if self.isFull():
            return False
        self.ring[(self.head + self.count) % len(self.ring)] = value
        self.count += 1
        return True

    def deQueue(self):
        if self.isEmpty():
            return False
        self.head = (self.head + 1) % len(self.ring)
        self.count -= 1
        return True

    def Front(self):
        return -1 if self.isEmpty() else self.ring[self.head]

    def Rear(self):
        return -1 if self.isEmpty() else self.ring[(self.head + self.count - 1) % len(self.ring)]

    def isEmpty(self):
        return self.count == 0

    def isFull(self):
        return self.count == len(self.ring)
```

```cpp
class MyCircularQueue {
    vector<int> ring;
    int head = 0, count = 0;
public:
    MyCircularQueue(int k) : ring(k) {}
    bool enQueue(int value) {
        if (isFull()) return false;
        ring[(head + count++) % ring.size()] = value;
        return true;
    }
    bool deQueue() {
        if (isEmpty()) return false;
        head = (head + 1) % ring.size();
        count--;
        return true;
    }
    int Front() { return isEmpty() ? -1 : ring[head]; }
    int Rear() { return isEmpty() ? -1 : ring[(head + count - 1) % ring.size()]; }
    bool isEmpty() { return count == 0; }
    bool isFull() { return count == (int)ring.size(); }
};
```

## Walk through an example

Take k = 3 and add 1, 2, 3.
1. The array is [1, 2, 3], head 0, count 3.
1. Adding 4 fails, because count = k.
1. deQueue: head becomes 1, count 2. The 1 is still in the array, but it no longer counts.
1. Adding 4: the place is (1 + 2) % 3 = 0. The array is [4, 2, 3], count 3.
1. Front is at index 1: 2. Rear is at (1 + 3 - 1) % 3 = 0: 4.

## Why it works, and what it costs

Every operation is a small calculation and one access to the array: O(1). The memory is O(k), reserved once at the start. This design is used in keyboards, audio players and network cards, where data arrives and leaves all the time.

## What stays true at every step

The elements stand from the head on, `count` places long, and jump from the end of the array to the beginning. Head and count together say everything. The tail is calculated and can never contradict them.

## Common mistakes

- Storing only head and tail positions. When both are equal, you cannot tell whether the queue is empty or full. The count answers that.
- Forgetting the remainder, so that the index runs out of the array.

## An input that breaks a tempting shortcut

Size 1: `enQueue(1)`, `isEmpty()`. If you store only head and tail, both are at the same place when it is empty **and** when it is full. The right answer is **false**. So store the count, or leave one place free.

## What the interviewer asks next

- **How do you tell full from empty?** Keep the count. Or leave one place unused.
- **Two threads?** With one writer and one reader it works without locks, if each changes only its own index.

## Remember this

A ring needs only a start, a count and the remainder operator.

## Similar problems to practise

- [Design Circular Deque](https://leetcode.com/problems/design-circular-deque/) (medium). Add and remove at both ends.
- [Moving Average from Data Stream](https://leetcode.com/problems/moving-average-from-data-stream/) (easy). The ring as the last k values.
- [Implement Queue using Stacks](/problems/implement-queue-using-stacks) (easy). A queue with no fixed size.
- [Design Hit Counter](https://leetcode.com/problems/design-hit-counter/) (medium). A ring of 300 seconds.
