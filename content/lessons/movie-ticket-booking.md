---
tags: ["concurrency", "hold with expiry", "atomicity"]
sources: [["PostgreSQL: explicit locking", "https://www.postgresql.org/docs/current/explicit-locking.html"]]
---

**The question.** Design BookMyShow at class level. Somebody chooses several seats, holds them for five minutes and pays. Either all seats or none. What happens if two people click at the same millisecond?

## Requirements
- Show the free seats of a show.
- Hold several seats together.
- Confirm within 5 minutes, otherwise they become free again.
- Never sell a seat twice.

## The classes
- **Show**: knows the seats, the holds and a lock. Can do `free`, `hold` and `confirm`.
- **Seat**: sold? In which hold?
- **Hold**: who, which seats, until when.
- **Booking**: a paid hold. Never changes again.

```classes
S (1,0) Show
T (0,0) Seat
H (1,1) Hold
B (2,1) Booking
M (2,0) Movie
S has T
S has H
S uses M
S uses B
```

## How we get there
With only "free" and "sold", there is a problem: while Ann is typing in her card number, Ben buys the seat. So we need a third state in between: **held**, belonging to one person and with an end time.

Do we need a clock that releases seats after 5 minutes? No. When somebody looks, we check: is the hold past its end? Then it simply counts as free. No timer, no background program.

## The complete code
[[class-design]]

## Walk through an example
At 20:00 Ann holds A1 and A2 until 20:05. At 20:01 Ben wants A2 and A3. First check **all**: A2 is held, so Ben gets nothing, and A3 stays free too. At 20:06 Ben tries again: Ann's hold has expired, so both are free. He gets them. At 20:07 Ann wants to pay: her hold is no longer valid. Refused.

## What typically breaks, and a test for it
Ann wants seats 5 and 6, Ben clicked on 6 first and then on 5. Each one locks seat by seat, in the order of the clicks. Ann has 5 and waits for 6, Ben has 6 and waits for 5. Both wait for ever. So always lock in **sorted** order. The second error: the hold runs out while Ann is paying. Extend it when paying begins, and check again when confirming. If the seat has gone, give the money back automatically. Test with 100 threads and one seat: exactly one booking.

## Interview questions
**Two users click at the same millisecond.** Both threads reach `hold`. Only one gets the **lock**, the other waits. The first checks all the seats, notes the hold and releases the lock. Then the second one checks, and sees that they are taken. What matters: **checking and noting are within the same lock**. If you checked outside, both could see "free".

**One lock for the whole cinema?** No, one for each show. Two shows never share a seat, so they do not have to wait for each other.

**The payment takes 3 seconds. Do you keep the lock during this time?** Never. The hold protects the seat, not the lock. Pay outside, and then call `confirm`, which briefly takes the lock again.

**Paid, but the hold expired one second before.** First only **reserve** the amount on the card. Then `confirm`. Only if this works is the money really taken. Otherwise release it.

**Different prices for seats?** An interface `Pricing` that knows the type of seat, the day and the time.

## The same question at large scale
Normally 4 tickets per second. At the start of a huge film, a million people in ten minutes.

```diagram
u (0,1) People
w (1,0) Queue
b (1,1) Browse
h (2,1) Booking
d (3,1) Seats
p (2,2) Payments
n (3,2) Tickets
u -> w
u -> b
w -> h
b -> h
h -> d
h -> p
h -> n
```

The locks in memory no longer work, because there are many servers. The database takes on their role: an `UPDATE` with the condition "free or expired". Only one succeeds. A **waiting room** in front lets in only as many people as the database can handle. The seat map comes from a cache and may be slightly old. The truth is decided when holding.
