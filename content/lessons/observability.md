---
tags: ["metric", "log", "trace", "exemplar", "cardinality", "OpenTelemetry"]
sources: [["Amazon Builders' Library: instrumenting distributed systems", "https://builder.aws.com/content/3EuxPBdIiiUhB5IK47p3O3fxhy7/instrumenting-distributed-systems-for-operational-visibility"], ["OpenTelemetry: observability primer", "https://opentelemetry.io/docs/concepts/observability-primer/"]]
---

**Monitoring** tells you that something is wrong. **Observability** means that you can also find out **why**, even with questions that you did not think of beforehand.

## Three kinds of data
Think of a car journey.

- **Metrics** are the speedometer: numbers over time. Cheap and fast, good for alarms and trends.
- **Logs** are the diary: single events with details.
- **Traces** are the route on the map: the way of **one** request through all services, with the time at each station.

## What does watching cost?
40 services, 500 copies, each with a metric "requests" and three labels: path (50), status (5), region (4).

50 · 5 · 4 · 500 copies = 500,000 series. That is a lot, but possible. Now somebody adds `user_id`, 100,000 users. In theory 50 **billion**. In practice, the system dies on the way.

The rule: a label may only have values that you could write on one page. Users, orders and addresses belong in logs and traces.

**Alarms that wake the right people.** The promise: 99.9% good requests in 30 days. So 0.1% may go wrong. "Errors above 1% for 5 minutes" wakes you at night because of 12 failed requests. Better, ask how quickly the **permitted amount** is being used up:

| Used up in | Speed | Reaction |
|---|---|---|
| 2 days | 14 times (1.4% errors for an hour) | wake somebody up |
| 5 days | 6 times (0.6% for 6 hours) | wake somebody up |
| 30 days | 1 time | ticket for tomorrow |

**The average lies.** 99 requests take 10 ms, one takes 5 seconds: average 60 ms, "everything is fine". Look at the 99th percentile. And never calculate the average of percentiles from several servers. Add up the **histograms** and calculate from the total.

## Interview questions
**Metrics, logs and traces: when do you use which?** In this order: the **metric** raises the alarm ("errors rose to 5%"). The **trace** shows where ("the payment service takes 4 seconds"). The **log** says why ("connection to the bank refused"). It is important that you can jump from one to the next, with a common number, the trace id.

**The 99th percentile of the response time has doubled, but only for some customers. How do you find the reason?** A metric only shows the total. You need events with many properties, so-called **wide events**: customer, version, region, number of rows read, cache hit. Then group the slow requests by each property. Perhaps all of them have the new version, or one shard, or customers with more than 10,000 entries. Then look at a trace of such a request.

**Observability costs more than the product. What do you cut?** 1. Debug logs in production. 2. Metrics that nobody looks at. 3. Labels with too many values. 4. The storage time: a few days in detail, longer only as a summary. 5. Of the successful requests, only 1%, but **all** the faulty and slow ones (**tail sampling**).

**What is cardinality?** The number of different combinations of labels. Each one is its own time series. Method and status are few. If you add the user number, there are millions, and the metrics system collapses. Such details belong in traces or events.

**What do you measure for a service?** **RED**: rate (requests), errors, duration. For a machine **USE**: utilization, saturation, errors. Use percentiles and not averages. And never calculate the average of percentiles from several servers. It gives a meaningless number.

**What do you raise an alarm for?** For things that users feel, such as errors and slowness. A disk that is 70% full is a task for tomorrow.

**What must never be logged?** Passwords, tokens, card numbers, and unnecessary personal data. Filter this centrally in the library.
