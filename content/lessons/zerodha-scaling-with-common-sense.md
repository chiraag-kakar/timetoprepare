---
tags: ["simplicity", "Postgres", "caching", "cost"]
sources: [["Scaling with common sense", "https://zerodha.tech/blog/scaling-with-common-sense/", "2020"], ["Working with PostgreSQL", "https://zerodha.tech/blog/working-with-postgresql/"]]
checked: "2026-12-31"
---

**Zerodha** is one of the largest stock brokers in India. Every morning when the market opens, everyone comes in the same minute. In 2020 the technical team had about 30 people. Their recipe is called "common sense".

## Their rules
- **Improve the program first, then buy machines.** Most limits turned out to be the database, and most of those a bad query.
- **Few calls over the network.** Each one costs time and can fail.
- **Boring technology.** They push PostgreSQL very far, with hundreds of billions of rows. They even use an additional PostgreSQL as a cache in front of the large ones.
- **New technology only when it earns its place.** They moved more than 20 TB of completed financial records to ClickHouse, because it is really better for that.

"Boring" does not mean old. It means: the mistakes are known, the limits are known, and there are people who can repair it.

## The rule behind the rules
Two of their principles, in our own words: scaling begins with well-built software, and not with infrastructure. And a framework that manages 500,000 "hello world" answers per second is worth nothing if the database behind it manages 1,000. The **slowest part** decides.

A calculation to go with it: a page needs 5 ms in the program and 95 ms in the database. A program that is twice as fast saves 2.5%. A query that is twice as fast saves 47%.

In an interview, their head of technology added: on the main way of a request, everything comes from memory, and nothing touches a disk.

**What you can copy**: before each new technology, ask which measured limit it removes. If nobody can name one, it stays out.

**What not**: "PostgreSQL for everything" as a dogma. They themselves moved large, unchanging tables to ClickHouse when the reason was there. And 30 people for this load only works with an experienced team that stays for years.

## Interview questions
**The site is slow. Do you add servers?** Not immediately. First measure where the time goes. If the servers are at 20% and wait for the database, additional servers make it worse, because they open even more connections. Order: slow queries and missing indexes, unnecessary calls, repeated work into a cache. Add servers if they themselves are really busy. In an acute emergency, more servers may be right as first aid, if they are the bottleneck.

**When is a new technology worth its risk?** Ask four questions: which problem does it solve that we **have today**? Have we used up the possibilities of what we already have? Who will operate it in three years? How do we get rid of it if it does not work? A new thing has to be **much** better and not just a little.

**How do you prepare for a rush that comes at a known time?** You know when it comes, so do the work beforehand: start servers early, because automatic scaling is too slow for a single minute. Fill caches, load static files from a CDN, move reports to a different time. Decide which functions may be switched off. Test with recorded traffic, multiplied by two.

**What does a tool cost apart from its price?** Learning, operating, updating, monitoring, security gaps, and finally replacing it. Multiply this by the number of tools.
