---
tags: ["memtable", "SSTable", "compaction", "write amplification", "tombstone"]
sources: [["RocksDB: leveled compaction", "https://github.com/facebook/rocksdb/wiki/Leveled-Compaction"], ["RocksDB: overview", "https://github.com/facebook/rocksdb/wiki/RocksDB-Overview"]]
---

A B-tree changes data in its place, and this means many scattered accesses to the disk. An **LSM tree** takes a different way: it never changes anything, and only writes new, sorted files. So writing becomes very fast.

## How it works
Think of a desk with an inbox. You put new papers into a sorted folder on your desk. If it is full, you put it on the shelf as it is and begin a new one. From time to time, you combine several folders into one and throw away outdated papers.

1. **Write**: into a log for safety, and into a sorted structure in memory (**memtable**).
2. If it is full, it is written to the disk as a sorted file (**SSTable**). This file is never changed again.
3. **Read**: first in memory, then in the files from new to old. A **Bloom filter** for each file says "certainly not in here", so most files are skipped.
4. **Compaction**: in the background, files are merged and old versions are removed.

RocksDB, Cassandra and ScyllaDB work like this.

## Worked example: is it worth it?
50,000 events per second of 200 bytes: 10 MB of new data per second.

| | B-tree, random keys | LSM, levelled | LSM, tiered |
|---|---|---|---|
| Written to the disk | up to 50,000 pages of 8 KB = 400 MB/s | 10 MB · 15 = 150 MB/s | 10 MB · 5 = 50 MB/s |
| Files to look into when reading | 1 | few | many |
| Additional space | about 30% | about 10% | up to 100% |

The factors 15 and 5 are typical assumptions. Measure yours: RocksDB shows it as `write-amp`.

**A Bloom filter in numbers**: 10 bits per key give about 1% false alarms. With 20 files, a search for a missing key then reads 0.2 files on average instead of 20.

## Interview questions
**Compare B-tree and LSM tree for a service with a lot of writing.** The B-tree must read and change pages at many places. The LSM tree writes in order, so it can take many more writes. But reading may have to look into several files, and compaction needs processor and disk time in the background. With a lot of writing (events, logs, measurements), choose LSM. With a lot of reading and ranges, choose a B-tree.

**What is write amplification?** How many bytes are really written for each byte of your data. With **levelled** compaction, each row is rewritten perhaps 10 to 30 times, but there are few files to read. With **tiered** compaction, it is rewritten much less often, but there are more files to read, and more space is needed. You can keep two of the three costs (writing, reading, space) small, and pay with the third.

**Reading became slow after you deleted a million rows. Why?** Files are never changed, so deleting means writing a mark, a **tombstone**: "this one is gone." It has to stay until all older versions have been removed. A range query now reads a million marks to return nothing. Solutions: start compaction for this area, delete whole time periods as files, or choose the keys so that you do not have to scan over deleted ranges.

**What is a write stall?** If new data arrives faster than compaction can tidy up, the database has to slow down the writers. So watch how much work is waiting for compaction.
