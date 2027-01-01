---
tags: ["time series", "downsampling", "cardinality", "stream"]
sources: [["Google SRE book: monitoring distributed systems", "https://sre.google/sre-book/monitoring-distributed-systems/"], ["Amazon Builders' Library: building dashboards", "https://builder.aws.com/content/3Ev2iw3R3ahQOM8BT4OUR0WP51z/building-dashboards-for-operational-visibility"]]
---

**The question.** Design Datadog or Prometheus: collect measurements from 10,000 servers, draw dashboards, and send alerts.

## What we need
**Functions**
- Collect numbers such as "processor 63%" from every machine, and also log lines.
- Show graphs for the last hour or the last year.
- Raise an alarm if something is wrong for five minutes.

**Qualities**
- The services being watched must never become slower because of it.
- Graphs in about a second.
- It must work exactly when everything else is failing.

## The numbers
- 10,000 machines · 500 measurements, every 10 seconds = **500,000 values per second**.
- 16 bytes each (time and number) = 8 MB per second = **700 GB a day**.
- With good compression, under 2 bytes each: about 80 GB a day.

## The design

```diagram
a (0,1) Agents
q (1,1) Queue
w (2,0) Series
l (2,2) Logs
v (3,0) Graphs
t (3,2) Alerts
a -> q
q -> w
q -> l
w -> v
w -> t
```

1. A small program (**agent**) on each machine collects values and sends them in batches.
2. A **queue** takes them in. If the storage fails for ten minutes, nothing is lost.
3. The **time series database** appends the new values. The newest two hours are in memory, older ones in finished blocks on disk, and very old ones in cheap object storage.
4. **Dashboards** ask the database.
5. The **alerting** checks its rules every minute and passes on alarms to the on-call system.

Logs take a separate path, because they are text and much larger.

A **time series** is a name plus labels: `cpu{server="a7", region="mumbai"}`, followed by pairs of time and value.


## The interface and the data

### The interface

```wrap
POST /write (batches, compressed)
GET /query?expr=…&from=…&to=…&step=…
GET /logs?filter=…&cursor=…
```

### Data tables

```wrap
series(id, metric, labels) with index label → ids
chunks(series_id, start, compressed points)
log blocks(time range, labels, object key)
```

## Going deeper
**How 16 bytes become less than 2.** The times are regular: every 10 seconds. So store only the deviation, which is usually 0. The values hardly change: 63.1, 63.2, 63.1. Compared with the previous one, only a few bits are different, and only these are stored. This method is called **Gorilla**.

**Old data becomes coarser.** Every 10 seconds for a week, one value per minute for a month, one per hour for a year. For each period, store the minimum, maximum, sum and number. A graph over a year then needs 8,760 points and not 3 million.

**Logs without a full index.** Indexing every word is often more expensive than the logs themselves. Alternative: an index only for a few labels (service, time), with the text compressed in cheap storage. When searching, the matching blocks are read by many machines at the same time.

## When something fails
- **The monitoring fails together with the thing it watches**: run it in a separate place, and let a second, tiny system watch the first.
- **Too much arrives**: discard debug logs first, then rough values. Alarms last.
- **An agent cannot send**: it keeps a limited buffer and throws away the oldest. It never blocks the service.

## Common wrong answers
- An own label for each user id. The number of series explodes.
- Logs, numbers and traces in one store.
- An alarm for each server in place of an alarm for what the customer feels.

## Interview questions
**Someone puts the user id into a label. What happens?** Each combination of labels is its own series. 1 million users · 10 routes · 5 status codes = 50 million new series. The index in memory explodes and the database fails, for everybody. This is a **cardinality explosion**. Protection: a limit for each team, and new series are refused above it, with a clear message. Such details belong in logs or traces.

**Push or pull?** With **pull** (Prometheus), the system fetches the values from the servers. Advantage: it notices immediately if a server does not answer, and you can look at the values in your browser. Disadvantage: it has to be able to reach every server. With **push**, the servers send. This suits short jobs and strict networks. For our case with agents and a queue, push. Both work.

**How do you calculate the 99th percentile over 100 servers?** Not as an average of the individual percentiles, because that is wrong. Each server counts in fixed ranges (**histogram**): how many under 10 ms, under 50 ms, and so on. You can add these numbers, and calculate the percentile from the sum.

**How do you avoid too many alarms?** Only for what users feel, only if it lasts, and with several belonging together combined into one.

## What is expected at each level

**Mid.** Agents, a queue, separate stores for metrics and logs, and shorter storage for raw data.

**Senior.** Explains compression, cardinality limits, downsampling, and what is dropped first under overload.

**Architect.** Makes sure the platform does not depend on what it watches, gives each team a budget, and says which question each signal must answer.
