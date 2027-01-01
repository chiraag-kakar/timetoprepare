---
tags: ["read committed", "repeatable read", "serializable", "write skew", "phantom"]
sources: [["PostgreSQL: transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"], ["A critique of ANSI SQL isolation levels", "https://arxiv.org/abs/cs/0701157", "1995"]]
checked: "2027-01-01"
---

If many transactions run at the same time, they can disturb each other. **Isolation levels** determine which mistakes you accept. The stricter, the safer, but the more often somebody has to wait or start again.

## The five mistakes
- **Dirty read**: you see a change that is not yet confirmed and may be undone.
- **Non-repeatable read**: you read the same row twice, and it is different.
- **Phantom**: you repeat a search, and there are additional rows.
- **Lost update**: two people read 10, both add 1, and both write 11. One change is lost.
- **Write skew**: two people read the same facts, change **different** rows, and together break a rule.

## Which level prevents what

| Level | Dirty read | Changes on second look | New rows | Write skew |
|---|---|---|---|---|
| Read committed | prevented | possible | possible | possible |
| Repeatable read (PostgreSQL: a snapshot) | prevented | prevented | prevented | possible |
| Serializable | prevented | prevented | prevented | prevented |

The names are the same everywhere, but the behaviour is not. PostgreSQL uses read committed by default, MySQL (InnoDB) uses repeatable read. And under the name “repeatable read”, MySQL lets you lose an update where PostgreSQL stops with an error. **Look it up for your database, and test it.**

## Write skew, minute by minute
A rule in a hospital: at least one doctor is on duty. Ann and Ben are. Both want to go home.

```
Ann:  BEGIN; SELECT count(*) FROM duty WHERE on_duty;   → 2, fine
Ben:  BEGIN; SELECT count(*) FROM duty WHERE on_duty;   → 2, fine
Ann:  UPDATE duty SET on_duty = false WHERE name = 'Ann'; COMMIT;
Ben:  UPDATE duty SET on_duty = false WHERE name = 'Ben'; COMMIT;
```

Nobody is on duty. They changed **different** rows, so no lock was in the way. Each saw a correct picture, but it was too old.

Three repairs:
1. `SELECT … FOR UPDATE` on all rows that are on duty. Ben has to wait for Ann and then sees 1.
2. Serializable. One of the two gets error `40001` and must **start again**. Your program needs a loop for this.
3. Turn the rule into something that both change: a row “number on duty” with a check `>= 1`.

## The lost update, and the shortest cure
`SELECT stock` → 10. In the program: 10 - 1. `UPDATE … SET stock = 9`. Two at the same time, and one sale is lost.

Write `UPDATE items SET stock = stock - 1 WHERE id = 7 AND stock >= 1`. Reading, checking and writing are one step. In most cases you need neither a higher level nor a lock.

## When not to raise the level
For a page that only shows something, read committed is enough. Raise the level for the two or three transactions that guard a rule, and not for the entire application. With many conflicts, serializable leads to many repeats: if 20 % fail, a fifth of the work is done twice.

## Interview questions
**Which mistake does each level prevent?** Read committed prevents dirty reads. Repeatable read additionally prevents non-repeatable reads. Serializable prevents all of them. The names can mislead: PostgreSQL calls it "repeatable read", but it also prevents phantoms and reports an error for a lost update. MySQL uses repeatable read by default, but a value that you read first and write back later can still be lost there.

**Two people book the last room at the same moment. How do you prevent this?** There are three ways:

```
-- atomic change: no read before
UPDATE rooms SET free = free - 1
WHERE id = 7 AND free > 0;          -- 0 rows changed: sold out
-- or lock what you read
SELECT free FROM rooms WHERE id = 7 FOR UPDATE;
-- or notice a change (optimistic)
UPDATE docs SET body = $1, version = version + 1
WHERE id = 9 AND version = 4;
```

First: check and change in **one** statement. If no row was changed, the room is gone. This is usually the best. Second: lock the row when reading (`FOR UPDATE`), so the other one waits. Third: a version number. If it has changed in the meantime, no row is changed, and you begin again. In addition, a unique constraint in the database is the safest protection.

**What is write skew? Give an example.** Two doctors are on call, and at least one must stay. Both want to go home. Both check at the same moment: "There are two of us, so I may go." Both sign out. Now nobody is there. Each one has changed only their own row, so no conflict was noticed. Only serializable prevents this, or you lock the rows that you check.

**Optimistic or pessimistic locking?** **Optimistic** (version number) when conflicts are rare, or when a person thinks in between, for example with a form. **Pessimistic** (lock) when many want the same row.

**Why not always serializable?** You can do that. But some transactions will be cancelled, and your program must be able to repeat them. Many systems use it only for the few cases in which a rule affects several rows.
