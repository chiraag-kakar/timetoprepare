---
tags: ["trace id", "span", "sampling"]
sources: [["OpenTelemetry: traces", "https://opentelemetry.io/docs/concepts/signals/traces/"], ["Amazon Builders' Library: instrumenting distributed systems", "https://builder.aws.com/content/3EuxPBdIiiUhB5IK47p3O3fxhy7/instrumenting-distributed-systems-for-operational-visibility"]]
---

**The question.** Design a tracing system like Jaeger for 500 microservices. A page took two seconds. Where did the time go? And which traces do you keep?

## The idea
A request goes through many services, like a parcel through many stations. At each station, it is noted when it arrived and when it left. At the end you see the entire journey.

- A **trace** is the entire journey. It has a number.
- A **span** is one section: "payment service, 340 ms". Each span knows its parent.

Shown one under the other as bars, you see at a glance which section took the longest.

## What we need
- Record every step of a request across all services.
- Search: "slow requests of the shop in the last hour".
- Hardly any additional load for the services (under 1%).

## The numbers
100,000 requests per second · 20 spans = 2 million spans per second. 500 bytes each = 1 GB per second = **86 TB a day**. Far too much to keep everything. If we keep 1%, it is under 1 TB.

## The design

```diagram
s (0,0) Services
c (1,0) Collectors
k (2,0) Traces
i (2,1) Index
u (3,0) Screen
s -> c
c -> k
c -> i
u -> k
u -> i
```

1. The first service creates a trace number and passes it on with every call, in the HTTP header `traceparent`.
2. Each service creates its spans and sends them in batches in the background.
3. **Collectors** receive the spans. All spans of a trace must reach the **same** collector, so distribute by trace number.
4. The collector waits about 30 seconds until the trace is complete, and then decides whether it is kept.
5. Kept ones go into storage by trace number. A separate small index holds service, duration and errors, for searching.


## The interface and the data

### The interface

```wrap
header traceparent: trace id, span id, sampled flag
POST /spans (batch)
GET /traces/{id}
GET /search?service=…&min_ms=…
```

### Data tables

```wrap
spans(trace_id, span_id, parent_id, service, name, start, duration, status, attributes)
index blocks by service, name and duration
edges(caller, callee, minute, count, errors)
```

## Going deeper
**Head or tail sampling.** With **head sampling**, you decide at the beginning: "1 in 100". Cheap, but you do not know yet whether it will be interesting, and throw away most of the errors. With **tail sampling**, you decide at the end, but you have to collect everything first.

**The trace breaks off.** If one service does not pass on the number, two halves arise. This happens with queues, thread pools and old libraries. So build it into the common libraries and do not leave it to each team. For queues, put the number into the message.

**Clocks.** Two computers have slightly different clocks, so a child can seem to begin before its parent. Measure durations within one computer with the monotonic clock, and correct the display.

## When something fails
- **The collectors are overloaded**: the services throw spans away. They never wait. Tracing must not disturb the product.
- **Private data in spans**: filter centrally in the collector, and only allow fields from a list.

## Interview questions
**Which traces do you keep?** All with errors. All that are unusually slow for their route. And a random 0.1 to 1% of the normal ones, so that you can compare. In addition, everything that somebody has marked for debugging. Keep them for one to two weeks. For exact numbers such as the error rate, use metrics, because a sample would be wrong.

**How do you get from a graph to a trace?** Store the number of an example trace with the measured value (**exemplar**). One click on the peak in the graph opens a slow request. Write the trace number into each log line as well.

**How do you introduce it in 500 services?** With the open standard OpenTelemetry. Begin with the gateway and the shared libraries for HTTP and databases. This already covers most of it, without the teams having to change code.

**What do you typically find first?** Calls one after the other that could run at the same time, and the same database query fifty times in a loop.

## What is expected at each level

**Mid.** Trace and span ids, passing them on, and sending spans in the background.

**Senior.** Explains head and tail sampling, broken context, storage by trace id, and low cost inside the application.

**Architect.** Connects traces with metrics and logs through example ids, sets a standard for all teams, and keeps private data out of attributes.
