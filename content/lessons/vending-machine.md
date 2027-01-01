---
tags: ["state pattern", "transaction"]
sources: [["Java design patterns: state", "https://java-design-patterns.com/patterns/state/"]]
---

**The question.** Design a vending machine that takes coins, sells items and gives change. It must never keep both the money and the item.

## Requirements
- Insert coins, choose an item, get the item and change.
- Cancel returns the money.
- Clear answers for "sold out" and "not enough money".

## The classes
- **Slot**: name, price and number of an item.
- **State** (interface): `insert`, `choose`, `cancel`.
- **Idle**: waits for the first coin.
- **HasMoney**: there is money inside.
- **Machine**: knows the slots, the money and the current state. It passes every button on to the state.

```classes
M (1,0) Machine
S (1,1) State
I (0,2) Idle
H (2,2) HasMoney
L (2,0) Slot
M has L
M has S
I is S
H is S
```

## How we get there
The same button does different things at different times. "Choose" without money: "please insert money first". With money: sell.

You could write an `if (state === ...)` in each method. With two states this works. With five states and six buttons, you have 30 cases spread over the whole class.

With the **state pattern**, each state is its own class that contains what each button does **in this state**. A new state is a new class.

## The complete code
[[class-design]]

## Walk through an example
Cola costs 150. State: Idle. Insert 100: the state becomes HasMoney, amount 100. Choose cola: 100 < 150, answer "50 missing", nothing changes. Insert 100: amount 200. Choose cola: there is one, and it is enough. **Only now** reduce the stock, give the item and 50 change. State: Idle.

The order matters: **first check everything, then change everything**. So there is no way in which the money is gone and the item is not there.

## What typically breaks, and a test for it
The machine takes the money, reduces the stock, and then the spiral jams. Money gone, no chocolate. So the order is: check stock and change, hand it out, **confirm with the sensor**, and only then keep the money. And the change: with coins of 1, 3 and 4 and an amount of 6, "always the largest" gives 4 + 1 + 1. If only one 1 is left, it fails, although 3 + 3 would be possible. Our real coins are chosen so that the simple way works, but only as long as all kinds are in stock.

## Interview questions
**What if it has no suitable coins for the change?** Check this **before** selling: can I make 50 out of the coins I have? If not, refuse and return the money, or show "exact change only" beforehand.

**How do you calculate the change?** With usual coins, always take the largest that fits: for 70: 50, 20. With unusual values, this can go wrong: with coins of 1, 3 and 4 it would give 4+1+1 for 6 and not 3+3. Then you need dynamic programming.

**Add card payment.** An interface `Payment` with "how much is available", "take" and "give back". Coins and card are two versions.

**Why state and not strategy?** A strategy is chosen from outside. Here the object changes **by itself**.

## The same question at large scale
100,000 machines, 10 million sales a day, about 120 per second. That is little. The difficulty is the poor connection.

```diagram
m (0,1) Machine
g (1,1) Gateway
q (2,1) Sales
p (1,0) Cards
d (3,1) Stock
r (3,2) Routes
c (2,2) Settings
m -> g
g -> p
g -> q
q -> d
d -> r
c -> g
```

- The machine stores each sale itself first, and sends it when it has a signal. Each sale has a unique id, so sending it twice does no harm.
- New prices are fetched by the machine. Nobody has to reach it from outside.
- The stock is calculated from the last count minus the sales. So the system knows which slots will be empty tomorrow, and plans the route of the truck.
- If a card was charged but nothing fell out, the machine reports this, and the money is returned automatically.
