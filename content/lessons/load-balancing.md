---
tags: ["L4", "L7", "round robin", "least connections", "health check"]
sources: [["Google SRE book: load balancing in the data centre", "https://sre.google/sre-book/load-balancing-datacenter/"]]
---

One server is not enough for many users, and it can fail. So you use several servers and put a **load balancer** in front of them. It has the public address, receives all requests, and distributes them.

## How it distributes
- **Round robin**: one after the other. Good if all requests are about equally heavy.
- **Weighted round robin**: stronger servers get more.
- **Least connections**: the server with the fewest open connections gets the next request. Good if some requests take much longer.
- **Hashing**: a calculation with the user or address decides. So the same user always comes to the same server. Good for caches.

The balancer also asks each server regularly, "Are you healthy?", for example with a call to `/health`. If a server does not answer, it gets no more requests.

## Layer 4 and layer 7
- An **L4** balancer sees only addresses and ports, like a postal worker who looks only at the envelope. It is very fast and works for every protocol.
- An **L7** balancer opens the envelope and reads the HTTP request. It can send `/images` to one group of servers and `/pay` to another. It can also end the encryption, look at cookies, and repeat failed requests. This costs more computing time.

## Keep servers free of memory
If the server stores in its own memory that Anna is logged in, Anna must always come back to this server. If it fails, she is logged out. It is better to store the session in a common place, such as Redis, or in a signed token. The servers are then **stateless**: each of them can answer each request. You can add or remove servers at any time.

## Taking a server out without an error
A new version is rolled out, and a few users see the error 502. Usually it is this order that is missing:

1. The server gets the signal SIGTERM.
2. It reports "not ready" at `/ready`, but **continues to work**.
3. It waits, for example 10 seconds, until every load balancer has noticed.
4. It accepts nothing new and finishes what is running, at most 30 seconds.
5. It closes the connections to the database and ends.

Without step 3, new requests arrive at a server that is already closing. More about this in [graceful shutdown](/lessons/graceful-shutdown).

## Why “two random ones” beats “the emptiest one”
Ten balancers, each with its own slightly old picture of the load. Server 7 has just become free. All ten see it, and **all ten** send their next requests there. A second later it is overloaded, and another one looks empty. The load swings back and forth.

Better: take **two servers at random** and choose the emptier of the two. The balancers now choose differently, and the worst server is still avoided.

**When you need no load balancer:** one server with a copy in reserve is enough for many internal tools. And between your own services, a client library can choose the server itself.

## Interview questions
**How does a load balancer decide?** It first takes only the healthy servers. Among these it chooses according to a rule, such as round robin or least connections. An L7 balancer looks at the address in the request first and thereby chooses the group.

**When do you use L4, when L7?** L4 for the highest speed or for protocols other than HTTP. L7 when the decision depends on the content of the request. Large systems use both, L4 in front of L7.

**How do you avoid the balancer being a single point of failure?** Run at least two. In the simple form, one works and the other one watches it, and takes over its IP address if it fails. In the large form, several work at the same time, and DNS or the routing in the network (anycast) distributes the traffic among them. Cloud providers do this for you.

**All servers look idle, but requests are waiting. Why?** Often a **connection pool** is empty, for example the one to the database. All its connections are in use. Look at the slow queries, before you make the pool larger.
