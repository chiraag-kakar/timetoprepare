---
tags: ["bounded context", "coupling", "distributed monolith", "Conway's law", "team topology"]
sources: [["Azure Architecture Center: anti-corruption layer", "https://learn.microsoft.com/en-us/azure/architecture/patterns/anti-corruption-layer"]]
---

When should a part of your program become its own service? If you cut in the wrong place, you get more work and more failures than before. This page gives you criteria.

## Bounded contexts
Take the word "product". For sales, it has a price and a picture. For the warehouse, it has a weight and a shelf. For accounting, it has a tax rate. If you force everything into one large class "Product", all teams get in each other's way.

A **bounded context** is an area in which each word has exactly one meaning, with its own model. Cut along these borders: sales, warehouse, accounting. Do not cut by technical layers such as "database service" or "frontend service".

## One word, three meanings
In a shop, everybody says "product".

| Area | What a product is there |
|---|---|
| Catalogue | texts, pictures, categories |
| Warehouse | weight, shelf, quantity |
| Invoice | description and price **at the time of purchase** |

In the old system there is one table `product` with 140 columns. The warehouse renames `weight`, and the invoice breaks.

With three contexts, each has its own small product. Only the number is common. When ordering, the invoice **copies** the description and the price. That is not a bad repetition but right: if the price changes tomorrow, yesterday's invoice must stay the same.

**How do you find the borders?** Listen. Where does the same word suddenly mean something different? Where do two teams ask each other for permission? What changes **together**? Look in the history:
```
git log --name-only --pretty=format: | sort | uniq -c | sort -rn | head -30
```
Files that almost always change in the same commit belong together.

**The mistake at the beginning**: borders by technology ("a service for the database, one for the rules"). Then every new feature affects all of them. If a typical change needs three teams, the border is in the wrong place.

## Interview questions
**How do you decide what becomes a service of its own?** Good reasons: teams block each other when publishing. One part needs completely different scaling. One part has special security requirements, such as payments. The parts change at very different speeds. Size alone is no reason. Test your cut with the past: take the last twenty features. How many of them would have needed changes in several services at the same time? If it is many, the cut is wrong.

Begin with **modules** in one program, with clear borders. A module can easily be taken out later. Bringing two services back together is hard.

**Two teams need the same table. What do you suggest?** Exactly one team **owns** it. The other one asks through an interface, or listens to events and keeps a small copy of what it needs. If both access it directly, neither can change it without breaking the other.

**How do you recognise a distributed monolith?** Services have to be published together. One page needs a long chain of calls one after the other. They share a database or a library with business rules. You then have the disadvantages of both worlds. Calculate: five services in a row with 99.9% availability each give only 99.5%.

**What does Conway's law say?** Systems take on the structure of the organisation that builds them. Three teams build a system with three parts. So plan teams and architecture together.

**How many services are reasonable?** Fewer than most people think: about one to three for each team, and never more than it can look after at night.

**How do you show data from three services on one page?** Through a small service for the interface that asks all three at the same time, or a prepared copy that is kept up to date by events.
