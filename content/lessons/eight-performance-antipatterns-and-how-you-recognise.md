---
sources: [["Amazon Builders' Library: timeouts, retries and backoff with jitter", "https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter"], ["Google SRE book: handling overload", "https://sre.google/sre-book/handling-overload/"]]
---

A doctor does not think of every illness but of the frequent ones first. These eight explain a large part of all slow systems. For each: the trace it leaves, a calculation, and the repair.

## 1. Too many small calls (chatty)
A page asks for a profile, then for 30 pictures, each one on its own. 31 calls · 20 ms, one after the other = 620 ms.
**Trace**: many short bars behind each other in the trace. **Repair**: one call for all of them, 30 ms.

## 2. Fetching too much
`SELECT *` brings 200 columns with 40 KB per row, although three are shown. 500 rows are 20 MB per request.
**Trace**: network and memory are high, the database itself is calm. **Repair**: name the columns, use pages.

## 3. The database as a calculator
Formatting, sorting and JSON are done in SQL, on the one machine that is hardest to enlarge.
**Trace**: its processor is at 95%, while 20 application servers are idle. **Repair**: move the calculating out, but leave filtering inside.

## 4. Creating instead of reusing
A new HTTP client or a new database connection for each request.
**Trace**: tens of thousands of connections in TIME_WAIT, and each call takes 30 ms longer. **Repair**: one client for the whole program, and a [pool](/lessons/connection-pools).

## 5. Waiting with an occupied thread
200 threads, each one waits 2 seconds for another service. At most 100 requests per second, with the processor at 5%.
**Trace**: low load, long queue. **Repair**: asynchronous waiting, time limits, or a separate small pool per partner.

## 6. No cache where everybody asks the same
The exchange rate is fetched 5,000 times per second and changes once a minute.
**Trace**: the same query at the top of the list. **Repair**: keep it for 30 seconds. One call remains per server and 30 seconds.

## 7. The retry storm
A service fails. Everybody tries three times. If three layers each do this, it is 3 · 3 · 3 = **27 times** the load on the one that is already lying on the floor.
**Trace**: the number of requests rises **while** the users become fewer. **Repair**: only one layer repeats, with growing pauses and chance, and a budget: at most 10% additional requests.

## 8. The busy neighbour
One customer, one report, one nightly job takes everything.
**Trace**: slow for some, at certain times. Divide the graph by customer. **Repair**: limits per customer, separate pools, large jobs in their own queue.

## Which one is it? The order of questions
1. Is one machine **busy** (processor, disk, network)? Then 2, 3 or 6.
2. Is nobody busy, and still everybody waits? Then 1, 4 or 5.
3. Did it get worse **after** a failure? Then 7.
4. Does it only concern **some**? Then 8.

These four questions take two minutes, and in an interview, they show a method and not a guess.

## Interview questions
**You combine 30 calls into one. What do you lose?** Each part can no longer be cached on its own, and the slowest one determines the time for everything. So combine what belongs together, and load slow parts later.

**How do you find number 7 before it happens?** Switch off a service in the test, and count the requests that arrive at it. If it is more than 1.1 times the normal number, you have found it.

**Which one do you see most often?** Number 1 in its form as N+1 queries: a loop with a query in it. It works with 5 rows in the test and fails with 5,000 in production.

**Is `SELECT *` always wrong?** No. For one row by its key it does not matter much. It becomes expensive with many rows, large text columns, and when it prevents an index-only scan.
