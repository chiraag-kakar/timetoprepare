---
sources: [["PostgreSQL: constraints", "https://www.postgresql.org/docs/current/ddl-constraints.html"], ["Azure Architecture Center: materialized view", "https://learn.microsoft.com/en-us/azure/architecture/patterns/materialized-view"]]
---

A school writes the phone number of the teacher next to every pupil. The teacher gets a new number. Somebody changes 28 of 30 rows. Which number is right now?

**Normalisation** means: each fact stands in **one** place. Everybody else refers to it.

## One table, three errors

| order | customer | city | product | price | qty |
|---|---|---|---|---|---|
| 81 | Ann | Berlin | Pen | 2 | 10 |
| 81 | Ann | Berlin | Book | 20 | 1 |
| 95 | Ben | Rome | Pen | 2 | 3 |

- **Changing**: Ann moves. Two rows have to change. If one is forgotten, she lives in two cities.
- **Inserting**: a new product that nobody has bought yet cannot be stored.
- **Deleting**: if Ben's order is deleted, we no longer know that Ben exists.

## The three steps, as questions
Ask about each column: **what does it depend on?**

1. **First normal form**: one value per cell. Not "Pen, Book" in one cell.
2. **Second**: it depends on the **whole** key. The key here is (order, product). The price depends only on the product, the customer only on the order. So move them out.
3. **Third**: it depends on **nothing but** the key. The city depends on the customer and not on the order. Move it out.

The result: `customers(id, name, city)`, `orders(id, customer_id)`, `products(id, name, price)`, `order_items(order_id, product_id, qty)`.

An old memory aid: every column depends on the key, the whole key, and nothing but the key.

## The database keeps the rules, not your code
```sql
CREATE TABLE order_items (
  order_id   bigint REFERENCES orders(id) ON DELETE CASCADE,
  product_id bigint REFERENCES products(id),
  qty        int    NOT NULL CHECK (qty > 0),
  paid_cents bigint NOT NULL,
  PRIMARY KEY (order_id, product_id)
);
```
Code has ten places that write. One of them forgets the check. A constraint does not forget.

## Look at `paid_cents`
Is it not redundant, since the price is already in `products`? **No.** The price of today and the price that Ann paid in March are two different facts. If you only refer to the product, an old invoice changes when the price rises. This is the question that many candidates get wrong.

## When a copy is right (denormalisation)
A list of orders shows the number of items. Counting costs 50 ms per page and is called 2,000 times per second.

1. **Measure first.** Perhaps an index is missing.
2. Then store `item_count` in `orders`.
3. Decide **who keeps it right**: the same transaction, a trigger, or a job in the background.
4. Write a query that finds deviations, and run it every night.

Without step 3 and 4, you do not have an optimisation but an error that has not been noticed yet.

| Copy it | Do not copy it |
|---|---|
| is read 100 times more often than changed | changes all the time |
| may be a minute old | has to be right at once (money, stock) |
| can be calculated again from the original | there is no original any more |

## Interview questions
**How far do you normalise?** Third normal form for everything that is written. Copies only with a measured reason, an owner and a check.

**Is a JSON column a violation?** If you never search or join by its contents: no, it is one value. As soon as you filter by `data->>'city'` every day, `city` is a column that is hiding.

**Why do warehouses do the opposite?** There, data is written once and read a thousand times. Wide tables save joins, and nobody changes single rows. See [slowly changing dimensions](/lessons/data-that-changes).

**What about two services that both need the customer's name?** One of them owns it. The other one keeps a copy, updated by events, and knows that it can be some seconds old.
