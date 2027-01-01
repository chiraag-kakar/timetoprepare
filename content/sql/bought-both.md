## The problem

Return the `id` of each customer whose orders (with any status) contain at least one product of the category `home` **and** at least one of `media`. They may be in different orders.

## A hint

A single row can never be both. Count the different categories per customer.

## The solution

```sql
SELECT o.customer_id
FROM orders o
JOIN order_items i ON i.order_id = o.id
JOIN products p ON p.id = i.product_id
WHERE p.category IN ('home', 'media')
GROUP BY o.customer_id
HAVING COUNT(DISTINCT p.category) = 2
```

`WHERE category = 'home' AND category = 'media'` is never true, because a row has only one category. Filter for both, group, and demand two **different** ones.

## What the interviewer asks next

- **Bought home but never media?** Two `EXISTS` conditions, one of them with NOT.
- **Bought every category there is?** Compare with `(SELECT COUNT(DISTINCT category) FROM products)`. This is called relational division.
