---
tags: ["idempotency", "double-entry ledger", "reconciliation", "saga"]
sources: [["Stripe docs, idempotent requests", "https://docs.stripe.com/api/idempotent_requests"], ["Amazon Builders' Library: making retries safe with idempotent APIs", "https://builder.aws.com/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis"]]
---

**The question.** Design the payment flow of a marketplace: charge the buyer, pay the seller, support refunds. No customer may ever be charged twice.

## What we need
**Functions**
- Take a payment for an order.
- Refund all or part.
- Pay out to the seller.
- Prove every movement even years later.

**Qualities**
- Correct is more important than fast.
- Never twice, never lost.
- If something is unclear, it waits. It is never guessed.

## The numbers
10 million payments a day = **115 per second**, 1,000 at peak. This is little for a database. The difficulty here is not the amount, but correctness.

## The design

```diagram
c (0,1) Shop
p (1,1) Payments
k (1,0) Keys
b (2,1) Bank
l (2,2) Ledger
r (3,2) Check
c -> p
p -> k
p -> b
p -> l
l -> r
b -> r
```

We do not move the money ourselves. A payment provider such as Stripe does this. Our job is to instruct them correctly and to keep the books.

**Paying**
1. The shop creates a unique key for this payment and sends the request with it.
2. We store the payment with the state **created**. If the key already exists, we return the old answer.
3. We set the state to **sent** and save it. Only **then** do we call the provider, with the same key.
4. Answer "success": in **one** transaction, we set the state to **paid**, write the entries in the ledger, and put a message for the order service into the outbox.
5. The provider also informs us later with a call (**webhook**). It may come twice, so check whether it is already known.

## The ledger
We never change a balance directly. We write entries that always add up to zero (**double-entry bookkeeping**). For a purchase of 100 euros with a 10 euro fee:

- Provider account: +100
- Seller: −90 (we owe them)
- Our income: −10

Sum: 0. If it is not zero, there is a mistake, and the database refuses. Entries are never deleted or changed. A correction is a new entry.

Amounts are **whole cents**. With decimal numbers in the computer, 0.1 + 0.2 is not exactly 0.3.


## The interface and the data

### The interface

```wrap
POST /payments {amount, currency, order_id} with Idempotency-Key
POST /payments/{id}/refunds
POST /webhooks/provider (signed)
```

### Data tables

```wrap
payments(id, order_id, amount_minor, currency, state, version)
entries(id, transaction_id, account_id, amount_minor) append only, each transaction sums to 0
idempotency(key PK, request_hash, response)
```

## Going deeper
**States as a one-way street.** created, sent, paid, partly refunded, refunded, or failed. Each change checks the old state: `UPDATE ... SET state='paid' WHERE id=7 AND state='sent'`. If no row was changed, somebody else was faster.

**Refund.** This is a separate operation with its own key, not "undo". Check: the sum of all refunds must not exceed the amount paid.

**Card numbers.** They never touch our servers. The provider's form gives us only a token. This saves us most of the strict security rules.

## When something fails
- **Our server crashes after the call to the provider**: the state is "sent". A worker regularly looks for payments that have been in this state for more than a few minutes, and asks the provider.
- **Two payments from the same balance**: lock the account row, or change it only if there is enough money.

## When the answer gets lost
The most important case, "booked, but no answer arrived", is traced step by step on the page about the [digital wallet](/lessons/design-a-digital-wallet-with-a-double-entry-ledger). "Paid, but too late" is on the page about [booking](/lessons/design-a-booking-system).

## Common wrong answers
- “We guarantee exactly once” with an outside provider.
- Amounts as numbers with a decimal point.
- Setting the state to failed after a time-out. The money may have moved.

## Interview questions
**The payment provider times out. Did the charge go through?** We do not know. Both are possible. So: do **not** mark it as failed, and do **not** simply charge again with a new key. The state becomes "unknown". Then ask the provider about the state, or repeat the request with the **same** key. The provider recognises it and does not charge twice. The customer sees "Your payment is being checked", and not an error that invites them to pay again.

**How do you find a missing cent?** With **reconciliation**: every night, we compare the provider's list with our ledger, payment by payment. Each difference gets a type: missing with us, missing with them, wrong amount, fee. Most have a known reason, such as currency rounding. The rest goes to a person. In addition: the sum of all entries must always be zero. If it is not, you know the day and can narrow it down.

**Why not simply store the balance as one number?** Because then nobody can explain how it came about. You may keep it as a quick copy, but the truth is the entries.

**When does the seller get the money?** Not immediately, but after a few days, because the buyer might complain. A payout is again an operation with its own key and state.

## What is expected at each level

**Mid.** Idempotent requests, amounts in whole minor units, clear states, and a webhook that can arrive twice.

**Senior.** Handles unknown results, uses an outbox, a double-entry ledger, and locks or versions on balances.

**Architect.** Plans several providers and routing between them, card data outside your systems, reconciliation, audit, and who may move money by hand.
