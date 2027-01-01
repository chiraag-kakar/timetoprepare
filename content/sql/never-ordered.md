## The problem

Return the **names** of all customers who have no order at all.

## A hint

Keep every customer, also those without an order. Then look for the empty side.

## The solution

```sql
SELECT c.name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL
```

A `LEFT JOIN` keeps customers without a partner and fills the order columns with NULL. `NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)` says the same and is often easier to read.

## What the interviewer asks next

- **Why not `NOT IN`?** If the list contains a single NULL, `NOT IN` returns no row at all.
- **Is it fast?** With an index on `orders(customer_id)`, each customer costs one short lookup.
