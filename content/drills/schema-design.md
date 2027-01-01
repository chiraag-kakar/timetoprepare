---
title: "Schema design drills"
---

Ten minutes each. Write the tables with keys, then the two most important queries, then the index for each. At last ask: what happens when two people do it at the same time? Background: [Normalisation](/lessons/normalisation-and-when-to-break-it) and [Choosing the right index](/lessons/choosing-the-right-index-b-tree-gin-gist-brin).

## Seats in a cinema. Nobody may book the same seat twice.

```
show(id, film_id, hall_id, starts_at)
seat(id, hall_id, row, number)
booking(id, user_id, show_id, status, expires_at)
booking_seat(show_id, seat_id, booking_id, PRIMARY KEY(show_id, seat_id))
```

The **primary key** is the whole solution. Two bookings for the same seat and show cannot both be stored, no matter how many servers ask. A reservation that has expired is deleted in the same transaction in which the seat is taken anew.

Index: `booking(user_id, show_id)` for “my tickets”.

## Who follows whom, with 500 million users.

```
follow(follower_id, followed_id, since, PRIMARY KEY(follower_id, followed_id))
INDEX (followed_id, follower_id)
```

Two questions, two orders: “whom do I follow” and “who follows me”. Without the second index, the second question reads everything.

When you divide the data by `follower_id`, the second question must ask all parts. So the table is often stored twice, once in each order. The numbers are kept separately, because counting 80 million rows for each visit is too slow.

## Products with very different properties: shoes have a size, books have pages.

Three ways:

1. One table with a column for everything: hundreds of empty columns.
2. `property(product_id, name, value)`: flexible, but each filter needs another join, and all values are texts.
3. **Common columns plus one JSON column**: `product(id, name, price, category_id, attributes JSONB)` with a GIN index.

Choose the third for most shops. What everybody filters by, such as the brand, becomes a real column. For the search itself, a search index is better anyway.

## Money in accounts. Nothing may disappear.

```
account(id, owner_id, currency)
transfer(id, idempotency_key UNIQUE, created_at)
entry(id, transfer_id, account_id, amount, created_at)
```

Each transfer has at least two entries whose sum is 0. Entries are **never changed**. A mistake is corrected with a new transfer. The balance is the sum of the entries, and a stored balance is only a copy that is updated in the same transaction. See [digital wallet](/lessons/design-a-digital-wallet-with-a-double-entry-ledger).

Index: `entry(account_id, created_at)`.

## Comments with answers to answers.

```
comment(id, post_id, parent_id, author_id, body, created_at, path)
INDEX (post_id, path)
```

`parent_id` is simple, and a recursive query reads the tree. With `path` such as `0001.0004.0002` one single query reads the whole conversation in the right order.

Deleting: keep the row and empty the text, otherwise the answers hang in the air. Limit the depth on the screen, and not in the data.

## A history of prices. What did the lamp cost on 3 May?

```
price(product_id, valid_from, valid_to, amount, PRIMARY KEY(product_id, valid_from))
```

Query: `WHERE product_id = ? AND valid_from <= ? AND (valid_to IS NULL OR valid_to > ?)`.

Two prices must not overlap. PostgreSQL can guarantee this with a range and an exclusion constraint. The order stores the price that was paid anyway: it is a fact of the order and not of the product.

## Many companies in one database. Nobody may see the data of another.

Each table gets `tenant_id`, and it is the **first** column of every key and index: `PRIMARY KEY(tenant_id, id)`. Foreign keys contain it, too. So a row can never point to another company.

In PostgreSQL, row-level security adds the condition to every query, even if somebody forgets it. Very large customers get their own database. See [Multi-tenant architecture](/lessons/multi-tenant-architecture).

## A calendar with meetings that repeat.

```
event(id, calendar_id, starts_at, ends_at, time_zone, rule)      rule: FREQ=WEEKLY;BYDAY=MO
exception(event_id, original_start, new_start, new_end, cancelled)
```

Do not store each Monday for ever. Store the rule and calculate the dates for the week that is shown. Exceptions are stored on their own.

Store the **local time and the time zone**, not only UTC. “Every Monday at 9” must stay at 9 when the clocks change.

## Likes: one per person, and the number is shown everywhere.

```
like(post_id, user_id, created_at, PRIMARY KEY(post_id, user_id))
post(…, like_count)
```

The key prevents a double like. Insert with `ON CONFLICT DO NOTHING` and raise the number only if a row was really added, in the same transaction.

For a very popular post this one row becomes a queue. Then collect the changes and write once per second. See [like counter](/lessons/design-a-like-counter).

## A queue of jobs in the database.

```
job(id, type, payload, state, run_at, attempts, locked_until)
INDEX (run_at) WHERE state = 'ready'
```

Take a job: `SELECT … WHERE state = 'ready' AND run_at <= now() ORDER BY run_at LIMIT 1 FOR UPDATE SKIP LOCKED`. Several workers then never wait for each other.

The partial index stays small, although millions of finished jobs are in the table. Delete or move these regularly. If a worker dies, `locked_until` gives the job back. Therefore every job must be safe to run twice.
