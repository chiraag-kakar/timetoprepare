## The problem

Return the customer `id`, the `name`, and the total value of all **paid** orders (quantity · price). Leave out customers without a paid order.

## A hint

Each item needs its price and its order. Filter the status before you group.

## The solution

```sql
SELECT c.id, c.name, SUM(i.qty * p.price) AS revenue
FROM customers c
JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
JOIN order_items i ON i.order_id = o.id
JOIN products p ON p.id = i.product_id
GROUP BY c.id, c.name
```

Group by the **id**. Two customers can have the same name, and then grouping by name adds up two people. The second data set checks exactly this.

## What the interviewer asks next

- **Show customers with 0, too?** `LEFT JOIN` everywhere, move the status into the `ON` part, and write `COALESCE(SUM(...), 0)`.
- **The price changes next year. What happens to old revenue?** It changes, too. Real systems store the price at the time of sale in the order item.
