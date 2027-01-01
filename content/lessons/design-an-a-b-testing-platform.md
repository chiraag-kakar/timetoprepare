---
tags: ["bucketing", "exposure event", "significance"]
sources: [["Adding error bars to evals", "https://arxiv.org/abs/2411.00640"]]
---

**The question.** Design an experimentation platform for A/B tests. How do you assign users, and how do you know that the result is real?

## The idea
You want to know whether a green button brings more purchases than a blue one. Half of the visitors see green, half blue, at random. Everything else is the same. If green is better, it is because of the button and not because of the weather.

## What we need
- Define an experiment: variants, shares, who takes part.
- Each person always sees the **same** variant.
- The assignment must not slow down the page.
- Calculate results with a statement about how certain they are.

## The design

```diagram
u (0,0) App server
s (1,0) Settings
e (1,1) Events
n (2,1) Nightly run
r (3,1) Result
u -> s
u -> e
e -> n
n -> r
```

**Assigning without a database**
1. Calculate `hash(experiment name + user number) mod 10,000`. The result is a number from 0 to 9,999.
2. 0 to 4,999 is blue, 5,000 to 9,999 is green.

The same person always gets the same number, on every server, without storing or asking anything. The name of the experiment is part of it so that the groups are mixed differently for each experiment.

**Collecting**
3. The settings of all experiments lie in the memory of each server and are renewed every few seconds.
4. When a person really **sees** the button, an event "exposure" is sent. Purchases are events too.
5. Every night, both are combined and the results calculated.


## The interface and the data

### The interface

```wrap
GET /assignments?user=… → variants
POST /exposures (batch)
PUT /experiments/{id} {share, variants, metrics, guardrails}
```

### Data tables

```wrap
experiments(id, layer, salt, share, state)
exposures(experiment, variant, unit_id, first_seen)
results(experiment, metric, variant, count, sum, sum_squares)
```

## Going deeper
**Count from what was seen.** If only 10% ever reach the page with the button, but you count all users, the effect is hidden behind 90% who could not have noticed anything.

**Check the split.** You planned 50 to 50 and got 50.6 to 49.4 with a million people. This looks harmless, but it is practically impossible by chance. Something is broken, for example one variant crashes for some. Then the entire result is worthless. This is called **sample ratio mismatch**.

**How many people do you need?** Rule of thumb: 16 · p · (1 − p) / difference². With a purchase rate of 5% and a hoped-for improvement to 5.5% (0.005): 16 · 0.05 · 0.95 / 0.000025 = about **30,000 per group**. For half the difference, you need four times as many.

**Several experiments at the same time.** Those that could disturb each other go into a common **layer**, where each person takes part in only one. All others run independently.

## When something fails
- **A variant makes the page slower or produces errors**: guard numbers are watched, and the experiment stops by itself.
- **The platform fails**: everybody gets the normal variant.

## Interview questions
**How do you know that the result is real?** 1. The split is right. 2. The length was fixed beforehand, with at least one or two whole weeks. 3. The **confidence interval** does not contain zero: "+2% to +6%" is good, "−1% to +7%" is not proven. 4. The guard numbers are fine. 5. It makes sense. A surprise of +40% is usually a mistake.

**Why should you not look every day and stop when it is good?** By chance, the numbers go up and down. If you look 14 times and stop at the first good moment, about one in five useless changes "wins", and not one in twenty. Either wait until the end, or use a method that was made for repeated looking.

**When does random assignment by person not work?** If people influence each other. If half of the drivers get better offers, they take journeys away from the other half. Then assign whole cities or time periods.

**What if nothing significant comes out?** This is also a result. Take the simpler version, and write down what you learned.

## What is expected at each level

**Mid.** Stable assignment by hash, event logging, and comparison of two groups.

**Senior.** Explains exposure, ratio check, early stopping, layers for parallel tests, and guard metrics.

**Architect.** Knows when randomising people is wrong, as with markets and networks, and builds a culture where failed tests are published too.
