---
tags: ["command pattern", "two stacks"]
sources: [["Java design patterns: command", "https://java-design-patterns.com/patterns/command/"], ["Java design patterns: memento", "https://java-design-patterns.com/patterns/memento/"]]
---

**The question.** Design a text editor with insert, delete, undo and redo.

## Requirements
- Insert text at a position, delete a number of characters.
- Undo and redo as many steps as desired.
- After undoing something and then typing something new, redo is no longer possible.

## How we get there
**Save the entire text before each change**: undoing is trivial. But with a text of 1 MB and 1,000 changes, you need 1 GB.

**Remember only the change.** "Inserted 'cat' at position 5." Its opposite: "delete 3 characters at position 5". This takes a few bytes.

Each change becomes an **object** with two methods: `do` and `undo`. This is the **command pattern**.

A deletion must remember **what** was there. Otherwise it has nothing to bring back.

## The classes
- **Change** (interface): `do(text)` and `undo(text)`.
- **Insert**: position and text.
- **Delete**: position, number, and the deleted text.
- **Editor**: the text and two stacks: **done** and **undone**.

```classes
E (1,0) Editor
B (0,0) Text
C (1,1) Change
I (0,2) Insert
D (2,2) Delete
E has B
E has C
I is C
D is C
C uses B
```

## The complete code
[[class-design]]

## Walk through an example
- insert(0, "cat"): "cat". done: [insert].
- insert(3, "s"): "cats". done: [insert, insert].
- delete(0, 1): "ats", remembers "c". done: 3 entries.
- undo: puts "c" at 0: "cats". It moves to undone.
- undo: "cat". undone: 2 entries.
- redo: "cats".
- insert(4, "!"): "cats!". undone is **emptied**.

Why empty it? The undone deletion was meant for a different text. Carrying it out now could affect the wrong place.

## What typically breaks, and a test for it
"Delete 3 characters from position 5", and undoing should bring them back. But the command has only stored the position and the length and not the **text**. So each command must remember what it destroyed. The second one: at the end of the text, only 2 characters were left. Undo inserts 2 and not 3. The third one: undo, then type something new. The list for "redo" must now be emptied, otherwise redo inserts something at a place that no longer exists. Test: random changes, undo everything, compare with the beginning.

## Interview questions
**Undo should take back a word, not a single letter.** When something new is inserted directly after the last insertion, and within a second, join it with the last change instead of creating a new one. With a space or a new line, begin a new one.

**"Replace all" with 200 places should be one single undo.** A change that contains a **list** of changes. `undo` goes through them **backwards**, because later changes have shifted the positions of earlier ones. This is a composite.

**A very long text. Inserting at the beginning moves everything. What do you do?** With a simple text, each insertion costs O(n). Three alternatives: a **gap buffer** (a gap in the memory at the cursor, good for typing in one place), a **rope** (a tree of pieces of text, O(log n) for everything), or a **piece table** (the original stays unchanged, new text is appended elsewhere, and a list says in which order the pieces belong). VS Code uses a variant of the last one.

**How many steps do you store?** Limit it, for example to 1,000 steps or 50 MB, and throw away the oldest.

**How would you add "bold"?** A new change `Format(position, length, bold)`. The editor itself does not change.

## The same question at large scale
Several people write in the same document.

```diagram
a (0,0) Ann
b (0,2) Ben
w (1,1) Gateways
s (2,1) Session
l (3,1) Changes
o (3,2) Snapshots
h (2,0) Presence
a -> w
b -> w
w -> s
w -> h
s -> l
l -> o
```

Positions shift when others type at the same time. So changes have to be converted (operational transformation) or each character needs its own identity (CRDT). The detailed answer is on the page "Design collaborative editing".
