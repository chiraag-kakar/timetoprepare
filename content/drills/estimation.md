---
title: "Estimation drills"
---

Say your assumptions aloud, round boldly, and keep only the power of ten. A day has 86,400 seconds: calculate with 100,000. The assumptions here are examples. What counts is the way.

## 300 million people use an app every day and open their feed 10 times. How many requests per second?

3 billion a day. Divided by 100,000 seconds: **30,000 per second** on average. The peak is usually two to three times as high, so plan for about 90,000.

**Say also:** reads dominate here. So think about caches first, not about the database.

## How much storage do 500 million short posts a day need in five years?

One post: 280 characters, plus ids, time and counters, about 1 KB. 500 million · 1 KB = 500 GB a day. Five years are about 1,800 days: 900 TB. With three copies: **about 2.7 PB**.

**Say also:** pictures are a different story. If every tenth post has a picture of 500 KB, that is 25 TB a day, 50 times as much as the text.

## How much bandwidth does a video service need for 1 million viewers at the same time?

5 Mbit/s each for a good picture: 5 million Mbit/s = **5 Tbit/s**. One server with a 100 Gbit/s card and some reserve delivers perhaps 50 Gbit/s. So about 100 servers, if all data were in one place.

**Say also:** that is why video comes from a CDN close to the viewer, and not from your own data centre.

## How many servers do you need for 50,000 requests per second, if each takes 20 ms?

Work at the same time = rate · time (Little’s law): 50,000 · 0.02 = 1,000 requests at the same time. If each needs a processor for the entire 20 ms, that is 1,000 cores. With 16 cores per server and 60 % load: 1,000 / 9.6 = **about 105 servers**.

**Say also:** if most of the 20 ms is waiting for a database, far fewer cores are needed.

## How large must a cache be for 80 % of the reads?

100 million products, 2 KB each: 200 GB. Often a fifth of the items gets about four fifths of the reads. So 20 million · 2 KB = **40 GB**. This fits on one machine, with a second one for safety.

**Say also:** the four fifths are a rule of thumb. Measure the real distribution.

## How many ids does a 7-character short link give?

62 characters (a to z, A to Z, 0 to 9): 62⁷ = **3.5 trillion**. With 100 million new links a day, this lasts for 35,000 days, almost 100 years. Six characters give 57 billion, only 570 days.

## How long does it take to read 1 TB from a disk?

A fast SSD reads about 5 GB/s in sequence: 200 seconds. A hard disk with 200 MB/s: 5,000 seconds, **almost one and a half hours**. Ten hard disks side by side: 8 minutes.

**Say also:** this is why large jobs divide the data among many machines.

## A counter gets 1 million likes per second in a live show. Can one database row take this?

A row is locked for each update. If one update takes 1 ms, including writing the log, then 1,000 per second are possible. You need 1,000 times as many. **No.**

Collect the likes in memory on 100 servers and write one sum per second each: 100 updates per second. Or divide the counter into parts.

## How many WebSocket connections for 10 million people online, and how many servers?

An open connection that is mostly silent needs about 10 to 50 KB of memory. 10 million · 30 KB = 300 GB. With 100,000 connections per server: **100 servers**, each with about 3 GB for the connections.

**Say also:** the difficult part is the restart. If a server dies, 100,000 clients come back at once. Let them wait a random time.

## How many partitions does a Kafka topic need for 500 MB per second?

Assume 10 MB/s per partition on the consumer side, because each message needs some work. 500 / 10 = **50 partitions**. Take 60, because it can be divided well, and because adding partitions later changes which key goes where.

## What does it cost to answer 1 million questions a day with a language model?

Each question: 2,000 tokens in, 300 out. That is 2 billion in and 300 million out per day. With example prices of 1 dollar per million in and 5 dollars per million out: 2,000 + 1,500 = **3,500 dollars a day**, over a million a year.

**Say also:** the input costs more than half. So shorten the context, use prompt caching, and send easy questions to a small model. Look up the real prices.

## How much memory does a vector index for 100 million documents need?

Ten parts per document: 1 billion vectors. 768 numbers · 4 bytes = 3 KB. That is 3 TB, plus the links of the index. With one byte per number: **about 0.8 TB**. With stronger compression less than 100 GB, and then you check the best results with the exact vectors.

## The goal is 99.9 % availability. How much downtime is that, and what if five services depend on each other?

A year has 8,760 hours. 0.1 % is **8.8 hours a year**, or 43 minutes a month.

Five services in a row, each with 99.9 %: 0.999⁵ = 99.5 %. That is 44 hours a year. So each one must be better than the goal, or you must be able to answer without some of them.

## How long does a request from Europe to the US west coast and back take at least?

About 9,000 km. Light in glass travels about 200,000 km per second. There and back: 18,000 / 200,000 = 90 ms. In reality it is **about 140 to 160 ms**, because the cable is not straight.

**Say also:** a new HTTPS connection with TCP and TLS 1.3 needs two such trips before the request and one for the answer: more than 400 ms. That is why connections are kept open.

## How many people sort parcels in a hub for a city with 5 million inhabitants?

Assume one parcel per person and week: 5 million a week, about 800,000 on each of six days. A person scans and sorts about 400 an hour: 3,000 in a shift. 800,000 / 3,000 = **about 270 people a day**, without machines.

Nobody knows the right number. The interviewer checks whether you divide the question into parts that you can defend.
