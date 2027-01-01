---
tags: ["double-entry", "immutability", "idempotency", "hot account", "reconciliation"]
sources: [["TigerBeetle: modelling accounts", "https://docs.tigerbeetle.com/coding/data-modeling/"], ["Stripe docs, idempotent requests", "https://docs.stripe.com/api/idempotent_requests"]]
---

**The question.** Design a wallet for 100 million users: load money, pay, send to friends, withdraw. 10,000 transfers a second at peak. Balances are always right, and every cent can be explained to an auditor.

## What we need
- Never lose, double or invent money.
- A balance never falls below zero.
- Every transfer happens exactly once, even if the app sends it twice.
- A history that can never be changed.

## The numbers
10,000 transfers per second · 2 entries = 20,000 rows per second at peak. With 100 million transfers a day: 200 million rows · 200 bytes = 40 GB a day, 15 TB a year. This needs several databases, divided by account.

## The basic idea: double-entry bookkeeping
Money never appears or disappears. It only moves. So each movement has two entries that add up to zero:

- Ann: −20
- Ben: +20

Loading 100 euros from the bank: bank account −100, Ann +100. The sum over the **entire** system is always zero. If it is not, you know immediately that something is wrong.

## The design (both accounts in the same database)

```diagram
a (0,0) App
w (1,0) Wallet
l (2,0) Ledger
b (2,1) Balances
r (1,1) Risk
x (3,0) Bank link
c (3,1) Compare
a -> w
w -> r
w -> l
l -> b
l -> x
x -> c
l -> c
```

In one transaction:
1. Insert the unique key of the transfer. If it exists, return the old answer.
2. Lock both account rows, always the smaller number first.
3. Check: does Ann have at least 20?
4. Write two entries.
5. Adjust both balances.
6. Put a message into the outbox: "Ben, you received 20."

Either everything happens or nothing.

The balance is stored in addition to the entries, so that it can be read quickly. Every night we check whether it matches the sum of the entries.


## The interface and the data

### The interface

```wrap
POST /transfers {key, from, to, amount} → state
GET /accounts/{id}/balance
GET /accounts/{id}/entries?after
POST /transfers/{id}/reverse
```

### Data tables

```wrap
account(id, owner, type, currency, balance, version)
transfer(id, idem_key unique, state, amount, created_at)
entry(id, transfer_id, account_id, amount signed, balance_after, at), the sum over one transfer is 0
```

## The rule stands next to the operation
Each rule about money is worth only as much as the place that enforces it.

| Rule | Where it is enforced |
|---|---|
| Each transfer only once | unique key on `transfer.request_key`, in the same transaction |
| The entries add up to zero | both entries are written together, and a check at the end of the transaction |
| No balance below zero | `UPDATE balance SET amount = amount - 20 WHERE account = 'ann' AND amount >= 20` |
| Nothing is changed afterwards | the program has no right to `UPDATE` or `DELETE` on the entries |

If a rule is only written in the code of the app, it applies until the second program appears.

## Traced: booked, but no answer arrived
1. 12:00:00.000 The app creates the key `k-81` and sends "Ann to Ben, 20".
2. 12:00:00.040 The wallet writes both entries, the balances and `k-81 → done` in **one** transaction. Ann: 80, Ben: 20.
3. 12:00:00.045 The network fails. The answer is lost.
4. 12:00:05 The app gives up. It does **not** know whether the money moved. So it shows "is being checked", and not "failed".
5. 12:00:06 It sends the same request again, with the **same** key `k-81`.
6. The wallet tries to insert `k-81`. The database refuses. It reads the stored answer and returns it: "done, 12:00:00".
7. The app shows "sent". Two entries exist, and not four.

What if it had created a new key in step 5? Then Ben would have 40 and Ann 60, and all rules would still be fulfilled. The books would be balanced **and wrong**. So the key belongs to the **intention** of the person, and not to the attempt.

And if the app never asks again? Then nothing is broken either. The transfer is complete, and Ann sees it when she opens the app the next time. The comparison at night checks the sum. For transfers to a bank, a worker also asks the bank about everything that has been "being checked" for more than a few minutes.

## When something fails
- **The database fails in the middle of a transaction**: nothing was booked. The app repeats with the same key.
- **The bank link does not answer**: the money is on the account "in transit". A worker asks until there is a clear answer, and only then does it go on or come back.
- **The sum over all accounts is not zero**: stop paying out, but keep reading possible, and look for the first day on which it differed.

## Common wrong answers
- One column with the balance and no history.
- Two updates without a transaction.
- Repeating a transfer after a time-out without a key.

## Interview questions
**Why not simply update two balances?** `Ann = Ann − 20; Ben = Ben + 20`. In a transaction, it would even be correct. But later nobody can say **why** Ann has 80. If a mistake happens, you cannot find it. The entries are the evidence. The balance is only a quick summary.

**Sender and receiver are on different shards.** One transaction does not reach across both. So go through an intermediate account: 1. On Ann's database: Ann −20, "in transit" +20, plus a message in the outbox. 2. A worker reads it, and on Ben's database: "in transit" −20, Ben +20, with the transfer's key. If it crashes, it repeats it, and the key prevents double booking. Meanwhile, for perhaps a second, the money is visibly "in transit". It is never lost. If it cannot be credited, it goes back to Ann.

**One shop receives 2,000 payments a second.** Each would have to lock the shop's row, and about 200 per second are possible. Solutions: divide the account into 50 sub-accounts and choose a random one for each payment. For the balance, add up all 50. Or write only the entries and adjust the balance once a second in one sum. For incoming money this is safe, because it can never fall below zero.

**The bank's file and your numbers differ by 3 cents.** Never simply adjust it. Compare line by line by reference until you have found the one that differs. Usually it is a fee, a rounding or a payment on the day boundary. Then book a **correction** with a reason, as a new entry with two lines. If the cause is not clear, the amount goes to a special account "to be clarified", and a person takes care of it.

**The app sends the same transfer twice.** The app creates the key **before** the first attempt. The database allows it only once. The second attempt gets the same answer.

**How do you prevent fraud?** Limits per day, a delay for the first large payment to a new recipient, and a risk check before booking, which can put a transfer on hold.

## What is expected at each level

**Mid.** Uses a transaction, a key against doubles and a history.

**Senior.** Explains double entry, shards with a transit account, hot accounts and reconciliation.

**Architect.** Adds rules of regulators, separation of duties, closing the day, currencies, and what happens when the ledger must stop.
