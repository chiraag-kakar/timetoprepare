---
tags: ["order book", "price-time priority", "sequencer", "determinism", "replication"]
sources: [["LMAX: the Disruptor", "https://lmax-exchange.github.io/disruptor/disruptor.html"]]
---

**The question.** Design an exchange for 5,000 stocks: accept orders, match them by price and time, and send prices to everyone. 1 million orders a second, under 100 microseconds inside the system, fair, and nothing may ever be lost.

## How trading works
For each stock there is an **order book**. On one side are buyers, with the highest price at the top. On the other are sellers, with the lowest at the top.

If a buyer offers 100 and a seller wants 100 or less, they trade. If several offer the same price, the one who was there **first** goes first.

**Example**: sellers offer 50 shares at 100 and 80 at 101. Somebody wants to buy 70 for at most 101. They get 50 at 100 and 20 at 101. 60 remain at 101.

## The numbers
A busy stock gets 100,000 orders per second. So there are only **10 microseconds** for each. A single access to an SSD takes 100. So everything has to happen in memory.

## The design

```diagram
m (0,1) Members
g (1,1) Gateways
s (2,1) Sequencer
e (3,1) Engines
b (2,0) Replica
p (3,0) Prices
l (2,2) Log
m -> g
g -> s
s -> e
s -> b
s -> l
e -> p
```

1. Members send orders to **gateways**. These check the form, the identity and the limits.
2. The **sequencer** gives each order a running number. **This is the moment that decides who was first.**
3. It sends the numbered orders to the matching engine, to one or two replicas, and to the log.
4. The **matching engine** works through them in exactly this order. One thread for each stock.
5. Results go back to the members, and the prices to everybody.


## The interface and the data

### The interface

```wrap
newOrder(id, stock, side, price, quantity, kind)
cancel(id)
replace(id, price, quantity)
feeds: trades, best prices, full book with sequence numbers
```

### Data tables

```wrap
log(seq, time, kind, payload)
book: price → queue of orders, by side
order index: id → place in the queue
trade(seq, buy_order, sell_order, price, quantity)
```

## Rollout, cost and end
- **Rollout**: let the new system run next to the old one for weeks and compare every single trade. Then move a few quiet stocks, then the others in groups, always at a weekend. The first day of a month or of a quarter is not a good day.
- **Cost**: the machines are cheap, because there are few. What is expensive: the second site, the lines between them, the audit, and tests with all members.
- **Owner**: one team owns the order book, and another one that is independent of it checks the results. A change to the rules of trading needs the consent of the supervision.
- **It stops making sense** if there are only a few hundred orders a second. Then a normal database with one transaction per trade is easier to explain and to audit. Also if there is no need for a fixed order: a shop needs no exchange.

## A failure, step by step
The main engine and its copy calculate the same thing from the same list of orders. One day, their results differ in one trade.

1. The code uses a map, and its order when going through it is random.
2. Two orders with the same price and the same time are therefore handled in a different order.
3. The main engine fails. The copy takes over, with a different order book.

For an exchange, this is the worst case: trades that were reported do not exist. So no random order, no clock, no decimal numbers, and nothing from outside in the engine. Time comes with the order from the sequencer. And both calculate a check sum over the entire book every 1,000 orders. If they differ, stop **immediately** and do not find out at the end of the day.

## Interview questions
**Why one thread for each stock?** Orders for a stock have to be handled one after the other anyway, because each one changes the book. Several threads would have to wait for each other, and passing on a lock alone takes longer than the entire matching. One thread that never waits, and has its data in the processor's cache, manages millions per second. Different stocks run on different cores.

**The main engine dies in the middle of a trade.** No problem, because the state follows from the log. The replica has received the same numbered orders and calculated the same book, but has not sent anything out. It notes the last number that was reported and takes over from there, within milliseconds. For this to be right, the program must be **deterministic**: same input, same result. So no use of its own clock; the time comes from the sequencer. And: a result may only be sent out when the order is safe on at least two machines.

**How does everyone get the price at the same moment?** By **multicast**: the network itself duplicates one packet to all recipients, not one after the other in the program. In addition, all members in the data centre have cables of the same length. Each message has a number. If one is missing, it is requested again or a complete picture is loaded.

**How would you prove to a regulator what happened at 10:32:07?** Play back the log of this day up to this moment. Since the program is deterministic, exactly the same book appears, with every order. Clocks are synchronised to within microseconds. The log is stored so that it cannot be changed, and signed. You also need to keep the version of the program from that day.

**How do you store the book in memory?** Prices move in fixed steps, such as 0.01. So use an array: each place is a price, and in it a queue of orders. Best price, inserting and deleting take the same short time each.

**A price suddenly falls by 20%.** Fixed limits stop trading for a few minutes (**circuit breaker**). Then an auction finds a new common price.

**How do you test a new version?** Run last week's log through the old and the new version. Every trade must be identical, except where a change was intended.

## What is expected at each level

**Mid.** Describes an order book with price and time.

**Senior.** Explains a single writer, sequenced log, replicas and gap recovery.

**Architect.** Joins technology with market rules, fairness, regulators, risk limits, opening auctions and a second site.
