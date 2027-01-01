## The problem

For each month (`2026-01`) return how many users logged in for the **first time** in that month. Leave out months without one.

## A hint

First find the first day of each user. Then count.

## The solution

```sql
SELECT substr(first_day, 1, 7) AS month, COUNT(*) AS new_users
FROM (SELECT user_id, MIN(day) AS first_day FROM logins GROUP BY user_id)
GROUP BY month
```

Two steps: one row per user with the first day, then one row per month. Counting the users of each month directly would count the same person in several months.

## What the interviewer asks next

- **New and returning in one table?** Join each login with the first day of its user and compare the months.
- **How do you keep this fast for years of data?** Store the first day in the user table when it happens.
