## The problem

Return each `category` and its average price, but only for categories whose average price is above 10.

## A hint

The condition is about the group and not about a single product.

## The solution

```sql
SELECT category, AVG(price) AS average
FROM products
GROUP BY category
HAVING AVG(price) > 10
```

`WHERE` is applied before grouping, `HAVING` after it. `WHERE price > 10` would throw away the cheap products and then calculate a wrong average.

## What the interviewer asks next

- **In which order does a database work?** FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.
- **Why does integer division matter?** In some databases `SUM(x) / COUNT(x)` with whole numbers cuts off. `AVG` does not in SQLite and PostgreSQL.
