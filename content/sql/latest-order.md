## The problem

For each customer with an order, return `customer_id`, the `id` of the latest order, and its `day`. If two orders have the same day, take the one with the higher id.

## A hint

Number the orders of each customer, the newest first.

## The solution

```sql
SELECT customer_id, id, day
FROM (
  SELECT o.*, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY day DESC, id DESC) AS n
  FROM orders o
)
WHERE n = 1
```

`GROUP BY customer_id` with `MAX(day)` gives the day, but not the rest of the row. Joining back by day gives two rows when two orders share the day.

## What the interviewer asks next

- **Which index helps?** `(customer_id, day DESC, id DESC)`. Then the first entry of each customer is the answer.
- **For very many orders per customer?** In PostgreSQL, a `LATERAL` join with `LIMIT 1` reads only one row each.
