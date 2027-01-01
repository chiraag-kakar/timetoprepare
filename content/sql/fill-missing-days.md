## The problem

Return each day from `2026-01-01` to `2026-01-05` and the number of **different users** who logged in on it. Days without a login show 0. Sort by day.

## A hint

A join cannot invent days. Build them with a recursive query.

## The solution

```sql
WITH RECURSIVE calendar(day) AS (
  SELECT '2026-01-01'
  UNION ALL
  SELECT date(day, '+1 day') FROM calendar WHERE day < '2026-01-05'
)
SELECT c.day, COUNT(DISTINCT l.user_id) AS users
FROM calendar c
LEFT JOIN logins l ON l.day = c.day
GROUP BY c.day
ORDER BY c.day
```

The recursive query begins with one day and adds the next as long as the condition holds. In PostgreSQL, `generate_series` does this in one call.

## What the interviewer asks next

- **What if you forget the `WHERE` in the recursive part?** It never ends. Here the page stops it after 5 seconds.
- **In a data warehouse?** There you have a calendar table with weekends and holidays.
