---
tags: ["composite", "tree traversal"]
sources: [["Java design patterns: composite", "https://java-design-patterns.com/patterns/composite/"]]
---

**The question.** Design an in-memory file system with `mkdir`, `write`, `read`, `ls` and `size`. Paths look like `/home/ann/notes`.

## Requirements
- Write and read files. Missing folders on the way are created. (`mkdir` is then only a walk along the path that creates what is missing.)
- List the contents of a folder, sorted.
- Size of a file or an entire folder with everything in it.
- Delete. Clear errors for wrong paths.

## The classes
- **Node** (interface): has a name and `size()`.
- **File**: contains text. Its size is the length.
- **Folder**: contains children by name. Its size is the sum of its children's sizes.
- **FileSystem**: knows the root and translates paths.

```classes
F (0,0) FileSystem
N (1,1) Node
D (0,2) Folder
T (2,2) File
F uses N
D is N
T is N
D has N
```

## How we get there
**One map from path to text**: reading is quick. But for listing a folder, you have to look at all paths, and when renaming a folder with 10,000 files you have to change 10,000 entries.

**A tree**: each folder knows its children. `/home/ann/notes` means: from the root to "home", from there to "ann", from there to "notes". Three steps. Renaming changes a single entry.

File and folder have a common interface. A folder asks its children for their size, and does not care whether a child is a file or another folder. This is the **composite pattern**.

## The complete code
[[class-design]]

## Walk through an example
- write("/home/ann/notes", "hello"): the folders "home" and "ann" are created on the way. The file has 5 characters.
- write("/home/pic", "abc"): 3 characters.
- size("/home"): "ann" says 5 (it asked "notes"), "pic" says 3. Together 8.
- list("/home"): ann, pic.
- read("/home/ann"): error, because this is a folder.

## What typically breaks, and a test for it
`move("/a", "/a/b")`: a folder is moved into itself. After that it hangs in the air, is connected with nothing, and `size` runs in a circle for ever. Check first whether the destination lies below the source. For this, walk upwards from the destination. Do not compare the texts: "/ab" begins with "/a" and is not below it. Also test: a path with a double slash, the root itself, `..`, and deleting a folder that is not empty. For each, decide what should happen **before** you write code.

## Interview questions
**What does each operation cost?** Everything along a path costs as many steps as the path has parts. Listing also costs sorting. `size` of a folder visits everything below it.

**`size` of a large folder is too slow.** Store the size in each folder. If a file grows by 10, go up the path and add 10 everywhere. Then `size` is a single lookup, and writing becomes only slightly slower.

**Search for "all text files over 1 MB".** An interface `Filter` with `matches(node)`: `ByName`, `BySize`. In addition, `And(a, b)` and `Or(a, b)`, which themselves are filters and contain others. So you can combine any conditions. Again the composite pattern.

**Links to other folders?** A node that points to another one. Now there can be circles: a folder that contains itself. When walking through it, remember what you have already visited.

**Several threads?** One lock for everything is the simplest. Finer: one for each folder, always locked from top to bottom, so that there is no deadlock.

**What happens with `mkdir` if the path is a file?** An error. Say what happens in such cases before you write the code: missing parent folder, existing name, deleting the root.

## The same question at large scale
Files on all your devices, as in Dropbox.

```diagram
a (0,1) Laptop
n (1,0) Notify
m (1,1) Names
d (2,1) Database
s (1,2) Pieces
o (2,2) Objects
p (0,0) Phone
a -> m
a -> s
m -> d
m -> n
n -> p
s -> o
```

Files are cut into pieces, and only new pieces are transferred. The detailed answer is on the page "Design file storage and sync".
