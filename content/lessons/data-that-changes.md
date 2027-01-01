---
sources: [["Kimball Group: dimensional modeling techniques", "https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/"]]
---

In the shop's database there is only the **present**: Ann lives in Madrid. Reports ask about the **past**: how much did we sell in Berlin in March? If you simply overwrite, last year's numbers change afterwards, and nobody can explain why.

## Three ways

| Type | What happens | The March report for Berlin |
|---|---|---|
| 1: overwrite | only Madrid exists | Ann's purchases move to Madrid. **Wrong** |
| 2: new row | Berlin until 14 May, Madrid from 14 May | right |
| 3: additional column | `city`, `previous_city` | right for one change, not for two |

Type 2 is the standard for everything that appears in reports. Type 1 is right for **corrections**: a typing error was never true.

## Type 2 in practice

| customer_key | customer_id | city | valid_from | valid_to | current |
|---|---|---|---|---|---|
| 501 | 42 | Berlin | 2024-01-10 | 2026-05-14 | no |
| 877 | 42 | Madrid | 2026-05-14 | 9999-12-31 | yes |

`customer_key` is an artificial number (**surrogate key**). Each sale stores the key that was valid **at that moment**: 501 in March, 877 in June. So a simple join gives the right city, without comparing dates.

The end is exclusive: `valid_from <= day AND day < valid_to`. If both ends counted, 14 May would exist twice.

## The load, as one step
```sql
-- 1. close the old version of everything that changed
UPDATE dim_customer d SET valid_to = s.changed_at, current = false
FROM staging s
WHERE d.customer_id = s.id AND d.current AND d.city IS DISTINCT FROM s.city;
-- 2. add a new version for changed and new ones
INSERT INTO dim_customer (customer_id, city, valid_from, valid_to, current)
SELECT s.id, s.city, s.changed_at, '9999-12-31', true
FROM staging s LEFT JOIN dim_customer d ON d.customer_id = s.id AND d.current
WHERE d.customer_id IS NULL;
```
Both in **one** transaction. If you run it twice, the second time changes nothing: after the first run, the current row is already the same. `IS DISTINCT FROM` also compares NULL correctly.

## When something fails
**A sale arrives before the customer.** The order is there, the customer only comes with the next load. Do not throw the sale away. Create a placeholder with "unknown" and fill it in later.

**A change arrives late.** On 20 May you learn that Ann moved on 2 May. The versions have to be divided, and the sales since then must get a different key. This is laborious, so decide with the business from how many days back it is worth it.

**The table explodes.** "Last login" was included as an attribute and creates a new version every day. Only attributes that reports group by belong in type 2.

## Interview questions
**What is a star schema, and what is the "grain"?** Facts in the middle, dimensions around them. The **grain** says what one row means: "one item on a receipt". Decide this first and write it down. Most wrong sums come from mixing two grains in one table.

**Fact or dimension?** What you add up is a fact (amount, quantity). What you group by is a dimension (city, product, day).

**Would you not simply store a complete copy every day?** Often yes. Storage is cheap, the logic is trivial, and you can look at any day. With 100 million customers and few changes it becomes wasteful. Then type 2.

**The deleted customer?** Mark them as deleted and close the version. If they have a right to be forgotten, replace name and address, but keep the row, so that the sums stay right.
