## The problem

Return three numbers in one row: how many users had a `view`; how many of them had a `cart` **after** their first view; how many of these had a `buy` **after** that first such cart.

## A hint

Find for each user the first view. Then the first cart after it. Then the first buy after that.

## The solution

```sql
WITH v AS (SELECT user_id, MIN(at) AS at FROM events WHERE step = 'view' GROUP BY user_id),
c AS (SELECT e.user_id, MIN(e.at) AS at FROM events e JOIN v ON v.user_id = e.user_id
      WHERE e.step = 'cart' AND e.at > v.at GROUP BY e.user_id),
b AS (SELECT e.user_id FROM events e JOIN c ON c.user_id = e.user_id
      WHERE e.step = 'buy' AND e.at > c.at GROUP BY e.user_id)
SELECT (SELECT COUNT(*) FROM v) AS viewed, (SELECT COUNT(*) FROM c) AS added, (SELECT COUNT(*) FROM b) AS bought
```

Each step builds on the one before, with its time. If you only count users per step, people appear in “buy” who never had a cart, and the order of events is ignored.

## What the interviewer asks next

- **Within one hour?** Add `e.at <= v.at + 60`.
- **Is “the first cart after the first view” always right?** It is a decision. Somebody may look twice and buy the second time. Agree on the rule before you show numbers.
