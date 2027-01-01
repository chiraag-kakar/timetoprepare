## The problem

Return what percentage of **all users** logged in on the day after they joined (`joined` + 1). One number, rounded to one decimal.

## A hint

Count users, not logins. And do not forget the users who never logged in.

## The solution

```sql
SELECT ROUND(100.0 * COUNT(DISTINCT l.user_id) / COUNT(DISTINCT u.id), 1) AS day1
FROM users u
LEFT JOIN logins l ON l.user_id = u.id AND l.day = date(u.joined, '+1 day')
```

The date rule belongs into `ON`. In `WHERE` it would remove the users who did not come back, and the result would be 100 %. `DISTINCT` protects you from two logins on the same day.

## What the interviewer asks next

- **Per week of joining?** Group by the week of `joined`. This is a cohort table.
- **What is a good value?** It depends on the product. Compare with your own last month.
