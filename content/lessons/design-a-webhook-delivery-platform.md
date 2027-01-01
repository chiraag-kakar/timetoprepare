---
tags: ["at-least-once", "back-off", "HMAC signature", "dead letter queue"]
sources: [["Standard Webhooks", "https://github.com/standard-webhooks/standard-webhooks/blob/main/spec/standard-webhooks.md"], ["Amazon Builders' Library: timeouts, retries and backoff with jitter", "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter"]]
---

**The question.** Design the part of a payments platform that sends events to customers' servers over HTTP (**webhooks**). There are 500 million events a day to 100,000 addresses. Retry for up to three days, and let customers see and resend them.

## What we need
A shop wants to know when a payment is complete. We call its address: "Payment 77 was successful."

- Deliver each event at least once.
- Retry if the shop's server is down.
- Prove that the message really comes from us.
- One slow customer must not slow down the others.

## The numbers
- 500 million a day = 5,800 per second, 20,000 at peak.
- A call takes about 300 ms, so at peak **6,000 calls are open at the same time**.
- 2 KB each = 1 TB a day.

## The design

```diagram
e (0,0) Services
b (1,0) Event log
f (2,0) Fan-out
q (2,1) Queues
w (1,1) Senders
c (0,1) Customers
r (2,2) Retry
e -> b
b -> f
f -> q
q -> w
w -> c
w -> r
r -> q
```

1. An internal service writes "payment successful" into the event log.
2. The **distributor** looks up which addresses want this event, and creates a **delivery** for each.
3. Each address has its own queue.
4. **Senders** take a delivery, sign it, and call the address with a time limit of 10 seconds.
5. An answer from 200 to 299: done.
6. Anything else: try again after 10 seconds, 1 minute, 10 minutes, 1 hour and so on, up to three days, each time with a random part.
7. After that: mark as failed and inform the customer by email.

On a page, customers see every attempt with the answer, and can press "send again".


## The interface and the data

### The interface

```wrap
POST /endpoints {url, kinds} → secret
GET /events?after={id}
POST /deliveries/{id}/resend
POST /endpoints/{id}/rotate-secret
```

### Data tables

```wrap
event(id, account, kind, body, created_at)
endpoint(id, account, url, kinds, secret, state)
delivery(event_id, endpoint_id, tries, next_at, last_status), PK (endpoint_id, event_id)
```

## Going deeper
**Protecting your own network.** A customer can enter any address, including one that points **inside** our network. This attack is called **SSRF**. So: check the name, refuse internal addresses, connect exactly to the checked address, do not follow redirects, and let senders run in a separate network that has no access to internal systems.

**Data.** The events are stored once. Deliveries only refer to them, with the state and the number of attempts.

## When something fails
- **The answer 200 gets lost**: we send again. So customers have to recognise duplicates by the event id. This must be in the documentation.
- **An address has failed for days**: switch it off, inform the customer, and keep the events ready to be fetched.

## Common wrong answers
- Calling the customer directly from the payment code.
- One slow customer blocks all others.
- Calling any address that somebody enters. It may lead into your own network.

## Interview questions
**One customer's server takes 30 seconds to answer. Who else suffers?** Without protection, everybody: the slow one occupies all the senders. Protection: at most 10 open calls per address, a time limit of 10 seconds, and addresses that fail repeatedly go into a separate slow lane with their own senders.

**How does the receiver know that it is really you?** We sign. From the content, a timestamp and a secret known only to us and this customer, we calculate a value (**HMAC**) and send it in the header. The customer calculates the same and compares. The timestamp must not be older than 5 minutes, otherwise somebody could record an old message and send it again.

**Do you promise order?** No. If event 1 fails and is retried after a minute, event 2 has long arrived. Waiting would mean that one faulty event blocks everything after it. Instead, each event contains a time and the version of the object. The recommendation to customers: use the message only as a hint, and fetch the current state from our interface.

**How does a customer catch up after a day of downtime?** Do not send a million events at once, because that would bring them down again immediately. Increase slowly. Even better: an interface "all events since number X", so that they can fetch them at their own speed.

## What is expected at each level

**Mid.** Has a queue, retries with back-off and a signature.

**Senior.** Isolates tenants, guards against SSRF, and explains order, doubles and catching up.

**Architect.** Treats it as a product: contract, versioning of events, limits by plan, and the cost of thirty days of history.
