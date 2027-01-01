## The problem

Return the names of all employees who earn at least as much as their direct manager.

## A hint

You need two rows of the same table at the same time.

## The solution

```sql
SELECT e.name
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary >= m.salary
```

Give the table two names: `e` for the employee and `m` for the manager. The boss has no manager and disappears in the inner join, which is right here.

## What the interviewer asks next

- **Show everybody with the name of the manager?** `LEFT JOIN`, otherwise the boss is missing.
- **How many people report to each manager?** Group by `manager_id`.
