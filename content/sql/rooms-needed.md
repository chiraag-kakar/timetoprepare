## The problem

Return the largest number of meetings that run at the same time.

## A hint

Turn each meeting into two events and add them up in the order of time. What comes first at the same minute?

## The solution

```sql
WITH changes AS (
  SELECT start AS at, 1 AS step FROM meetings
  UNION ALL
  SELECT stop, -1 FROM meetings
),
running AS (
  SELECT SUM(step) OVER (ORDER BY at, step ROWS UNBOUNDED PRECEDING) AS now
  FROM changes
)
SELECT MAX(now) AS rooms FROM running
```

It is the sweep line from the algorithm part, written in SQL. Sorting by `step` as well puts the -1 before the +1 at the same minute: the room is free before the next meeting begins.

## What the interviewer asks next

- **At what time is the maximum?** Keep `at` and take the rows where `now` is the maximum.
- **Connections to a database, calls in a call centre?** The same query.
