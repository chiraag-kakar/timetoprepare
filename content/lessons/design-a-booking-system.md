---
tags: ["reservation hold", "optimistic locking", "waiting room"]
sources: [["PostgreSQL: explicit locking", "https://www.postgresql.org/docs/current/explicit-locking.html"], ["Amazon Builders' Library: making retries safe with idempotent APIs", "https://builder.aws.com/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis"]]
---

**The question.** Design Ticketmaster or BookMyShow. No seat may be sold twice, even when a million people arrive at once.

## What we need
- Search for events and see free seats.
- Choose seats, hold them for a few minutes, pay.
- **Never** sell a seat twice.
- Fair and stable when a big concert goes on sale.

## The numbers
A normal day: 1 million tickets = 12 per second. A big concert: 1 million people at 10:00 for 50,000 seats. So 950,000 will go away empty-handed. The task is less to serve everybody quickly than to handle the rush in an orderly way.

## The design

```diagram
a (0,0) Ann
s (1,0) Search
h (1,1) Hold
d (2,1) Seats
p (2,0) Payment
t (3,1) Ticket
a -> s
a -> h
h -> d
a -> p
p -> d
d -> t
```

**Normal process**
1. Search: from a copy (search index, cache). It may be a few seconds old.
2. Ann chooses seat 14C. The service tries to **hold** it, for 10 minutes.
3. She pays. The payment has a unique key.
4. Success: the booking becomes final, and the ticket is created.
5. If 10 minutes pass without payment, the seat is free again.

**Holding in one step**

```sql
UPDATE seats
SET held_by = 'ann', held_until = now() + interval '10 minutes'
WHERE id = '14C' AND sold = false
  AND (held_until IS NULL OR held_until < now());
```

If one row was changed, she has it. If none, somebody was faster. Two people can press at the same moment, the database deals with them one after the other, and only one succeeds. We do not need any additional lock.

Because the condition itself checks whether the time has expired, no cleaning job has to run on time.


## The interface and the data

### The interface

```wrap
GET /availability?room=…&from=…&to=…
POST /holds {room, from, to} → expires_at
POST /bookings {hold_id, payment}
```

### Data tables

```wrap
inventory(room_type, night, total, booked) PK (room_type, night)
bookings(id, room_type, from, to, state)
holds(id, room_type, from, to, expires_at)
```

## Going deeper
**Several seats at once.** All in one transaction, or none. Always lock them in the **same order**, for example by number. Otherwise Ann holds A and waits for B, while Ben holds B and waits for A: a **deadlock**.

**Hotels are different.** There you do not book room 14, but "one double room". Count for each night: `booked = booked + 1 WHERE booked < total`. For five nights, change five rows in one transaction. If one night is full, undo everything.

**The waiting room.** For big sales, people first reach a simple page from the CDN. They get a random position at 10:00 (not in order of arrival, otherwise bots win). We only let in as many as the booking system can handle, for example 500 per second, with a signed ticket. So behind it there is always calm.

## The rule stands next to the operation

| Rule | Where it is enforced |
|---|---|
| Only one person holds a seat | the condition in the `UPDATE` above |
| A seat is sold at most once | unique key on (event, seat) in the bookings |
| Only the holder can buy | `... AND held_by = 'ann'` when completing |
| Paid once | the key of the payment is the number of the booking |

Completing is again a single step with a condition, and not "first check, then write":

```sql
UPDATE seats SET sold = true
WHERE id = '14C' AND sold = false AND held_by = 'ann';
```

It does not ask whether the time has expired. If nobody else has taken the seat in the meantime, Ann may have it, even if she is two seconds late.

## Traced: the payment arrives too late
1. 10:00:00 Ann holds 14C until 10:10.
2. 10:09:50 She pays. The bank is slow.
3. 10:10:00 The hold expires. Nothing happens, because no job runs. The seat **may** only now be taken by somebody else.
4. 10:10:03 Ben takes it: his `UPDATE` finds an expired hold. `held_by = 'ben'`.
5. 10:10:07 The bank reports: Ann has paid.
6. The service tries to complete the purchase. The condition `held_by = 'ann'` does not fit. **0 rows changed.**
7. So: book a refund with the key `refund-<booking>`, and tell Ann immediately. Offer her similar seats.

If Ben had not come in step 4, step 6 would have worked, and Ann would never have noticed anything.

The message from the bank can also arrive **twice**. The second one finds a booking that is already completed or already refunded, and does nothing. So each booking has a state, and only these steps are permitted: held → paid → completed, or held → paid → refunded.

**A worker cleans up.** Every minute, it looks for bookings that have been "paid" for more than two minutes without being completed or refunded. This happens if the service crashes between steps 5 and 6. It carries out step 6 again. Because each step has a condition or a key, this does no harm.

## When something fails
- **Paid, but the hold had just expired**: try to get the seat again. If it is gone, refund automatically and apologise. To make it rare: give a few minutes of reserve after payment has begun.
- **The payment answer does not arrive**: state "being checked", the seat stays held, and a worker clears it up.
- **The database for this event is overloaded**: the waiting room lets in fewer. Other events are on other parts and notice nothing.

## Common wrong answers
- Reading “free” and then writing “taken” in two steps.
- Holding a database lock while the customer looks for the credit card.
- A job that frees old holds as the only protection.

## Interview questions
**Lock, version or condition: which do you choose?** The **condition** in the update, as above: one step, no waiting. A **lock** (`SELECT ... FOR UPDATE`) if you have to calculate a lot between reading and writing. A **version number** if a lot of time passes in between. In addition, a unique key on (event, seat) in the bookings table, as a last safeguard.

**The seat map shows 14C as free, but it is taken. Is that a mistake?** No. The map is a copy, a few seconds old. The truth is checked when holding. Say in a friendly way: "Somebody was just faster," and refresh the map.

**How do you handle bots?** Waiting room with a random position, a limit per account and card, tickets tied to a name, and a check for conspicuous behaviour. You cannot stop them completely.

**Hotels sell more rooms than they have. How do you build that in?** This is called overbooking and is a business decision: total = 100, allowed = 103. In the code, only the limit in the condition changes.

## What is expected at each level

**Mid.** Tables for rooms and bookings, a transaction that prevents double booking, and a hold with a time limit.

**Senior.** Compares locks, versions and constraints, avoids deadlocks, and handles late payments.

**Architect.** Plans overbooking as a business rule, several sales channels with different speeds, and sales events with a waiting room.
