## The problem

Return all pairs of products that appear in the same order, as two product ids (smaller first), and in how many orders they appear together.

## A hint

Join `order_items` with itself by the order.

## The solution

```sql
SELECT a.product_id, b.product_id AS other, COUNT(*) AS orders
FROM order_items a
JOIN order_items b ON b.order_id = a.order_id AND b.product_id > a.product_id
GROUP BY a.product_id, b.product_id
```

`b.product_id > a.product_id` gives each pair once. An order with 20 products makes 190 pairs, so large orders dominate the work.

## What the interviewer asks next

- **The most popular products appear in every pair. Is that useful?** Compare with chance: how often would they meet if the purchases were independent? This number is called lift.
- **Every night for 100 million orders?** Limit the time range, ignore huge orders, and store the result.
