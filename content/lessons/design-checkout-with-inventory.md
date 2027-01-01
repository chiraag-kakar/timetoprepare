---
tags: ["reservation", "saga", "oversell", "idempotency"]
sources: [["AWS: saga pattern", "https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/saga.html"], ["Stripe: place a hold on a payment method", "https://docs.stripe.com/payments/place-a-hold-on-a-payment-method"]]
---

**The question.** From the full cart to the confirmed order. Two people must not buy the last lamp. Nobody may pay without an order, and no order may be sent without money.

## What we need
- Reserve the stock, take the payment, create the order.
- No overselling. Exception: some shops accept it for cheap goods and apologise. **Ask.**
- If the payment fails, the goods are free again.
- Pressing twice creates one order.

## The numbers
- 10,000 orders a minute = **170 per second**. With three items each: about 500 changes of the stock per second.
- 2 million products · 30 warehouses = up to 60 million rows of stock, about 6 GB. That is a small database.
- So the amount is not the problem. The problem is that **three systems must agree**: stock, payment, order. And the payment belongs to somebody else.

## The design

```diagram
a (0,0) Ann
c (1,0) Checkout
s (2,0) Stock
p (1,1) Provider
o (2,1) Orders
e (3,1) Events
j (3,0) Cleaner
a -> c
c -> s
c -> p
c -> o
o -> e
j -> o
```

1. Ann presses “Buy”. The app sends the cart and a **key** for this attempt.
2. The checkout service creates the order with the state `pending`.
3. It **reserves** the stock for 15 minutes.
4. It asks the payment provider to **authorise** the amount: the money is blocked and not taken yet.
5. Success: the order becomes `confirmed`, and the reservation becomes a sale. Both are in our own database, so this is one transaction.
6. An event “order confirmed” goes to the warehouse, the email and the statistics.
7. When the parcel leaves, the money is really taken (**capture**).

Each step has an opposite: release the stock, cancel the authorisation, cancel the order. This chain with a way back is called a **saga**. See [sagas](/lessons/distributed-transactions-sagas-and-idempotency).

## The interface and the data

### The interface

```wrap
POST /checkouts {cart, address}   Idempotency-Key → 202 {order_id, status}
GET /orders/{id}
POST /orders/{id}/cancel
```

### Data tables

```wrap
stock(product_id, warehouse_id, on_hand, reserved), PK (product_id, warehouse_id)
reservation(order_id, product_id, warehouse_id, qty, expires_at)
orders(id, customer_id, status, total, currency, idempotency_key UNIQUE)
```

**The reservation in one step:**
```sql
UPDATE stock SET reserved = reserved + 2
WHERE product_id = 81 AND warehouse_id = 4
  AND on_hand - reserved >= 2;
```
One row changed: done. No row: not enough there. Two customers for the last lamp are put in order by the database. No extra lock is needed.

## Going deeper
**Several items.** Reserve them in one transaction, always **sorted by product number**. Otherwise one order holds A and waits for B, and another one holds B and waits for A. That is a deadlock.

**Reserve when?** In the cart: bots empty the shop without paying. After the payment: people pay for something that is gone. So at the start of the checkout, for a short time.

**Number shown on the product page.** It comes from a cache and may be 30 seconds old. “Only 3 left” is a hint. The truth is decided in step 3.

**Which warehouse?** First one that has everything, because one parcel is cheaper than two. Then the nearest. This choice can be changed until the parcel is packed.

## When something fails
- **The payment answers after 30 seconds, or not at all.** The state stays `pending`. Ask the provider again with the same key. Do not say “failed”.
- **The service dies between step 4 and 5.** A job looks every minute for orders that have been pending for more than 5 minutes, asks the provider, and completes or cancels them.
- **The reservation ends while the payment is running.** In step 5, check that it is still there. If not, try to reserve again. If that fails, cancel the authorisation.
- **The event is lost.** It cannot be: it is written into a table in the same transaction and sent from there ([outbox](/lessons/transactional-outbox-and-change-data-capture)).

## Common wrong answers
- Reading the stock, checking it in the program, and then writing. Two requests read “1”.
- One large transaction that includes the call to the payment provider. The rows are locked for seconds.
- Taking the money at once and paying it back when the goods are missing. It costs fees and trust.

## Interview questions
**How do you prevent overselling?** The condition and the change are one statement in the database: reserve only where enough is left. Whoever gets no row was too late. This needs no lock outside of the database.

**Why authorise first and capture later?** Blocked money can be released at once and without a fee. Money that was taken has to be paid back. And in many places you may only take it when the goods are sent.

**One product sells 50,000 times in a minute. Does this still work?** No. One row takes perhaps a few thousand changes per second at most, and this one is needed by all. Then divide the stock of this product into 20 rows, or let people through a queue. That is the [flash sale](/lessons/design-a-flash-sale).

**Would you use a distributed transaction (2PC)?** The payment provider does not take part in it, so it does not help. Inside of our own system we keep stock and order in one database, and then an ordinary transaction is enough. Between systems: a saga with states and a job that cleans up.

## What is expected at each level

**Mid.** Reserves before paying, uses a key against double orders, and releases the stock when the payment fails.

**Senior.** Writes the reservation as one step, orders the locks, and has an answer for every point at which the process can die.

**Architect.** Decides with the business where overselling is cheaper than lost sales, separates promise from stock, and plans for warehouses that report wrong numbers.
