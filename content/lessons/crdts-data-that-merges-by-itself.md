---
tags: ["G-counter", "OR-set", "sequence CRDT", "tombstone", "strong eventual consistency"]
sources: [["crdt.tech", "https://crdt.tech/"]]
---

Two people edit the same note, both without internet. Later both go online again. How do the changes come together without a conflict? **CRDTs** are data types that are built so that merging always works, and everybody gets the same result.

## The basic condition
Merging must give the same result no matter in which **order** it happens, how it is **grouped**, or whether something arrives **twice**. "Take the larger number" fulfils this. "Add" does not: whoever receives the same message twice would count twice.

## Three examples
**Counter (G-counter)**: each device has its **own** field and may only raise this one. The value is the sum. Merging: take the larger value for each field. For counting down, take a second counter for the minus.

**Set (OR-set)**: each addition gets a unique mark. Removing deletes only the marks that you have **seen**. If A removes the milk while B adds milk again, the new mark survives, and milk stays on the list.

**Text**: each character gets its own identity and remembers which character it was written after. Deleted characters stay as invisible marks, because others may still refer to them.

## Interview questions
**Design a counter that several regions can increase while they are disconnected.** Each region has its own field: {India: 5, Europe: 3}. India raises only its own field. When they exchange their state, the larger value counts for each field. The total is 8. Why is one common number not enough? If both say 5, you do not know whether they are the same 5 steps or 10 different ones.

**What is the difference between CRDT and operational transformation (OT)?** OT, as in Google Docs, **converts** an operation: "insert at position 5" becomes "position 6", because somebody inserted something before it. Usually a server determines the order. It needs little additional data but complicated rules. CRDTs need no central server and work well offline, but carry more additional data.

**What does a CRDT cost compared with a normal value?** Memory for fields per device, marks and deleted elements. Good libraries pack this tightly and clean up when everybody has seen a change.

**What can a CRDT not do?** It guarantees that all copies are **equal**, not that the result makes **sense**. The rule "the balance must never fall below 0" cannot be kept in this way: two regions can both withdraw the last money. Solution: give each region a part of the budget in advance, or coordinate for this one action.
