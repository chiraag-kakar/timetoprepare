---
tags: ["two-phase commit", "saga", "outbox", "idempotency key"]
sources: [["Azure Architecture Center: saga pattern", "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga"], ["Amazon Builders' Library: making retries safe with idempotent APIs", "https://builder.aws.com/content/3Ev0BENTyBr0XxzRk5FDZzgNYos/making-retries-safe-with-idempotent-apis"]]
---

You book a trip: flight, hotel, rental car. Three different systems. The flight works, but the hotel is full. How do you get back to a clean state? Within one database a transaction would do this. Across several systems you need other methods.

## The basic problem
If a call over the network brings no answer, you do not know what happened. Did the request get lost? Or was it carried out, and only the **answer** got lost? You have to ask again, and then the action may happen twice.

## Idempotency: twice is like once
Give each action a unique key, for example `order-77-payment`. The receiver stores which keys are done, and what the answer was. If the same key comes again, it returns the stored answer and does nothing. Now you may repeat as often as you like.

## Two ways across several systems
**Two-phase commit (2PC)**: a coordinator asks everybody, "Can you do it?" Everybody reserves and says yes. Then it says, "Do it." This is correct, but slow. And if the coordinator fails between the two phases, everybody is stuck with their reservation.

**Saga**: do one step after the other, and have a step **back** for each:

1. Book the flight. Undo: cancel the flight.
2. Book the hotel. Undo: cancel the hotel.
3. Pay. Undo: refund.

If step 2 fails, carry out the undo of step 1. For a short time, others can see a half-finished state, for example "booking in progress". You have to plan for this.

## The outbox pattern
You want to store an order in the database **and** send a message. If the program crashes in between, only one of them has happened. Solution: write the message into a table `outbox`, in the **same transaction** as the order. A small worker reads this table and sends the messages. So either both exist or neither.

## A journey that fails in step 3
Flight 300 euros, hotel 200, rental car 100. Three services, no common transaction.

1. Flight booked. State: `flight=ok`.
2. Hotel booked. State: `hotel=ok`.
3. Car: no answer after 5 seconds. **Not** "failed". You do not know.

So: ask again with the same key `trip-81/car`. Three times, with growing pauses. If the answer is "sold out", go back in reverse order:

4. Cancel the hotel. The answer is an error 500. Again, and again. Going back must **succeed at some point**, so this step is repeated for as long as necessary, and after an hour it goes to a person.
5. Cancel the flight. It costs a 30 euro fee.

Two lessons. **Going back is not undoing**: the fee remains, and an email that was sent stays sent. And **the order is a decision**: do first what is easy to cancel, last what cannot be undone. In between lies the point after which you only go forwards.

Store the state **before** each step. If the program crashes between 2 and 3, a new one reads "hotel=ok, car=started" and continues, with the same keys.

## Interview questions
**An order touches three services. How do you keep them consistent?** With a saga: a clear order of steps, each with an undo step, each idempotent. An orchestrator stores how far each order has got, so that it can continue after a crash. Do the steps that fail most often first, and those that are hard to undo last.

**What is the outbox pattern?** See above. It makes "store and send" one unit.

**Is exactly-once delivery possible?** Delivery, no: after a lost confirmation you must send again or accept a loss. But you can achieve the **effect** of exactly once: deliver at least once, and make the receiver idempotent.

**What is the simplest solution?** Avoid the problem. If the data that must be changed together is in one database, a normal transaction is enough.
