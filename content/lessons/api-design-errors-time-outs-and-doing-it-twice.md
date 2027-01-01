---
tags: ["status codes", "idempotency key", "problem details"]
sources: [["RFC 9457: problem details for HTTP APIs", "https://www.rfc-editor.org/rfc/rfc9457"], ["Stripe: idempotent requests", "https://docs.stripe.com/api/idempotent_requests"], ["RFC 9110: HTTP semantics", "https://www.rfc-editor.org/rfc/rfc9110"]]
checked: "2027-01-01"
---

Ann presses “Pay”. The screen freezes. Was it paid? She presses again. If your interface is not prepared, she pays twice.

Errors are part of the interface, just like the good answers. A good error answers three questions: **whose fault is it, what exactly is wrong, and may I repeat it?**

## The few codes that matter

| Code | Meaning | Repeat? |
|---|---|---|
| 400 | I cannot read this | no |
| 401 | I do not know who you are | after logging in |
| 403 | I know you, but you may not | no |
| 404 | not there, or you may not know that it is | no |
| 409 | does not fit the current state | after loading again |
| 422 | understood, but not possible | no |
| 429 | too fast | yes, after `Retry-After` |
| 500 | our mistake | only if repeating is safe |
| 503 | please come back later | yes, with pauses |

Never answer 200 with `{"error": …}` inside. Every cache, every monitor and every library then believes that all is well.

## The body
```json
{
  "type": "https://api.example.com/errors/insufficient-stock",
  "title": "Not enough in stock",
  "status": 422,
  "detail": "Only 2 of “Lamp” are left.",
  "trace": "a81c92"
}
```
This is the format of RFC 9457. Programs look at `type`. It never changes. People read `title` and `detail`. Support searches for `trace` in the logs. No SQL, no stack trace: they help attackers.

## A time-out is not an error, it is a question
The client does not know: did the request not arrive, or only the answer? With 1,000,000 payments a day and 0.1 % time-outs, this happens **1,000 times a day**. So the client must be able to repeat safely.

- `GET`, `PUT` and `DELETE` are **idempotent** by design: twice has the same effect as once.
- `POST` is not. It needs a key.

## The idempotency key, step by step
```
POST /payments
Idempotency-Key: 5f1c…        made by the client, once per click
```
1. The server tries to insert the key. The key is unique.
2. New: do the work and store the answer with the key, in the **same transaction**.
3. Known and finished: return the stored answer.
4. Known and still running: 409, try again in a moment.
5. Known, but with another content: 422. Something is wrong in the client.

**The failure to avoid:** look first, then insert. Two requests look at the same moment, both find nothing, both pay. The unique index decides, and not your `if`.

Keep keys for at least as long as clients repeat, usually 24 hours or more. 1,000,000 keys a day with 1 KB each is 1 GB. That is cheap.

**When you do not need a key:** for reading, and when the data has its own natural key, such as “one booking per seat and show”.

## Common mistakes
- A new key for each attempt. Then it protects nothing.
- Repeating at once and without an end.
- A list of errors that says only “invalid”. Name the field.

## Interview questions
**PUT or POST?** PUT when the client knows the address and sends the complete object: twice is the same as once. POST when the server creates something new or starts an action. Then a key makes it safe.

**The payment provider times out. What do you answer?** Not “failed”. Store the payment as “pending”, answer 202, and ask the provider with the same key until it is clear. The worst answer is a wrong “failed”, because the customer pays again.

**Where do you store the idempotency keys?** In the same database as the payment, so that both are written in one transaction. In Redis, the key could be there and the payment not, or the other way round.

**Which information do you never put into an error?** Whether an email address exists, internal names, queries, and data of others. “Email or password is wrong” is less friendly and safer.
