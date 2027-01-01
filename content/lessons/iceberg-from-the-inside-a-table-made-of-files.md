---
sources: [["Apache Iceberg: table specification", "https://iceberg.apache.org/spec/"]]
---

Without a table format, a table is simply "all files in this folder". Four problems follow from this: a reader sees a load that is only half finished. Two writers disturb each other. Listing 100,000 files takes minutes. And a renamed column makes old files unreadable.

**Iceberg** (and similarly Delta Lake and Hudi) solves this with one idea: **the table is not a folder but a list.**

## The levels
```
catalogue:      orders -> metadata-0008.json          (one pointer)
metadata file:  schema, partitions, all snapshots
snapshot:       a list of manifests
manifest:       a list of data files with min/max for each column
data files:     Parquet
```

**Writing**: create new files, a new manifest, a new metadata file. At the very end, the pointer in the catalogue is moved from 0007 to 0008, in **one** step. Before that, nobody sees anything. After that, everybody sees everything.

**Two writers**: both start from 0007. The first one moves the pointer to 0008. The second one wants to move from 0007, but the pointer already says 0008. It is refused, looks whether the changes conflict, and tries again. This is optimistic locking.

## Worked example: why a query is fast
A table with 3 years, 40,000 files, 20 TB. Question: customer 42 on 5 May.

1. The partition by day leaves 37 files. (Read from the manifests, without listing a folder.)
2. The files are sorted by customer. The min/max values say: only 1 file can contain 42.
3. Parquet has row groups with their own min/max: 1 of 4.

So 128 MB are read and not 20 TB. Without **sorting**, customer 42 could be in every file, and step 2 would save nothing.

**Hidden partitioning**: the table is divided by `day(created_at)`, but the query simply says `created_at >= '2026-05-05'`. Iceberg derives the rest. In older systems, people had to add `AND day = ...` themselves. Whoever forgot it read everything.

## Changes and deletes
Files are never changed.

- **Copy-on-write**: one row changes, so the entire file is written again. Expensive to write, fast to read.
- **Merge-on-read**: write a small note "row 512 in file A is deleted". Fast to write, but every reader has to combine it until somebody tidies up.

Many changes per hour (CDC): merge-on-read plus regular tidying. Rarely changed: copy-on-write.

## The care nobody mentions
A stream that writes every minute creates 1,440 small files per partition and day. After a month, planning a query takes longer than the query itself.

1. **Compaction**: turn small files into files of 128 to 512 MB, and sort them at the same time. Daily.
2. **Expire old snapshots**: otherwise nothing is ever deleted, because every old version still refers to its files.
3. **Remove orphans**: files left over from cancelled writes.

Forget step 2, and the storage bill grows for ever, although the table stays the same size. It is also important for the right to be forgotten: a deleted person continues to exist in the old snapshots until these have expired.

## Interview questions
**What does "time travel" bring?** `SELECT ... FOR TIMESTAMP AS OF '2026-05-30'`. You can repeat a report exactly, find an error by comparing two versions, and take back a wrong load immediately by moving the pointer.

**How do you rename a column without rewriting 20 TB?** Each column has a fixed number, and the files refer to the number. The name is only in the metadata.

**Iceberg or a warehouse such as Snowflake?** It is no longer either or: many warehouses read and write Iceberg. The advantage of the open format is that several tools use **one** copy. The price is that somebody has to look after it.

**When is it too much?** For a few hundred GB and one tool. Then a normal database or simple Parquet with DuckDB is enough.
