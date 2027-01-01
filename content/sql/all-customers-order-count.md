## The problem

Return the `id` of **every** customer and the number of their orders with any status. Customers without an order get 0.

## A hint

What does `COUNT(*)` say for a customer without an order after a `LEFT JOIN`?

## The solution

```sql
SELECT c.id, COUNT(o.id) AS orders
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id
```

After the `LEFT JOIN`, a customer without an order still has one row, filled with NULL. `COUNT(*)` counts it and says 1. `COUNT(o.id)` ignores NULL and says 0.

## What the interviewer asks next

- **Only paid orders?** Put the condition into `ON`. In `WHERE` it removes the customers with NULL.
- **The number of different days?** `COUNT(DISTINCT o.day)`.
