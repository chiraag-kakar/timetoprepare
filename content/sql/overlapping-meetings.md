## The problem

Return all pairs of meetings that overlap, as two ids, the smaller one first. If one ends exactly when the other begins, they do not overlap.

## A hint

Join the table with itself. Make sure that each pair appears only once.

## The solution

```sql
SELECT a.id, b.id AS other
FROM meetings a
JOIN meetings b ON a.id < b.id
WHERE a.start < b.stop AND b.start < a.stop
```

`a.id < b.id` removes the pair of a meeting with itself and the mirrored pairs. The condition with two comparisons covers all cases, also when one lies inside the other.

## What the interviewer asks next

- **How do you prevent double bookings?** PostgreSQL has an exclusion constraint on ranges. A check in the program is not enough, because two requests can check at the same time.
- **Is this fast?** All pairs are compared: n². For many rows use a range index or the next problem.
