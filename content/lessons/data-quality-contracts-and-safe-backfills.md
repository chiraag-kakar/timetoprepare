---
sources: [["dbt: data tests", "https://docs.getdbt.com/docs/build/data-tests"]]
---

Software breaks loudly: an error, an alarm. Data breaks **quietly**: all jobs are green, and the number is wrong. So you have to check the data itself and not only the programs.

## Five checks that find most problems

| Check | Example | Finds |
|---|---|---|
| **Fresh** | newest row younger than 2 hours | a job that hangs |
| **Amount** | rows within ±30% of the same weekday | half a load |
| **Unique** | `order_id` appears only once | double loading |
| **Complete** | `customer_id` never empty | a changed source |
| **Agrees** | sum = sum in the source system ±0.1% | everything else |

Decide for each: **stop** or **warn**? If a key is duplicated, stop, because every sum after it would be wrong. If the amount is 35% lower, warn: perhaps it is a holiday.

Publish only after the check: write into a new table, check it, and **only then** swap it (write, audit, publish). So nobody ever sees unchecked numbers.

## A contract with the source
The shop team renames `amount` to `amount_net`. For them it is tidying up. For you, all reports are broken.

A **data contract** is agreed upon beforehand and is checked **in the build of the source**:

```
table: orders
owner: team-shop            contact: #shop-data
freshness: 60 minutes
columns:
  order_id: {type: bigint, unique: true, required: true}
  amount:   {type: decimal(12,2), required: true, meaning: "gross, in euros"}
change: only add; removing needs 90 days' notice
```
The most valuable word is **meaning**. Types can be checked by a machine. Whether an amount is with or without tax cannot.

## A job that may run twice
```sql
-- wrong: a second run doubles the day
INSERT INTO daily SELECT ... WHERE day = '2026-05-31';
-- right: replace exactly this day, in one transaction
DELETE FROM daily WHERE day = '2026-05-31';
INSERT INTO daily SELECT ... WHERE day = '2026-05-31';
```
And never write `WHERE day = today()`. The day is a **parameter** of the run. Otherwise you cannot repeat last Tuesday.

## Worked example: repairing three days
1. **Stop the damage**: mark the dashboard as "wrong since 28 May".
2. **What is affected?** The **lineage** (which table feeds which?) shows 14 tables and 3 reports.
3. Repair the code, with a test that contains the bad case.
4. Calculate the three days **next to** the old tables.
5. Compare: 28 to 30 May differ, **all other days are the same**. If another day also differs, stop.
6. Swap, and run the 14 following tables in the right order.
7. Write to everybody who used the number. Trust comes from this message.

Do not calculate everything at once: 90 parallel days would crush the database for the daily business. Give backfills their own small pool.

## Interview questions
**What does an orchestrator such as Airflow or Dagster do?** It knows the order of the jobs, starts them, repeats them, fills in past days and shows what is stuck. It should **not** carry the data itself.

**How do you find out why a number is wrong?** Go backwards along the lineage, and at each table compare the sum for this one day with the previous one. The first difference is the place.

**ETL or ELT?** Today mostly ELT: load the raw data first, then transform it in the warehouse. The advantage: if the logic was wrong, the raw data is still there.

**Who is responsible for the quality?** Whoever creates the data. The data team can discover errors, but only the shop team can prevent them. The contract makes this visible.
