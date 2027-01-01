---
tags: ["low-level design", "high-level design", "scope"]
sources: [["Java design patterns: facade", "https://java-design-patterns.com/patterns/facade/"]]
---

"Design a parking lot" can mean two completely different tasks. If you misunderstand which one is meant, you can give a perfect answer to the wrong question. This page shows you how to tell.

## The two levels
**Low-level design (LLD)** looks **inside one program**. Which classes are there? What does each one know and do? How do they work together? The answer is a class diagram and running code. You are judged on clear names, small classes, and how easily something new can be added.

**High-level design (HLD)** looks at **many programs on many machines**. Which services and databases are there? How much traffic? What happens if a machine fails? The answer is a drawing with boxes, arrows and numbers.

A comparison with a house: LLD is the plan of one room, with sockets and furniture. HLD is the plan of a town with roads and power lines.

## How to recognise it
- "Classes", "methods", "write the code", "add a new type later": **LLD**.
- "Millions of users", "regions", "never down", "scale": **HLD**.
- Small, tangible things (vending machine, chess, lift): usually LLD.
- Famous products (WhatsApp, YouTube): usually HLD.
- Parking lot, ticket booking, cache, rate limiter: both possible. **Ask.**

## How to proceed with LLD (45 minutes)
1. **Requirements** (5 min): what must it be able to do? What is left out?
2. **Classes** (5 to 10 min): the nouns in the task are candidates.
3. **What will change?** (3 min): put this behind an interface.
4. **Code** (20 min): the main path, complete and running.
5. **Special cases** (5 to 10 min): several threads, errors, extensions.

## Common mistakes
- Mixing the two levels: talking about Kafka while naming classes.
- Twenty classes and no line that runs.
- Building in patterns that nobody needs.

## The same task on both levels: “Design a parking lot”

| | Low level | High level |
|---|---|---|
| First question | Which kinds of vehicles and places? | How many garages, how many cars an hour? |
| Centre | `ParkingLot`, `Spot`, `Ticket`, `PriceRule` | entry service, place counter, payment, app |
| The difficult part | a new price rule without changing old code | two cars, one last place, two gates |
| Numbers | hardly any | 500 garages · 400 cars an hour = 56 per second |
| Result | running code for “drive in, drive out, pay” | a drawing, and what happens when the network is gone |

**Notice the last place.** It appears on both levels. Low: one lock around “find and take”. High: one statement in the database with a condition. The idea is the same: looking and taking must be one step.

## A sentence that saves the interview
“Shall I design the classes inside of one garage, or the system for many garages?” It takes five seconds. If the answer is “you decide”, take the low level if there is an editor, and the high level if there is a whiteboard. Say your choice aloud.

## When both are asked
Some rounds begin with the drawing and then say: “Now write the class that gives out the places.” Then write only this class, with its interface, one rule and one test. Do not begin again with all classes.

## Interview questions
**"Design a parking lot." What is your first question back?** "Shall I design the classes within one program for a single car park, or a system for many car parks with an app and booking?" After that, depending on the answer: which vehicle sizes, how many entrances, how is the price calculated? Nobody holds this question against you. It shows that you clarify before you build.

**When do you draw classes, and when services?** Classes if everything runs in one program and shares memory. Services if parts run separately, have to scale separately, or communicate over the network. A class calls another one in nanoseconds, and the call cannot fail. Between services, both are different, and that is what HLD is about.

**They change the level in the middle. What do you do?** Say it aloud: "I am now leaving the classes and looking at many servers." Begin a new drawing, but keep the names, so that both describe the same thing.

**How much code is enough?** The interfaces, the main class and one complete path that works. For the rest, say in one sentence what is missing.
