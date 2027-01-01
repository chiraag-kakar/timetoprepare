---
tags: ["event time", "watermark", "tumbling window", "checkpoint", "exactly-once state"]
sources: [["Apache Flink: timely stream processing", "https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/"]]
---

"How many clicks were there per minute?" is an easy question for a finished table. For an endless **stream** of events, some of which arrive late, it becomes interesting.

## Two times
- **Event time**: when it happened.
- **Processing time**: when it reached you.

Somebody clicks on their phone in the underground, without a network. An hour later, the click arrives. For the statistics, the time it **happened** is what counts.

## Windows
You divide the stream into parts of time:

- **Tumbling**: 10:00 to 10:01, 10:01 to 10:02. Each event belongs to exactly one.
- **Sliding**: the last 5 minutes, calculated anew each minute.
- **Session**: until somebody has been quiet for 30 minutes.

## When is a window finished?
You can never be sure that nothing else will arrive. The **watermark** is an estimate: "I do not expect any events from before 10:01 any more." Often it is the newest event time seen so far, minus a reserve, for example 2 minutes. When it passes the end of a window, the result is given out.

## The watermark that stands still
You count clicks per minute. The watermark is "the latest time seen, minus 30 seconds". With several partitions, the **smallest** one counts, because the slowest could still deliver something old.

| Partition | Latest time | Watermark |
|---|---|---|
| 0 | 12:05:40 | 12:05:10 |
| 1 | 12:05:38 | 12:05:08 |
| 2 (nobody clicks here) | 11:20:00 | **11:19:30** |

The whole job stands at 11:19:30. No window is closed, the memory grows, and the dashboard shows nothing. All parts are healthy, there is no error.

**The repair**: a partition without data for 60 seconds counts as "idle" and is left out. And an alarm on "now minus watermark" and not only on errors.

**How long do you wait?** Measure: 95% of the clicks arrive within 10 seconds, 99.5% within 2 minutes, 99.99% within a day. So close at 2 minutes, publish, and correct later. For the remaining 0.5%, keep the window for one more day. If each window needs 200 bytes per ad and a million ads are active, one day of minute windows would be 288 GB. So keep the open windows for one hour only (12 GB) and let a nightly job correct the rest from the raw clicks.

## Interview questions
**Count clicks per minute when phones send events hours late.** Use the event time. Set a watermark with a short reserve, so that there is a first result quickly. Keep the state of the windows longer, and send a **correction** when late events arrive. Whatever comes even later goes into a separate store, and a nightly run calculates the final numbers. Agree with the business from when a number is considered final.

**What is a watermark, and what does it promise?** It says that probably no older events will come. It is an estimate and no guarantee. Waiting longer gives more complete results, but later. With several sources, the slowest one determines the watermark. So a source without events has to be marked as idle, otherwise everything stops.

**How can a stream program crash and still count each event only once?** With **checkpoints**. The program regularly stores its complete state **together with** the position up to which it has read. After a crash, it loads the last checkpoint and continues reading from exactly this position. In the state, everything counts once. Results that were already sent out may come twice. So the target must overwrite by key or take part in the transaction.

**Stream or batch?** If one hour of delay does not matter, a regular run is cheaper and easier to repair. A stream is worth it when somebody reacts within seconds or minutes.

**One key gets most of the events. What do you do?** Divide it with a random addition into several parts, count each part, and add them up in a second step.

**How do you correct a mistake in yesterday's numbers?** Keep the original events. Let the repaired version calculate them again into a new table, compare, and then switch over.
