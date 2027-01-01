---
tags: ["idempotency key", "versioning", "backwards compatibility"]
sources: [["Stripe docs, idempotent requests", "https://docs.stripe.com/api/idempotent_requests"]]
---

**Stripe** processes payments for other companies. Two ideas from its interface are now used everywhere: safe repeating with a key, and versions that never surprise old customers.

## Never charge twice
A shop sends "charge 20 euros", and the connection breaks. Did the payment go through? The shop does not know. If it asks again, the customer may pay twice. If it does not, perhaps nobody has paid.

The solution: the shop creates a unique key **before** the first attempt and sends it along as `Idempotency-Key`. Stripe stores the result under this key. If the same key comes again, it returns the same answer and does **not** charge again. If the same key arrives with a different amount, it reports an error.

Think of a cloakroom ticket: with the same ticket you always get the same coat, no matter how often you ask.

The key must be stored **together with the work** in one transaction. If the program crashed between "charged" and "key stored", the problem would be back.

## Versions by date
Stripe names versions of its interface by date. A customer stays on the version with which they began. Inside, there is only the newest form. For older customers, small converters translate the answer back step by step.

## Four cases that your implementation has to survive

| What happens | Right answer |
|---|---|
| Same key, first request finished | the stored answer, also if it was an error by the card |
| Same key, first request **still running** | 409, "please wait", never carry it out a second time |
| Same key, **different** content | an error, because the client has a bug |
| Crash in the middle | the next attempt continues or asks the bank, with the same key |

Case 2 is forgotten most often. Two requests arrive within 5 ms, both look for the key, both find nothing. So insert the key **first**, with a UNIQUE rule. One succeeds, the other one gets an error and waits:
```sql
INSERT INTO idempotency (key, request_hash, state) VALUES ($1, $2, 'running')
ON CONFLICT (key) DO NOTHING;          -- 0 rows: somebody else was faster
```

**How long do you keep keys?** Longer than the longest repetition. A day is usual. If a client tries again after a week, it counts as a new request, so write this into the documentation.

**What you can copy**: the client creates the key **before** the first attempt and stores it. If it creates a new one for each attempt, everything here is useless.

**What not**: versions by date, if you have three known customers. Then write to them. It is worth it with thousands of strangers.

## Interview questions
**How would you make a payment API safe to retry?** With a key for each **intention**, created by the client. In the database: a table with the key as a unique column, a fingerprint of the content, the state and the answer. When a request comes, first try to insert the key. If it works, do the work and store the result. If the key exists and is finished, return the stored answer. If it is still being worked on, answer "please try again shortly". For calls to the bank, pass on a key as well.

**How can an API change for ten years without breaking anyone?** Prefer to **add** only: new optional fields break nobody. For real changes, a new version, while the old one continues to work. Keep only one internal form and translate at the edge, so that your core does not become full of special cases. Measure who still uses old versions, and announce long in advance.

**A user clicks "Pay" twice. Same key or a new one?** The same one, because it is the same intention. Create the key when the payment page opens and not at each click.
