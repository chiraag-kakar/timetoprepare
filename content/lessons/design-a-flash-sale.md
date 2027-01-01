---
tags: ["inventory", "hot row", "admission control", "oversell"]
sources: [["Azure Architecture Center: queue-based load leveling", "https://learn.microsoft.com/en-us/azure/architecture/patterns/queue-based-load-leveling"], ["Azure Architecture Center: throttling", "https://learn.microsoft.com/en-us/azure/architecture/patterns/throttling"]]
---

**The question.** Design the sale of 10,000 phones at a fixed minute. 5 million people wait on the page and press at the same time. Never sell more than there are, nobody may buy two, and the rest of the shop must keep working.

## The numbers
- 5 million clicks within 10 seconds = **500,000 per second**.
- 10,000 can win, so 0.2%. **99.8% of the work consists of saying no.**

This changes our view: the main task is a cheap, fast and friendly "no". The actual sale of 10,000 phones is easy.

## The design: a funnel

```diagram
u (0,0) Buyers
e (1,0) Edge
g (2,0) Gate
s (2,1) Stock
q (3,1) Orders
p (3,2) Payment
d (2,2) Database
u -> e
e -> g
g -> s
s -> q
q -> p
q -> d
p -> d
```

1. **CDN**: the page with the countdown is a fixed file. All 5 million get it from there. Our servers notice nothing.
2. **Gate**: at the start, the browser asks for admission. The gate checks login and bot protection, and lets through, for example, only 20,000, twice the stock. Everybody else immediately gets "sold out", from the edge.
3. **Reserving stock**: for those who got through, Redis does this in **one** step: has this person already bought? Is there anything left? Then subtract one and note the person.
4. **Order**: a message goes into a queue. The person sees "reserved for you, please pay within 10 minutes".
5. **Database**: workers create orders at a calm pace. A unique key (sale, person) prevents duplicates here too.
6. **Payment**, then shipping.

So 500,000 per second become 20,000, then 10,000, spread over a minute.


## The interface and the data

### The interface

```wrap
GET /sale/{id} (from the CDN)
POST /sale/{id}/token
POST /sale/{id}/reserve {token, key} → reservation
POST /reservations/{id}/pay
```

### Data tables

```wrap
sale(id, item, stock, starts_at)
reservation(id, sale_id, user_id, state, expires_at), unique (sale_id, user_id)
Redis: stock:{sale}:{0..19}, buyers:{sale}
```

## When something fails
- **Redis fails**: a copy takes over. It may have missed the last reservations. The database has the last word: it also counts and refuses the 10,001st.
- **The normal shop**: the sale has its own servers, its own database and its own connections. If it breaks down, the shop continues.
- **Clocks on phones are wrong**: only the server decides when it begins.

## Common wrong answers
- More servers as the only answer. The row with the stock does not get faster.
- Taking the stock when something is put into the cart. Bots empty the shop without paying.
- No fair order for those who wait.

## Interview questions
**All stock is one row. How do 500,000 requests a second touch it?** They do not. A row in a database manages only a few hundred changes per second, because each has to wait for the previous one. First, the gate reduces the requests. Second, the counter is in Redis, which manages around 100,000 per second. If that is not enough, divide the stock into 20 parts of 500 each, on different servers. If your part is empty, look into one or two others.

**Someone reserves and never pays.** A reservation has an end time. A delayed job returns it to stock after 10 minutes. Then people on a waiting list get a chance. If the payment arrives in the same second as the end, the change of state decides: only one of "paid" and "expired" can succeed. If "expired" wins, the money is returned.

**How do you keep bots out?** Several obstacles: only accounts that existed before the announcement. Registration for the sale the day before. A limit for each account, address and card. A puzzle in doubtful cases. And a check of the orders **before** shipping: 50 orders to the same address are cancelled.

**How do you keep it fair, and how do you prove it?** "First come, first served" rewards the fastest connection and bots. Fairer: everybody who registers within the first minutes takes part in a **draw**. To prove it, publish the method and a hash of the random starting number beforehand, and reveal the number afterwards. Then anybody can check the result.

## What is expected at each level

**Mid.** Uses a queue and an atomic counter, and does not oversell.

**Senior.** Adds admission control, bucketed stock, expiring reservations and recovery after a failover.

**Architect.** Asks whether a raffle would be fairer and cheaper, isolates the sale from the shop, and rehearses it.
