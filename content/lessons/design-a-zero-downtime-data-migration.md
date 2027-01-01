---
tags: ["dual write", "backfill", "shadow read", "cut-over"]
sources: [["Amazon Builders' Library: ensuring rollback safety", "https://builder.aws.com/content/3F04j2yRAAMBuPSPs50xwXZqg01/ensuring-rollback-safety-during-deployments"], ["Google SRE book: data integrity", "https://sre.google/sre-book/data-integrity/"]]
---

**The question.** Move 5 TB from one database to another while the product stays online. Walk me through each step.

## The picture
You are moving house while people are living in it. You cannot carry everything over at once. For a time both houses exist, everything new goes into both, and the old things follow box by box.

## The numbers
5 TB at 100 MB per second would take 14 hours. In practice we go slower, so as not to disturb normal operation: 20 MB per second, about **3 days**. During this time, things keep changing. This is the actual problem.

## The seven steps

```diagram
a (0,0) Application
o (1,0) Old
c (2,0) Change log
n (3,0) New
v (2,1) Compare
a -> o
o -> c
c -> n
v -> o
v -> n
```

**1. Prepare.** Create the new database with its structure. Decide how you will measure success.

**2. Transfer changes.** From now on, every change in the old one also goes to the new one. Best through the **log of the old database** (CDC) and not by writing twice in the program. Note the position at which you begin.

**3. Copy the old data (backfill).** In small ranges, for example 10,000 rows each, with short pauses. Note how far you have got.

**4. Compare.** Checksums for ranges. If one is different, look at it more closely. In addition, send real read requests to both and compare the answers in the background, while users get the old answer.

**5. Switch reading.** 1%, 10%, 50%, 100%, with a switch that you can turn back within seconds.

**6. Switch writing.** For a few seconds, writing stops. Wait until the new one has caught up. Then it becomes the truth. From now on, the changes flow **in the opposite direction**, from new to old.

**7. Clean up.** After two to four weeks without problems, switch off the old one. Keep a last backup.


## The interface and the data

### The interface

```wrap
internal flags: write_new, compare_reads, read_new, write_old
backfill --from id --rate n
verify --range
```

### Data tables

```wrap
copy_progress(table, last_id, rows, checksum)
differences(id, field, old, new, found_at)
change log from the old database, with positions
```

## Going deeper
**Copying must not overwrite anything newer.** Row 42 is read by the copy job. Then a user changes it, and the change arrives first. Now the copy job writes its old value over it. Solution: each row has a version, and an older one never replaces a newer one.

**Why not write twice in the program?** If the second write fails, the databases drift apart. And two simultaneous changes can arrive in a different order in each. The log has only one order and forgets nothing.

**The way back.** The most dangerous moment is after step 6: new data exists only in the new database. Therefore the flow in the opposite direction. Without it, going back would mean losing data.

## When something fails
- **The copying slows down normal operation**: it watches the response time and brakes by itself.
- **The comparison finds differences**: do not simply correct them, but find the cause first. Often it is time zones, rounding, empty text versus missing value, or characters.

## Interview questions
**How do you know that both are really the same?** Counting rows is not enough. Checksums by range, plus comparing real reads over a few days, plus business numbers (total turnover for each day). Only when there have been no unexplained differences for a week do we go on.

**Can you do it without the short pause when writing?** Yes, if you move customer by customer: each has a pause of milliseconds, and most people notice nothing. This also limits the damage: begin with your own test account, then small customers.

**When would you allow an interruption?** If the business agrees. Two hours on a Sunday night can save months of work. Always ask.

**What is the first question before everything?** Is the move worth it at all, or does an index solve the problem?

## What is expected at each level

**Mid.** Write to both, copy old data, compare, switch reads.

**Senior.** Explains why simple double writes drift apart, uses the change log, limits the copy speed, and can go back at each step.

**Architect.** Splits the move by customer or feature, names the owner of each decision, and asks first if the move is worth its cost at all.
