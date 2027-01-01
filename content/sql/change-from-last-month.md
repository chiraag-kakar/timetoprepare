## The problem

For each month with a paid order, return the month (`2026-01`), its revenue, and the difference from the **previous month in the list**. The first month has NULL. Sort by month.

## A hint

First one row per month. Then look at the row before.

## The solution

```sql
WITH months AS (
  SELECT substr(o.day, 1, 7) AS month, SUM(i.qty * p.price) AS revenue
  FROM orders o
  JOIN order_items i ON i.order_id = o.id
  JOIN products p ON p.id = i.product_id
  WHERE o.status = 'paid'
  GROUP BY month
)
SELECT month, revenue, revenue - LAG(revenue) OVER (ORDER BY month) AS change
FROM months
ORDER BY month
```

`LAG(x)` is the value of x in the row before. For the first row it is NULL, and a calculation with NULL is NULL. In PostgreSQL you would write `date_trunc('month', day)`.

## What the interviewer asks next

- **A month without revenue is missing. Is that right?** Usually not. Make a list of all months with a recursive query and join with `LEFT JOIN`.
- **In percent?** Divide by the old value, and protect yourself against 0 with `NULLIF(x, 0)`.
