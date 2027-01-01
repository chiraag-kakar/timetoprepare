## The problem

Return the `owner` of each account whose balance was below 0 after at least one movement.

## A hint

The balance today is not enough. You need every moment.

## The solution

```sql
WITH steps AS (
  SELECT account_id,
         SUM(amount) OVER (PARTITION BY account_id ORDER BY day, id ROWS UNBOUNDED PRECEDING) AS balance
  FROM movements
)
SELECT a.owner
FROM accounts a
WHERE EXISTS (SELECT 1 FROM steps s WHERE s.account_id = a.id AND s.balance < 0)
```

`EXISTS` answers yes or no and gives each owner once, no matter how often it happened.

## What the interviewer asks next

- **On which day for the first time?** `MIN(day)` of the rows below 0.
- **How do you prevent it in the first place?** Not with a report: with a check inside the transaction that takes out the money.
