---
tags: ["stream processing", "watermark", "exactly-once", "reconciliation"]
sources: [["Apache Flink: timely stream processing", "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/"]]
---

**The question.** Advertisers pay per click. Design a system that takes in 1 million clicks a second at peak, shows clicks per ad and minute within a minute, and produces billing numbers that are right.

## Two different goals
- **Fast**: a dashboard that is up to date within a minute. A small deviation is acceptable.
- **Right**: a bill on which every click counts exactly once.

Trying to achieve both with one number makes everything complicated. So we build two paths from the same raw data.

## The numbers
- At peak 1 million per second · 200 bytes = 200 MB per second.
- On average 200,000 per second = 17 billion a day = 3.5 TB.
- Counted by ad and minute, this becomes about a hundred times smaller.

## The design

```diagram
c (0,0) Clicks
k (1,0) Stream
f (2,0) Counter
o (3,0) OLAP
a (3,1) Reports
l (1,1) Raw store
b (2,1) Batch
c -> k
k -> f
f -> o
o -> a
k -> l
l -> b
b -> o
```

1. A click goes to our server. It writes the event with a unique id into the log and then redirects to the advertiser.
2. **Fast path**: a stream job counts by ad and minute, and writes the sums into a column database. The dashboard reads there.
3. **Exact path**: all raw events are also stored as files. Every night a job counts them completely again: remove duplicates, remove fraud. This result is what is billed.
4. In the dashboard, the exact numbers replace the quick ones.


## The interface and the data

### The interface

```wrap
GET /click?ad&imp&sig → 302
GET /reports?ad&from&to&by=minute|country
POST /recount {day}
```

### Data tables

```wrap
click(click_id, ad_id, campaign_id, impression_id, user_hash, country, event_time, received_at)
count(ad_id, minute, country, clicks, valid_clicks, version), PK (ad_id, minute, country)
bill(campaign_id, day, clicks, amount)
```

## Going deeper
**Fraud.** Do not delete suspicious clicks, but mark them with a reason. If an advertiser asks, you can explain it.

**A bug in the counter for three days.** Repair it and count again from the raw data. This is exactly why we keep it.

## A failure, step by step
The stream job is restarted and reads the last 5 minutes again. The interim totals are written with `count = count + 812`.

1. The totals up to 12:05 had been written, the position in the log only up to 12:00.
2. After the restart, 12:00 to 12:05 is counted **again**.
3. An advertiser pays twice for 5 minutes.

Write the result and not the difference: `SET count = 812 WHERE ad = 7 AND minute = '12:03'`. Doing it twice gives the same. In addition, the exact path compares every hour with the raw clicks. Up to 0.1% difference is normal (late clicks), more triggers an alarm, and the invoice always comes from the exact path.

## Common wrong answers
- Counting only in memory. A restart costs money.
- Using the time of arrival. Late clicks land in the wrong hour and on the wrong bill.
- No comparison with the raw data at the end of the day.

## Interview questions
**A click arrives five minutes late. Where does it go?** Into the minute in which it **happened**, not the one in which it arrived. The stream job has a **watermark**: "I believe that everything up to 12:04 has arrived." When it passes the end of a minute, the sum is sent. If a late click comes, it sends a corrected sum, which replaces the old one. Anything that comes hours later is only counted in the nightly run.

**The stream job crashes. Are clicks lost, or counted twice?** Neither, if you do it right. The job regularly saves its counters **together with** its reading position. After a crash, it returns to both and reads the log again from there. When writing, it does not say "add 50", but "the value for ad 7, 12:03 **is** 850". Writing this twice changes nothing.

**One ad gets half of all clicks.** If you divide by ad, one worker gets everything. So count in two steps: divide by ad **plus a random number from 0 to 15**. 16 workers each count a part. A second step adds up the 16 partial sums. That is only 16 numbers per minute and no longer millions of clicks.

**The live number and the invoice differ. What do you tell the customer?** The truth: the live number is an estimate, and the bill is based on checked clicks. Usually it is lower, because duplicates and bots were removed. Show this split openly: "10,420 clicks, 380 of them removed: 300 bots, 80 double clicks." Mark today's numbers in the dashboard as "provisional". And watch the difference yourself: if it suddenly rises to more than 5%, something is broken.

**How do you prevent invented clicks?** The address behind each ad contains a signature with the display id and the time. A click without a valid display does not count.

## What is expected at each level

**Mid.** Has a stream, a counter and a database for reports.

**Senior.** Explains event time, watermarks, checkpoints, hot keys and the nightly comparison.

**Architect.** Asks which number is legally binding, designs recounting, and decides if one engine can serve both paths.
