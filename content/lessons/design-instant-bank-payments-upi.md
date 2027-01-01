---
tags: ["switch", "two-phase flow", "reversal", "idempotency", "settlement"]
sources: [["Azure Architecture Center: circuit breaker", "https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker"], ["Azure Architecture Center: compensating transaction", "https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction"]]
---

**The question.** Design a national system for payments between any two banks by phone, like UPI in India: 700 million payments a day, an answer within a few seconds, day and night, with 600 banks of very different quality.

## Who is involved
Ann (bank A) sends 500 rupees to `ben@bankb`. We are the **switch** in the middle. We hold no money. We make sure that bank A takes exactly 500 and bank B gives exactly 500.

## The numbers
- 700 million a day = 8,100 per second, about 25,000 at peak.
- About 8 messages for each payment: **200,000 messages per second**.
- If only one payment in a thousand ends unclearly, that is 700,000 cases a day. So clearing them up has to be automatic.

## The design

```diagram
p (0,0) Payer app
s (1,1) Switch
d (1,0) Directory
a (0,2) Payer bank
b (2,2) Payee bank
c (2,1) Settlement
o (1,2) Disputes
p -> s
s -> d
s -> a
s -> b
s -> c
s -> o
```

1. Ann enters the amount and her PIN. The PIN is encrypted on the phone so that only her bank can read it.
2. The switch looks up `ben@bankb` in the directory: bank B, account so-and-so.
3. It creates the payment with a unique number and saves it.
4. To bank A: "Take 500 from Ann." Answer: done.
5. To bank B: "Give Ben 500." Answer: done.
6. Tell both: successful.

Before each message, the state is saved on several machines. If the switch crashes, another machine knows exactly where to continue.


## The interface and the data

### The interface

```wrap
pay(txn_id, from, to, amount, encrypted_pin)
collect(txn_id, ...)
checkStatus(txn_id)
reverse(txn_id)
settlementFile(cycle)
```

### Data tables

```wrap
txn(id PK, payer, payee, amount, state, debit_ref, credit_ref, updated_at)
step(txn_id, n, kind, request, response, at)
net(bank, cycle, sum)
case(txn_id, reason, due_at)
```

## Rollout, cost and end
- **Rollout**: begin with a few good banks and small limits per payment. A bank is only let in after it has passed a test, including failures and late answers. Raise the limits when the share of unclear payments stays low.
- **Cost**: the messages cost little. The clearing of unclear cases, the support and the certification of hundreds of banks cost much more.
- **Owner**: the switch owns the rules and the time limits. Each bank owns its accounts and must answer within the agreed time. Who pays for an unclear case is written in the contract, and not decided afterwards.
- **It stops making sense** if only a handful of banks take part, because then direct connections are simpler. And for very large amounts, which are better settled one by one through the central bank.

## A failure, step by step
The bank of the receiver does not answer within the time limit.

1. The payer's bank has already deducted the money.
2. The switch does not know: was it credited, and the answer got lost? Or did it never arrive?
3. Whoever now gives the money back risks that both have it. Whoever does nothing risks that nobody has it.

So the state is called **"unclear"**, and exactly this is shown to the user: "Is being checked, please do not pay again." The switch asks with the same number, after 10 seconds, 1 minute, 10 minutes. What remains unclear is decided by the comparison of the lists of both banks. For each step, there is a time limit and a fixed answer after it. Measure the share of "unclear" per bank: if it rises above 0.5%, slow this bank down.

## Interview questions
**The payer was charged, the receiver got nothing. What happens?** The order is fixed: first take, then give. There are two cases. *Bank B refuses* (account closed): the switch tells bank A to return the money, and repeats this until it is confirmed. *Bank B does not answer*: the money may have arrived. So do **not** simply return it, otherwise both would have it. The state is "unclear". Ask bank B again and again: "What happened to number X?" As soon as it answers, finish or return. Ann sees "in progress" and not "failed". Every bank has to remember the number and its answer, so that repeating does no harm.

**One large bank is slow. How do you keep the rest alive?** Each bank has its own limited connections and queue. If bank C is slow, only its share fills up. A **circuit breaker** recognises the errors and refuses new payments with this bank immediately, **before** Ann is charged. The app shows: "Bank C has problems at the moment." It is tested regularly with a few payments whether it works again.

**When does real money move between the banks?** Not with each payment. All day long we only count: A owes B 500, B owes A 300. Several times a day, we calculate for each bank **one** number: how much does it get or pay in total? This is transferred through the central bank. Millions of payments become a few hundred transfers. So that no bank can owe more than it can pay, it must have deposited a security, and there is an upper limit.

**How do you test a change in a system that must never stop?** Three layers. A test environment with simulated banks that are deliberately slow, faulty and silent. Then the new version runs along silently with real messages, and its decisions are compared. Then 0.1% of the payments, one bank after another. Old and new must be able to run at the same time, and going back must be possible at any moment.

**An entire data centre fails.** Two are always running at the same time, and each payment belongs to one of them by its number. If one fails, the other takes over. Payments that were just being processed are cleared up by asking the banks.

**How do you protect people against fraud?** Always show clearly "you are **paying**". A new device can only send small amounts for the first day. The first payment to an unknown recipient is delayed if it is unusually large.

## What is expected at each level

**Mid.** Draws payer bank, switch and payee bank with debit and credit.

**Senior.** Handles unknown states, reversals, doubles and slow banks.

**Architect.** Designs the scheme itself: rules, liability, settlement risk, certification of banks, and changes over years.
