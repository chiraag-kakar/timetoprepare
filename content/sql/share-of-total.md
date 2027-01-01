## The problem

For each product return the `name` and its price as a percentage of the sum of all prices in its category. Round to one decimal.

## A hint

You want the total **and** the single rows. Grouping loses the rows.

## The solution

```sql
SELECT name, ROUND(100.0 * price / SUM(price) OVER (PARTITION BY category), 1) AS share
FROM products
```

`SUM(...) OVER (PARTITION BY category)` writes the total of the category next to each row. `100.0` forces a calculation with decimals. With `100` the division would cut off.

## What the interviewer asks next

- **Running share, largest first?** Add `ORDER BY price DESC` to the window. This shows which few products make most of the value.
- **Why not a subquery per row?** It works, but may read the category again for each product.
