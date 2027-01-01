---
tags: ["strategy", "chain of rules", "composite"]
sources: [["Java design patterns: strategy", "https://java-design-patterns.com/patterns/strategy/"], ["Java design patterns: composite", "https://java-design-patterns.com/patterns/composite/"]]
---

**The question.** Design a shopping cart in which offers can be combined. New offers arrive every week, and the old code should not have to be changed for this.

## Requirements
- Add and remove articles.
- Offers: percent off, "buy three, pay for two", money off above a certain amount.
- Several at the same time, in a fixed order.
- A receipt that shows how the price comes about.

## The classes
- **Item**: name and price in cents.
- **Cart**: which articles, how many of each. Can add up.
- **Offer** (interface): `off(cart, left)` says how much is subtracted.
- **PercentOff**, **ThreeForTwo**, **MoneyOff**: versions.
- **Checkout**: knows the list of offers and creates the receipt.

```classes
C (1,0) Cart
K (2,0) Checkout
I (0,0) Item
O (2,1) Offer
P (0,2) PercentOff
B (1,2) ThreeForTwo
A (2,2) MoneyOff
C has I
K uses C
K has O
P is O
B is O
A is O
```

## How we get there
The first idea is an `if` for each offer in `total()`. Every week the method grows, and sooner or later somebody breaks an old one.

Better: each offer is a **class of its own** that answers only one question: "How much do I take off?" The checkout goes through the list. This is the **strategy pattern**.

## The complete code
[[class-design]]

## Walk through an example
Cart: 3 coffees at 500 and 1 cake at 1,500. Sum: 3,000. Offers in this order:

1. *Three for two on coffee*: −500. Remaining 2,500.
2. *10% off*: 10% **of what is left**: −250. Remaining 2,250.
3. *300 off above 2,000*: 2,250 is above it: −300. Remaining 1,950.

The receipt shows each line. So the customer understands the price, and you find mistakes quickly.

**The order changes the result.** If the 300 were subtracted first and then 10%, the result would be different: 2,500 − 300 = 2,200, minus 220 = 1,980. So the order has to be fixed by the business.

## What typically breaks, and a test for it
10% off and then 5 euros off are not the same as the other way round. For 100 euros: 85 against 85.50. If the order depends on which offer was added first, two customers pay different prices for the same basket. Give each offer a fixed rank. Round **once** at the end, or per line, but decide: 3 · 0.333 rounded per line gives 0.99, as a total 1.00. And test an empty basket, an amount below the discount, and an offer that expires between looking and paying.

## Interview questions
**Only one offer is allowed, the best one.** Write a class `BestOf` that itself is an offer and contains a list of others. It asks all of them and takes the highest value. Because it looks like an offer from outside, the checkout does not notice anything. This is the **composite pattern**.

**Can the price become negative?** Never let it. Each deduction is at most what is left.

**A coupon that may be used only once?** Checking the code is a separate task. It can fail, needs a database, and must not happen twice at the same time. It then only delivers an ordinary offer. Mark it as used when paying and not when it is entered.

**What about tax?** A separate step after the offers, with rules for each country.

## The same question at large scale
A shop with 1 million orders a day, on average only 12 per second, but 5,000 per second at a big sale, all for the same ten articles.

```diagram
u (0,1) Shopper
c (1,0) Catalogue
k (1,1) Cart
o (2,1) Orders
s (2,0) Stock
p (3,1) Payments
q (2,2) Events
w (3,2) Warehouse
u -> c
u -> k
k -> o
o -> s
o -> p
o -> q
q -> w
```

- **Browsing** comes from a cache and may be slightly old.
- **Ordering** recalculates the price on the server. Never trust the price from the browser.
- **Stock** is reserved with a condition: `UPDATE ... SET n = n - 1 WHERE n > 0`. For very popular articles, divide the number into ten rows.
- **Payment** has a unique key against double charging.
- If the price has changed since yesterday, show it before paying.
