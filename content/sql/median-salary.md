## The problem

Return the median salary of all employees as one number. With an even number of people it is the average of the two in the middle.

## A hint

Number the rows and compare with the total count.

## The solution

```sql
WITH sorted AS (
  SELECT salary,
         ROW_NUMBER() OVER (ORDER BY salary) AS n,
         COUNT(*) OVER () AS total
  FROM employees
)
SELECT AVG(salary) AS median
FROM sorted
WHERE n IN ((total + 1) / 2, (total + 2) / 2)
```

With 7 rows, (7+1)/2 = 4 and (7+2)/2 = 4: one row. With 8 rows, 4 and 5: two rows. The average covers both cases.

## What the interviewer asks next

- **With a built-in function?** PostgreSQL has `percentile_cont(0.5) WITHIN GROUP (ORDER BY salary)`.
- **Why the median and not the average?** One very high salary moves the average a lot and the median hardly at all.
- **For a billion rows?** An exact median needs sorting. Use an estimate such as t-digest.
