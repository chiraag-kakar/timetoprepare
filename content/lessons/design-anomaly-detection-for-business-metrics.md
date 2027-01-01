---
tags: ["seasonality", "baseline", "false alarm"]
sources: [["Prometheus: alerting practice", "https://prometheus.io/docs/practices/alerting/"]]
---

**The question.** Orders dropped by 30 percent for ten minutes. Design the system that notices this by itself, without crying wolf all the time.

## Why a fixed limit is not enough
"Alarm if fewer than 1,000 orders per minute" is triggered every night, because at 3 a.m. there are only 200. And at noon on a Friday, 1,200 would already be a disaster, because 3,000 are normal. So the limit has to know what is **normal now**.

## What we need
- Watch hundreds of business numbers: orders, payments, logins.
- Notice unusual deviations within minutes.
- Few false alarms.
- A hint about where the problem lies.

## The design

```diagram
o (0,0) Orders
s (1,0) Series
m (1,1) Expectation
c (2,0) Check
w (2,1) Which part
a (3,0) Message
o -> s
s -> m
s -> c
m -> c
c -> w
w -> a
```

1. Orders are summed up per minute, by country, payment method and app version.
2. For each number, an **expected range** is calculated from the past.
3. Every minute: is the actual value outside the range? For at least 5 of the last 10 minutes?
4. If yes: look for which part explains the drop.
5. Send **one** message with a graph, the expected range and the suspected cause.

## A simple method that works well
Take the same minute of the same weekday in the last 8 weeks: 2,900, 3,050, 3,000, 2,950, 400, 3,100, 2,980, 3,020.

- The 400 was a failure. The average would be 2,675, so too low. The **median** (the middle value) is 2,990. It ignores the outlier.
- Take the usual distance from the median, here about 50, and allow, for example, 5 times this: 2,740 to 3,240.
- Today 2,050 arrive. That is clearly outside.

Begin with this. A complicated model is only worthwhile if this is not enough.


## The interface and the data

### The interface

```wrap
PUT /monitors/{id} {metric, dimensions, season, sensitivity}
GET /anomalies?since=…
POST /anomalies/{id}/feedback
```

### Data tables

```wrap
series(metric, dimension values, bucket, value, complete)
forecasts(series, bucket, low, expected, high, model_version)
anomalies(series, from, to, size, cause, feedback)
```

## Going deeper
**Late data looks like a drop.** The newest minute is always too low, because some events are still on their way. Learn how complete a minute usually is after 1, 2 and 5 minutes, and wait accordingly. Also check first whether the data pipeline itself is broken.

**Many numbers, many coincidences.** If you check 1,000 numbers each minute and 1 in 1,000 gives a false alarm, you have one false alarm every minute. So: demand that it lasts, use wider ranges, and combine related ones.

**Finding the cause.** For each property, compare expected and actual values: by country everything fell equally, by payment method only "card" fell, by 90%. So the cause is card payments. This one line saves the most time.

## When something fails
- **Holidays**: keep a calendar, and compare with the same holiday in the previous year or widen the range.
- **A real, lasting change** (new price): people can confirm "this is the new normal".

## Interview questions
**How do you decide how sensitive it should be?** Calculate in money. Ten minutes without orders cost, for example, 20,000 euros. A false alarm costs half an hour of work and, more importantly, trust. Test the rules on the last year: which real failures would it have found, and how many false alarms would there have been?

**Rules or statistics?** Both. Clear things as a rule: "price is 0", "no payment for 3 minutes". Statistics for everything that goes up and down naturally.

**Nobody reacts to the messages any more. What do you do?** Reduce to ten numbers that have an owner. Measure for each alarm whether somebody did something. Delete rules that nobody ever acts on.

## What is expected at each level

**Mid.** History per metric, a band around the expected value, and an alert outside it.

**Senior.** Handles seasons, holidays, late data, many tests at once, and reports one cause instead of many alarms.

**Architect.** Weighs missed problems against false alarms in money, starts with a few metrics that have owners, and measures whether people act.
