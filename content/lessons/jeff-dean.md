---
tags: ["latency", "order of magnitude", "estimation"]
sources: [["Designs, lessons and advice from building large distributed systems (slides)", "https://www.cs.cornell.edu/projects/ladis2009/talks/dean-keynote-ladis2009.pdf", "2009"]]
---

Jeff Dean is one of the engineers who built Google's early systems. He is known for a small table of numbers: how long does it take to fetch something from memory, from a disk, or over a network? If you know it roughly, you can judge a design without building it.

## The numbers
- Main memory: about **100 nanoseconds**
- Round trip within a data centre: about **0.5 milliseconds**
- Fast disk (SSD), random read: about **0.1 milliseconds**
- Old spinning disk: about **10 milliseconds**
- Another continent and back: about **150 milliseconds**

You do not have to know them exactly. Learn the number of zeros. To get a feeling: if memory took 1 second, the SSD would take about 17 minutes, the spinning disk more than a day, and the other continent more than two weeks.

## What this changes in your work
Count the **round trips**. Five calls one after the other within a data centre take about 2.5 ms, which nobody notices. Five calls across an ocean take 750 ms, which everybody notices. The solution is then not a faster server, but fewer calls: combine them, make them at the same time, or keep a copy nearby.

## Use it: is this design possible at all?
"For each search, we read 50 small pieces from a disk, one after the other, and answer within 100 ms."

- Old disk: 50 · 10 ms = 500 ms. **Impossible.**
- SSD: 50 · 0.1 ms = 5 ms. Easy.
- SSD in another data centre in the same city: 50 · (0.1 + 1) = 55 ms. Tight.
- The same, but all 50 at once: about 2 ms.

Three lines of calculation have replaced a week of building.

**What has changed since then?** The table is more than fifteen years old. Memory and light have hardly become faster: a round trip across the Atlantic still takes 70 to 80 ms, because light in glass covers about 200,000 km per second. Disks and networks, on the other hand, have. Modern SSDs read at random in 0.02 to 0.1 ms, and within a data centre 0.1 to 0.5 ms is normal.

So learn the **reason** along with the number: what is limited by physics stays. What is limited by technology has to be looked up again every few years.

**What not**: using the numbers as an average. The slowest 1% is often ten times as slow, and with 50 parallel queries, you hit at least one of them in 1 − 0.99⁵⁰ = 39% of all cases.

## Interview questions
**Estimate how long it takes to read 1 GB from memory, SSD and disk.** For large amounts, throughput matters and not the time of a single access. Memory delivers roughly 10 GB per second or more: about 0.1 seconds. An SSD, depending on the type, 1 to 5 GB per second: about 0.2 to 1 second. A spinning disk about 150 MB per second: about 7 seconds. In a random order with single small blocks, the disk would need hours.

**Traffic grows ten times. What breaks first?** Usually whatever is shared and does work for each request: the database. Go through it: reads can be taken over by indexes, a cache and copies. Writes are harder and have to be combined or divided. Then come connections, then the network. The servers with your code are easy, because you simply add more of them.

**When should you not optimise?** If a piece of work takes 5 ms and somebody waits 800 ms for a call to another continent, making the 5 ms faster is wasted time. First find the largest number.
