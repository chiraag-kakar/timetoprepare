---
tags: ["event", "command", "choreography", "orchestration", "event sourcing", "CQRS", "schema evolution"]
sources: [["Azure Architecture Center: event sourcing", "https://learn.microsoft.com/en-us/azure/architecture/patterns/event-sourcing"], ["Azure Architecture Center: choreography", "https://learn.microsoft.com/en-us/azure/architecture/patterns/choreography"]]
---

Services can talk to each other in two ways: "Do this!" (a **command**) or "This has happened." (an **event**). The difference changes the entire architecture.

## Command and event
A **command** goes to one particular receiver and can be refused: "Charge this card." An **event** describes a fact: "Order 77 was placed." The sender does not know who is listening. New listeners can be added without changing the sender. The price: it becomes harder to see what happens overall.

## An event that is too thin, and one that is too fat
`OrderPlaced {id: 81}`. Five receivers want to know more, and all of them ask the order service. 100 orders per second become 500 queries. If the order service is down, everybody stands still, although you wanted to separate them.

`OrderPlaced {id, customer with address and birthday, all items, internal margin, ...}`. Nobody has to ask. But the birthday now lies in five systems, and the structure of your table is a public contract.

**The middle**: what the receivers need to act, as it was at that **moment**, with a version and a time:
```
{ "type": "order.placed", "v": 2, "id": "evt-91", "at": "2026-05-31T10:00:00Z",
  "order": 81, "customer": 42, "total_cents": 4990, "items": [{"sku": "A7", "qty": 2}] }
```

**The invisible process.** Order → payment → warehouse → email, each reacts to the previous one. One day an order gets stuck. Where? No single place knows the whole way. With four services it is annoying, with twelve it is a day's work. So give each event the number of the process, collect them in one view, and watch for orders that are older than an hour and not finished.

If the order of the steps itself is the business (payments, refunds), let **one** service direct it. Choreography is good for things that are allowed to happen alongside: statistics, emails, search.

## Interview questions
**Choreography or orchestration for an order process?** **Choreography**: like dancers who react to each other. The order service reports "placed", the payment service hears this and reports "paid", the warehouse hears this and sends it. No centre, easy to extend. But nowhere can you read what the complete process is, and "Why is order 77 stuck?" becomes detective work. **Orchestration**: like an orchestra with a conductor. One service knows all the steps, calls the others, and remembers the state. For an order with several steps, time limits and undo steps, I would choose orchestration, and events for independent things such as statistics or emails.

**When is event sourcing worth it?** Event sourcing means: you do not store the current state, but **all changes**. The balance is the sum of all bookings. It is worth it when the history itself is important: accounting, warehouses, medical records. You can ask how it looked in March. The costs: you need snapshots for speed, must be able to read old forms of events forever, and deleting personal data is difficult. The usual solution is to encrypt the data of each person with their own key and throw away the key. For a normal application, it is too much effort.

**How do you change an event that twelve teams read?** Treat it like a public interface. Only **add** optional fields. A **schema registry** checks this automatically and refuses incompatible changes. If the meaning really changes, publish version 2 next to version 1, tell the teams, measure who still reads version 1, and then switch it off.

**What is CQRS?** Writing and reading use different models. Orders are written in a normalized form, and a second, prepared form is kept for the display. This is good if the two are very different. The display is then slightly behind.

**What must a receiver of events be able to handle?** Repetitions, the wrong order, gaps, and playing back old events. So each event needs an id, a key, a version and a time.

**What is dangerous about playing back events?** Side effects. Rebuilding a statistic is fine. Sending all last year's emails again is not. Separate the two.
