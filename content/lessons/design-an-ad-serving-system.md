---
tags: ["auction", "budget pacing", "frequency cap"]
sources: [["Azure Architecture Center: cache-aside", "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside"]]
---

**The question.** A page opens. Choose an advertisement in under 100 ms, and never spend more than an advertiser's budget.

## What we need
- Find the most suitable ad out of millions.
- Total time under 100 ms.
- Keep to budgets and to limits such as "at most 3 times a day per person".
- Count displays and clicks correctly, because they are billed.

## The numbers
100,000 requests per second. 1 million active ads. Checking each one for each request would be 100 billion calculations per second. So we have to narrow it down in stages, like a funnel.

## The design

```diagram
p (0,0) Page
k (1,0) Candidates
f (2,0) Filter
m (3,0) Scoring
a (3,1) Auction
l (2,1) Log
p -> k
k -> f
f -> m
m -> a
a -> l
l -> f
```

1. **Find candidates (10 ms).** An index in memory knows: which ads want "India, mobile phone, sports"? 1 million becomes about 1,000.
2. **Filter (5 ms).** Budget used up? Already seen three times? Blocked for this page?
3. **Score roughly (10 ms).** A simple model reduces it to 100.
4. **Score exactly (30 ms).** A larger model estimates the probability of a click.
5. **Auction (1 ms).** Value of an ad = bid per click · probability of a click. Ad A pays 1 euro with 1% probability: 1 cent. B pays 0.40 with 4%: 1.6 cents. **B wins**, although it pays less per click, because people like it more.
6. Display it, and send an event "shown" into the log.


## The interface and the data

### The interface

```wrap
POST /bid-request {slot, user context} within 100 ms
GET /click?token=signed
PUT /campaigns/{id} {budget, bid, targeting}
```

### Data tables

```wrap
campaigns(id, advertiser, daily_budget, bid, targeting)
index: feature → campaigns, in memory
events(impression_id, kind, campaign, price, time)
spend(campaign, day, amount)
```

## Going deeper
**Never overspend.** Hundreds of servers decide at the same time. If each one asked a central counter, it would be too slow. So each server gets a **small share** of the budget, for example 5 euros, and fetches new when it is used up. When the budget comes to an end, the shares become smaller. A tiny overspending is still possible, because clicks arrive late. The company bears this and not the advertiser.

**Spreading over the day (pacing).** Without control, a budget would be used up at 9 a.m. If an ad is ahead of its plan, it takes part in only some of the auctions, for example 40%.

**Counting is billing.** Fast counters are for control. For the bill, all events are read from the log again, duplicates and bots are removed, and only this result counts. The address behind a click is signed, so that nobody can invent clicks.

## When something fails
- **The exact model is slow**: after 30 ms, use the rough score.
- **One index server fails**: carry on with the candidates of the others. A slightly worse ad is better than an empty space.
- **Everything is too slow**: show a fixed ad. The page itself must never wait.

## Interview questions
**What does the winner pay?** In a **second-price auction**, just enough to stay ahead of the second. Then it is worthwhile to bid honestly what it is worth to you. In a **first-price auction**, you pay your bid, so everybody tries to guess and bid lower. Many marketplaces today use first-price, because it is easier to check.

**How do you handle new ads without any data?** The model does not know them, so they would never be shown and never get data. Estimate from similar ones, and reserve a small part of the displays for trying things out.

**What about privacy?** Only use what people have agreed to, keep it for a short time, and offer ads that fit the **content of the page** instead of the person. This also works without tracking.

**How do you limit "3 times a day per person"?** A small counter for each person and ad in a fast memory, which expires after a day. If it is not available, prefer not to show the ad again.

## What is expected at each level

**Mid.** Targeting rules, an auction, and counting of views and clicks.

**Senior.** Works with a time budget, an index in memory, budgets across servers, and exact billing apart from fast counts.

**Architect.** Explains second-price and first-price rules, the feedback between model and data, privacy without personal ids, and trust of advertisers.
