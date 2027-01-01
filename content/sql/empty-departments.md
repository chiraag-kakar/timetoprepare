## The problem

Return each department `name`, the number of its employees, and its highest salary. A department without employees shows 0 and NULL.

## A hint

Which table must keep all of its rows?

## The solution

```sql
SELECT d.name, COUNT(e.id) AS people, MAX(e.salary) AS highest
FROM departments d
LEFT JOIN employees e ON e.department_id = d.id
GROUP BY d.id, d.name
```

`MAX` of no values is NULL, and `COUNT(e.id)` is 0. This is what the task asks for. Employees without a department do not appear, because the department table leads.

## What the interviewer asks next

- **Show 0 in place of NULL?** `COALESCE(MAX(e.salary), 0)`. But think: “no salary” and “salary 0” are different facts.
- **Employees without a department as their own line?** A `FULL JOIN`, or a second query with `UNION ALL`.
