## The problem

Return the second highest **different** salary. There is always one.

## A hint

Two people can share the highest salary.

## The solution

```sql
SELECT MAX(salary) AS second
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees)
```

The largest value below the largest value. Equal top salaries are no problem. `SELECT DISTINCT salary … ORDER BY salary DESC LIMIT 1 OFFSET 1` is right, too.

## What the interviewer asks next

- **The n-th highest?** `DENSE_RANK() OVER (ORDER BY salary DESC) = n`.
- **And if there is no second one?** The version with `MAX` returns NULL. The version with `OFFSET` returns no row. Ask which one is wanted.
