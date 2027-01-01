## The problem

For each department, return the department `name`, the employee `name` and the `salary` of everybody whose salary is among the **two highest different** salaries there.

## A hint

`ROW_NUMBER`, `RANK` or `DENSE_RANK`? Try them with 200, 150, 150, 120.

## The solution

```sql
SELECT department, name, salary
FROM (
  SELECT d.name AS department, e.name, e.salary,
         DENSE_RANK() OVER (PARTITION BY d.id ORDER BY e.salary DESC) AS place
  FROM employees e
  JOIN departments d ON d.id = e.department_id
)
WHERE place <= 2
```

For 200, 150, 150, 120: `ROW_NUMBER` gives 1, 2, 3, 4. `RANK` gives 1, 2, 2, 4. `DENSE_RANK` gives 1, 2, 2, 3. Only the last one counts different salaries. A window function cannot stand in `WHERE`, so you need the outer query.

## What the interviewer asks next

- **Exactly two people, no matter what?** `ROW_NUMBER` with a second sorting rule, so that the result is always the same.
- **How do you do this without windows?** Count for each employee how many different higher salaries exist: fewer than 2.
