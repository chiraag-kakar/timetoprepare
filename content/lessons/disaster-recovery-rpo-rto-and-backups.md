---
tags: ["RPO", "RTO", "point-in-time recovery", "pilot light", "warm standby", "immutable backup"]
sources: [["Google SRE book: data integrity", "https://sre.google/sre-book/data-integrity/"], ["Amazon Builders' Library: lessons from the highest available data planes", "https://builder.aws.com/content/3F073j4jJOsSRTDlQM3eiZxkFLm/beyond-five-9s-lessons-from-our-highest-available-data-planes"]]
---

It is 14:02. Somebody deletes the entire customer table by mistake. **Disaster recovery** is the plan for how you get back from here.

## Two numbers
- **RPO** (recovery point objective): how much data may be lost? "At most 5 minutes."
- **RTO** (recovery time objective): how long may it take until everything works again? "At most 1 hour."

Zero for both is possible, but very expensive.

## Four levels by price
- **Backup and restore**: hours, cheap.
- **Pilot light**: the data is continuously copied, the servers are started only when needed. Tens of minutes.
- **Warm standby**: a small copy is always running and is enlarged. Minutes.
- **Active-active**: both run all the time. Seconds, the most expensive.

## A worked example
An online shop, 3,000 orders an hour, 60 euros each: 180,000 euros an hour.

| Level | Loses at most | Is back after | Extra cost per month (example) | One failure costs |
|---|---|---|---|---|
| Backup every night | 24 hours | 6 hours | 200 € | 6 h · 180,000 = about 1.1 million, plus the orders of a day |
| Backup and log every 5 minutes | 5 minutes | 2 hours | 600 € | 360,000 € |
| Small copy that is always running | seconds | 10 minutes | 5,000 € | 30,000 € |

If such a failure happens once in five years, the second level costs 72,000 a year on average, the third 6,000 plus 60,000 for the copy. They are nearly equal. Now it is a decision of the business, and not a feeling of the technicians. **This calculation is what the interviewer wants to see.**

## The hour after 14:02
- **14:02** `DELETE FROM customers` runs.
- **14:05** The first complaints. Stop all writing at once. Every minute more makes the repair harder.
- **14:10** Do **not** restore over the live database. Restore into a new one, to the time 14:01:59. For this you need the last full backup and the log after it.
- **14:50** The copy is ready. With 500 GB and 200 MB/s the full backup alone takes 42 minutes. Did you know this number before?
- **15:00** Copy only the missing customers back. The orders after 14:02 stay.
- **15:15** Check the numbers, open again. Then write down what happened.

## Why a replica is no backup
A replica copies everything within a second, **also the mistake**. It protects you from a broken machine. Only a backup from the past protects you from people, bugs and blackmail.

Rule of thumb: three copies, on two kinds of storage, one in another place. And one of them must be impossible to delete, even for an administrator, for example for 30 days.

## Test it, or it does not exist
Once a quarter: restore into an empty account, measure the time, count rows, log in. Typical findings: the key for the backup is only in the system that is gone; the list of servers is in the wiki that is gone; nobody has the right to do it at night.

## When not to do more
An internal tool for 20 people that can be down for a day needs a nightly backup and one test a year. Spending 5,000 a month there is a mistake, too.

## Interview questions
**What are RPO and RTO, and who decides on them?** See above. The **business** decides, not the technical team, for each system separately, and after seeing the price. A day may be fine for an internal report. For payments it is not.

**We have three copies of the database. Why do we need backups?** Because a copy also copies the mistake, within milliseconds. After a wrong `DELETE`, the rows are gone in all three. A backup is an **earlier state** that later mistakes cannot reach. Keep at least one in a separate account with different access, and protected against changes for a certain time. Attackers try to destroy the backups first.

**Somebody ran DELETE without WHERE at 14:02. Describe the next hour.**

1. 14:05: stop writing to the affected table, inform everybody, name a person in charge.
2. 14:10: do **not** overwrite the running database. Restore the last full copy and the log into a **new** one, up to 14:01:59. This is called **point-in-time recovery**.
3. 14:40: compare the number of rows, and copy the missing ones back into the running database. This keeps the work that others have done since 14:02.
4. 15:00: check, release, inform.
5. In the following days: why was this possible? Nobody should have such rights in production without a second person.

**How do you know that your backups work?** Only by restoring them, automatically and regularly, and measuring the time. 10 TB over a line with 10 gigabits per second takes more than two hours, even if everything is perfect. An untested backup is only a hope.

**What is often forgotten?** The keys for encrypted backups, access to DNS, services of other providers, the order in which systems have to start, and instructions that are stored in the system that has just failed.
