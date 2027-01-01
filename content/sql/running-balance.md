## The problem

For each movement return `id`, `account_id` and the balance of this account directly after it. Every account starts at 0.

## A hint

A sum with an order becomes a running sum.

## The solution

```sql
SELECT id, account_id,
       SUM(amount) OVER (PARTITION BY account_id ORDER BY day, id
                         ROWS UNBOUNDED PRECEDING) AS balance
FROM movements
```

`PARTITION BY` begins anew for each account. Sort by `day` **and** `id`. If you sort only by day, all movements of a day count as equal, and each of them already shows the balance at the end of the day.

## What the interviewer asks next

- **What does the default frame do?** With `ORDER BY` and no frame it is `RANGE`: rows with an equal sorting value come in together. `ROWS` counts single rows.
- **Was the account ever below 0?** Wrap the query and look for a negative balance.
