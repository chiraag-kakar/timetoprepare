---
tags: ["inode", "fsync", "page cache", "SSD"]
sources: [["Linux kernel: page cache", "https://docs.kernel.org/admin-guide/mm/concepts.html"], ["PostgreSQL: reliability and disks", "https://www.postgresql.org/docs/current/wal-reliability.html"]]
---

When you press "save", your data is not necessarily on the disk. This page explains the way from your program to the disk, and why computers use so many caches.

## What a file is
A **file name** is only an entry in a folder. It points to an **inode**. This is a small data record that contains everything about the file except its name: size, owner, rights, time of the last change, and **where the blocks of the content lie** on the disk. This is also why a file can have two names (a hard link): both point to the same inode.

## What happens when you call write()
1. Your program calls `write()`. The operating system copies the data into the **page cache**, which is an area in the main memory.
2. `write()` returns. For your program, everything looks finished.
3. Some seconds later, the system writes the data to the disk.

If the power fails between 2 and 3, the data is **lost**. If you must be sure, call **fsync()**. It waits until the disk has confirmed the data. This takes much longer, about a thousand times longer than writing to memory.

## Why order matters
A classic hard disk has a head that has to move to the right place, like the needle of a record player. This takes around 10 milliseconds. If it reads one block after the next, it does not have to move. SSDs have no moving parts, but reading and writing in order is still faster there, because the disk works with large blocks.

Databases are built around this: they write changes in order to the end of a log, change the data in memory, and tidy up the disk later.

## The pyramid of memory
From fast and small to slow and large: processor cache (about 1 nanosecond), main memory (about 100 nanoseconds), SSD (about 100 microseconds), hard disk (about 10 milliseconds). Each level keeps a **cache** of the level below it.

- **Write-through**: write to the cache and to the slower level at once. Safe, but slower.
- **Write-back**: write only to the cache and update the slower level later. Fast, but a crash can lose data.

## How long does it take, and what is lost?
A program confirms 1,000 orders per second, one after the other, and each one calls `fsync`.

| Way | One fsync | Possible per second |
|---|---|---|
| Hard disk | 10 ms | 100 |
| Simple SSD | 1 ms | 1,000 |
| Data centre SSD with a capacitor | 0.05 ms | 20,000 |
| **Group commit**: 50 orders share one | 1 ms | 50,000 |

**The mistake that nobody notices.** A program saves its settings:
```
f = open("config.json", "w"); f.write(data); f.close()
```
If the power fails at the wrong moment, the file is **empty**: it was already cut to length 0, and the new content was still in memory. The safe way:

1. Write into `config.json.tmp`.
2. `fsync` this file.
3. `rename` it to `config.json`. This happens completely or not at all.
4. `fsync` the **folder**, because the name is stored there.

Now either the old or the new version exists, never half of one. Databases and editors do exactly this.

## Interview questions
**After write(), is the data safe on the disk?** No. It is in the page cache of the operating system. Only a successful `fsync()` guarantees that it is on the disk.

**What is an inode?** The data record of a file with its properties and the addresses of its blocks. The name is not in it, but in the folder.

**Why is sequential access faster than random access?** A hard disk saves the movement of the head. In addition, the operating system can load the next blocks in advance, and many small accesses become a few large ones.

**How do databases stay fast and safe at the same time?** They write a short line to a log and call fsync only for this. The actual data pages can be written later. After a crash, the log is read again.
