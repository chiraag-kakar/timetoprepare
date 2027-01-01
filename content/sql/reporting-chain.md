## The problem

Return the `id` and the `level` of everybody who reports to employee 1, directly or through others. Direct reports have level 1.

## A hint

Begin with the direct reports. Then add the people who report to those found so far.

## The solution

```sql
WITH RECURSIVE team(id, level) AS (
  SELECT id, 1 FROM employees WHERE manager_id = 1
  UNION ALL
  SELECT e.id, t.level + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id
)
SELECT id, level FROM team
```

The first part is the start. The second part runs again and again on the rows that were new in the last round. It stops when nobody new is found.

## What the interviewer asks next

- **What if the data has a circle?** It never ends. `UNION` in place of `UNION ALL` helps only if the rows are equal, and the level changes. Keep the path, or limit the level.
- **Other ways to store a tree?** A path such as `1/2/4`, or a table with all pairs of ancestor and descendant. Reading gets faster, moving a branch gets slower.
