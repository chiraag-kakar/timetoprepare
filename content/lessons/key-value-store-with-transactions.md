---
tags: ["nested transaction", "tombstone", "TTL"]
sources: [["Java design patterns: memento", "https://java-design-patterns.com/patterns/memento/"]]
---

**The question.** Design an in-memory key-value store with `begin`, `commit` and `rollback`, also nested.

## Requirements
- `set`, `get`, `delete`.
- `begin` starts a transaction. `rollback` discards all changes since then, `commit` keeps them.
- Transactions can be nested.
- Undoing should only cost as much as was changed.

## How we get there
**Copy everything at `begin`**: undoing is easy, but with a million entries, you copy a million in order to change one.

**Layers**: imagine transparent sheets on an overhead projector. Each `begin` puts an empty sheet on top. You write only on the top one. When reading, you look from above: the first sheet with an entry counts. `rollback` takes the top sheet away. `commit` transfers its entries to the one below.

**A trap: deleting.** If you delete "a" in the top layer, you must not simply remove it there, because the old value would shine through from below. You have to write "a is deleted". This mark is called a **tombstone**.

## The classes
- **Layer**: a map with only the changed keys.
- **Store**: a stack of layers.

```classes
S (1,0) Store
L (1,1) Layer
E (2,1) Entry
S has L
L has E
```

## The complete code
[[class-design]]

## Walk through an example
- set(a, 1). Bottom layer: {a: 1}.
- begin. set(a, 2). Top: {a: 2}. get(a) = 2.
- begin. delete(a). Top: {a: deleted}. get(a) = nothing.
- rollback. The top layer is gone. get(a) = 2.
- commit. {a: 2} is moved to the bottom. get(a) = 2, no open transaction.

## What typically breaks, and a test for it
`begin`, `delete(a)`, `get(a)`. The inner layer has no entry for a, so you look further down and find the old value. The deletion seems to have been forgotten. This is what the tombstone is for. When committing, it must be handed on to the outer layer. Only at the very bottom may it disappear. A test that finds almost everything: random operations against a simple version that copies the entire map at each `begin`. 10,000 runs with 3 keys and up to 4 levels take a second.

## Interview questions
**What does it cost?** `set` and `delete`: O(1). `get`: as many steps as there are layers, so practically always very few. `rollback`: O(1). `commit`: as many as were changed in this layer.

**With 1,000 nested transactions, reading becomes slow. What is the alternative?** Always write directly into **one** map, but note the **old value** beforehand (**undo log**). Then `get` always takes one step. `rollback` goes through the notes backwards and restores. If nothing is rolled back, this is the better way.

**When deleting in the bottom layer, do you need the mark?** No. There is nothing below, so you can really delete it.

**Two users at the same time?** Simplest: one lock for the entire transaction, so one after the other. Better: each has its own layers. At commit, you check whether something they read has been changed by others in the meantime. If yes: cancel and repeat. This is optimistic concurrency.

**After a power failure?** With each commit, write the changes to a **log file** first and make sure that they are on the disk. When starting, play it back. From time to time, store a complete copy, so that the file stays short.

**Count how often a value occurs, `count(value)`, in O(1)?** Keep a second map from value to number, and treat its changes in the same way as the others.

## The same question at large scale
Hundreds of terabytes on 100 machines, always available.

```diagram
c (0,1) Clients
n (1,1) Any node
a (2,0) Copy A
b (2,1) Copy B
d (2,2) Copy C
l (3,1) On disk
g (1,2) Gossip
c -> n
n -> a
n -> b
n -> d
b -> l
g -> n
```

Each key lies on three machines. A write counts when two have it. The detailed answer is on the pages "Dynamo" and "Design a multi-tenant key-value service".
