---
tags: ["observer", "chain of responsibility", "singleton"]
sources: [["Python: logging", "https://docs.python.org/3/library/logging.html"], ["Java design patterns: observer", "https://java-design-patterns.com/patterns/observer/"]]
---

**The question.** Design a logging library with levels (debug, info, warn, error), different formats and several outputs at the same time.

## Requirements
- `log.info("Order 77 created")`.
- On the screen and into a file at the same time, each with its own lowest level.
- Format: as plain text or as fields such as `level=info msg=...`.
- Safe with many threads, and hardly any slowdown.

## The classes
- **Logger**: knows the lowest level and the list of sinks.
- **Sink** (interface): one output. **Console** prints. **Memory** keeps the last lines, which is good for tests. A file would be a third one.
- **Format** (interface): **Plain** or **Tagged**.

```classes
L (1,0) Logger
S (1,1) Sink
C (0,2) Console
M (2,2) Memory
F (2,1) Format
L has S
C is S
M is S
S uses F
```

## How we get there
With `print` everywhere, you cannot switch anything off or send it anywhere else.

**Levels** are numbers: debug 0, info 1, warn 2, error 3. If the message's number is lower than the logger's, stop immediately, before any work is done.

**Several outputs**: the logger passes each message on to all sinks. Each one decides for itself whether it is interested. This is the **observer pattern**.

**Format separate from the output**: with 3 outputs and 2 formats, you need 5 classes that can be combined freely, and not 6 mixed ones. With 5 and 4: 9 and not 20.

## The complete code
[[class-design]]

## Walk through an example
Logger from "info". The console from "warn" with plain text, the memory from "info" with tagged lines.

- `debug("x = 5")`: below the logger's limit. Nothing happens.
- `info("Order 77")`: passes the logger. The console: too low. The memory keeps `level=info msg=Order 77`.
- `error("Payment failed")`: both write it.

## What typically breaks, and a test for it
The disk is full. `write` throws an error, and because of a **log line** the payment fails. Logging must never break the actual work: catch the error, count it, go on. The second one: a queue without a limit in front of a slow disk. At 50,000 lines per second of 200 bytes, 10 MB per second collect, and after some minutes the memory is full. Limit it, throw away `debug` first, and note how many were lost. And when ending the program: empty the queue, otherwise exactly the last lines before the crash are missing.

## Interview questions
**Writing to disk slows the program down.** The logger only puts the message into a queue in memory. A background thread writes it, best in batches. Decide what happens when the queue is full: **wait** (nothing is lost, but the program becomes slow) or **discard** (debug first). For errors, wait a short time. When the program ends, write the rest.

**`log.debug("Data: " + expensive())` calculates although debug is off. What do you do?** The text is created **before** the call. Allow a function to be passed instead: `log.debug(() => "Data: " + expensive())`. It is called only if necessary.

**Should the logger be a singleton?** One shared object is sensible. But create it at the start and pass it in, instead of fetching it from a global variable everywhere. Then a test can use its own.

**How do you keep passwords out of the log?** With a filter **before** all the sinks that replaces known fields by asterisks. One place, so nobody can forget it.

**How does the file not become infinitely large?** A sink that begins a new file every day or at 100 MB and deletes old ones after two weeks.

## The same question at large scale
10,000 servers send their logs to one place: 2 GB per second.

```diagram
s (0,1) Servers
a (0,2) Agent
q (1,2) Stream
w (2,2) Workers
i (2,1) Index
c (3,2) Cold
u (2,0) People
s -> a
a -> q
q -> w
w -> i
w -> c
u -> i
```

A small program on each server collects lines and sends them in batches. A stream buffers them. Workers write the last days into a search index, and everything into cheap storage. If an error writes a million lines, a limit applies per service. Of the successful requests, only one in a hundred is kept, of the faulty ones all.
