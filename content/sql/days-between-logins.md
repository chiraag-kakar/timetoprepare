## The problem

For each user who logged in on at least two different days, return `user_id` and the largest number of days between two logins that follow each other.

## A hint

`LAG` gives you the day before.

## The solution

```sql
WITH steps AS (
  SELECT user_id, julianday(day) - julianday(LAG(day) OVER (PARTITION BY user_id ORDER BY day)) AS gap
  FROM (SELECT DISTINCT user_id, day FROM logins)
)
SELECT user_id, CAST(MAX(gap) AS INTEGER) AS longest
FROM steps
WHERE gap IS NOT NULL
GROUP BY user_id
```

Each row gets the distance to the day before. The first row of each user has none, and is removed. `julianday` turns a date into a number of days. In PostgreSQL you can subtract dates directly.

## What the interviewer asks next

- **Who has been away for more than 30 days as of today?** Compare the last login with today. `LAG` does not see that break, because nothing comes after it.
- **Sessions?** A break of more than 30 minutes begins a new session. Mark it with 1 and take the running sum: that is the session number.
