---
tags: ["B+ tree", "page split", "fan-out", "fill factor", "covering index"]
sources: [["PostgreSQL: B-tree indexes", "https://www.postgresql.org/docs/current/btree.html"], ["Use The Index, Luke", "https://use-the-index-luke.com/"]]
---

Almost every database index is a **B+ tree**. It finds one row among billions with about four accesses.

## The structure
Think of a large library with signs. At the entrance: "A to F on the left, G to M in the middle...". In the next room, there are finer signs, and finally you stand in front of the shelf.

Each node of the tree is a page. An inner page contains only keys and pointers. With 16 KB and about 14 bytes per entry, there is room for more than 1,000 children. So three levels are enough for hundreds of millions of rows. The upper levels are almost always in memory, so usually only the last access goes to the disk.

All data is in the **leaves** at the bottom. Each leaf points to its right neighbour. For the range "all orders from May" you go down once, and then only to the right.

If a leaf is full, it is divided into two halves, and the level above gets one more key.

## How deep is the tree for a billion rows?
A page has 8 KB. An entry with an 8-byte key and a pointer needs about 20 bytes with everything. So about 400 fit in, and with pages that are 70% full, about 280.

- 1 level: 280 rows
- 2 levels: 78,000
- 3 levels: 22 million
- 4 levels: **6 billion**

The upper levels always lie in memory. So for one row among a billion, you read one or two pages from the disk.

With a random UUID as the key (16 bytes, often stored as **text** with 36), only half or a quarter fits in. The tree becomes larger, and each insertion hits a random page. The buffer pool then has to hold the entire index, otherwise each insertion reads from the disk.

**The index that is not used**
```sql
CREATE INDEX ON users (email);
SELECT * FROM users WHERE lower(email) = 'ann@example.com';   -- full scan
CREATE INDEX ON users (lower(email));                          -- now it fits
```
The tree is sorted by `email` and not by `lower(email)`. The same applies to `WHERE created_at::date = ...` and to `LIKE '%son'`: whoever does not know the beginning cannot search in a sorted list.

## Interview questions
**Why B+ trees and not binary trees or hash tables?** A binary tree has only two children per node, so it would need about 30 levels for a billion rows, and each could mean an access to the disk. A hash table finds single values quickly, but it cannot do ranges or sorting.

**Your primary key is a random UUID, and inserting becomes slower every month. Why?** With rising numbers, new rows always go into the last leaf, which is in memory. With random values, each row goes into **some** leaf. As soon as the index is larger than the memory, almost every insert has to read a page from the disk first. In addition, pages are divided more often and remain partly empty. Solution: **UUIDv7**, which begins with the time and therefore rises, or a normal running number.

**What makes an index-only scan possible?** If all the columns needed are in the index, the table does not have to be read at all. You can add columns with `INCLUDE`:

```
-- equality first, then range, then what you only read
CREATE INDEX orders_by_customer
  ON orders (customer_id, created_at DESC)
  INCLUDE (total, status);
```

**In which order do the columns go into a combined index?** First the columns that you compare with `=`, then the one with a range (`>`, `<`, BETWEEN), then those that you only read. An index on (customer, date) is sorted by customer and, within a customer, by date. It is of no use for a search by date alone.

**When does an index not help?** If the query wants a large part of the table, if a function is applied to the column (`lower(name)`), or if a search pattern begins with a placeholder (`%son`).
