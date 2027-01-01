## The problem

Return the `user_id` of everybody who logged in on at least **three days in a row**.

## A hint

Remove repeated days first. Then number the days of each user and subtract the number from the day.

## The solution

```sql
WITH days AS (SELECT DISTINCT user_id, day FROM logins),
groups AS (
  SELECT user_id, julianday(day) - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day) AS grp
  FROM days
)
SELECT DISTINCT user_id
FROM groups
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
```

For days 1, 2, 3, 8 the row numbers are 1, 2, 3, 4. The differences are 0, 0, 0, 4. Days in a row share the same difference. This trick is called **gaps and islands**. Without `DISTINCT`, two logins on one day would break the numbering.

## What the interviewer asks next

- **The longest row of each user?** Take the largest `COUNT(*)` per user.
- **In PostgreSQL?** `day - ROW_NUMBER() …::int` gives a date, and the same idea works.
- **Without the trick?** `LAG(day, 2)` is exactly two days before. Short, but only for a fixed length.
