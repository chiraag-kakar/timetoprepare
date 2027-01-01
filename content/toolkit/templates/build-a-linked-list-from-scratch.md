---
title: "Build a linked list from scratch"
---

A dummy head and a pointer to the tail remove almost every special case.

```js
class LinkedList {
  constructor() {
    this.dummy = { value: null, next: null };
    this.tail = this.dummy;
  }
  addFront(value) {
    this.dummy.next = { value, next: this.dummy.next };
    if (this.tail === this.dummy) this.tail = this.dummy.next;
  }
  addBack(value) {
    this.tail = this.tail.next = { value, next: null };
  }
  remove(value) { // removes the first match
    let before = this.dummy;
    while (before.next && before.next.value !== value) before = before.next;
    if (!before.next) return false;
    if (before.next === this.tail) this.tail = before;
    before.next = before.next.next;
    return true;
  }
  toArray() {
    const out = [];
    for (let node = this.dummy.next; node; node = node.next) out.push(node.value);
    return out;
  }
}
```

```py
class Link:
    def __init__(self, value=None, next=None):
        self.value, self.next = value, next

class LinkedList:
    def __init__(self):
        self.dummy = Link()
        self.tail = self.dummy

    def addFront(self, value):
        self.dummy.next = Link(value, self.dummy.next)
        if self.tail is self.dummy:
            self.tail = self.dummy.next

    def addBack(self, value):
        self.tail.next = Link(value)
        self.tail = self.tail.next

    def remove(self, value):  # removes the first match
        before = self.dummy
        while before.next and before.next.value != value:
            before = before.next
        if not before.next:
            return False
        if before.next is self.tail:
            self.tail = before
        before.next = before.next.next
        return True

    def toArray(self):
        out, node = [], self.dummy.next
        while node:
            out.append(node.value)
            node = node.next
        return out
```

```cpp
class LinkedList {
    struct Link { int value; Link* next; };
    Link dummy{0, nullptr};
    Link* tail = &dummy;
public:
    void addFront(int value) {
        dummy.next = new Link{value, dummy.next};
        if (tail == &dummy) tail = dummy.next;
    }
    void addBack(int value) { tail = tail->next = new Link{value, nullptr}; }
    bool remove(int value) { // removes the first match
        Link* before = &dummy;
        while (before->next && before->next->value != value) before = before->next;
        if (!before->next) return false;
        Link* gone = before->next;
        if (gone == tail) tail = before;
        before->next = gone->next;
        delete gone;
        return true;
    }
    vector<int> toArray() {
        vector<int> out;
        for (Link* node = dummy.next; node; node = node->next) out.push_back(node->value);
        return out;
    }
};
```
