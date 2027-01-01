---
tags: ["Erlang", "connection per process", "simplicity"]
sources: [["The WhatsApp architecture", "https://highscalability.com/the-whatsapp-architecture-facebook-bought-for-19-billion/", "2014"], ["1 million is so 2011", "https://blog.whatsapp.com/196/1-million-is-so-2011", "2012"], ["How WhatsApp grew to nearly 500 million users", "https://highscalability.com/how-whatsapp-grew-to-nearly-500-million-users-11000-cores-an/"]]
checked: "2026-12-31"
---

When Facebook bought **WhatsApp** in 2014, it had about 450 million active users and only 32 engineers. How is this possible? Mainly because of the things they did **not** build.

## How it was built
The servers were written in **Erlang**, a language made for telephone exchanges. Each connection is its own very small process. If one crashes, a supervisor restarts it, and nobody else notices. New code can even be loaded while the system runs.

They pushed a single server beyond **2 million** open connections. They did this with patience: measure, find the next limit, remove it, measure again.

## What they left out
No advertising, no games, few additional functions. Once a message was delivered, it was deleted from the server. So they did not have to look after huge archives. Fewer parts mean fewer failures and fewer nights without sleep.

## Where the numbers come from
There are two different numbers, and they are often mixed up. **2 million** connections on one server were a record in a test of limits. In daily operation, by a talk from the same time, there were about 150 chat servers with around **1 million** phones each, out of roughly 550 servers in total.

Why only half? If a server fails, its million phones connect to the others within a minute. Whoever runs everything at the limit has no space for this. That is **headroom**, and it is the difference between a record and an operation.

**What you can copy**: ask of every function "what will it cost us for ever?" before it is built. And plan servers for the moment in which a neighbour fails.

**What not**: Erlang because of the number. It fits connections that mostly wait. And a small team also carried a risk: few people knew the whole system. This is seldom mentioned in the success story.

## Interview questions
**How many open connections can one server hold, and what limits it?** Not the number of ports, as many believe. A connection is identified by the addresses and ports of **both** sides, so a server can hold millions on a single port. The first limits are: the number of open files allowed by the system (adjustable), then **memory**: with 10 to 50 KB per connection, a million need 10 to 50 GB. Then the processor for heartbeats and encryption. In practice you often plan with a few hundred thousand per server, because if it fails, all of them reconnect at the same time.

**How do you serve hundreds of millions with a small team?** 1. Do few things, and do them well. 2. Use few, well-known technologies. 3. Automate operation. 4. Keep servers without state, wherever possible, so that a failure is boring. 5. For each new part ask: who will repair it at three in the morning? 6. Use ready-made services for whatever is not your core.

**Why are many light processes better than threads here?** A thread needs perhaps a megabyte of reserved memory, and the operating system has to switch between them. An Erlang process needs a few kilobytes. In addition, each one is isolated: a mistake in one connection cannot disturb another one.

**What is the disadvantage of deleting messages from the server?** The phone is the only place with the history. Several devices and changing phones become harder. Every "leave it out" has a price that you should know.
