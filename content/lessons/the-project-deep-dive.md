---
tags: ["deep dive", "trade-offs", "preparation"]
sources: [["AWS: architecture decision records", "https://docs.aws.amazon.com/prescriptive-guidance/latest/architectural-decision-records/welcome.html"]]
---

“Choose a project and explain it to me.” It sounds like the easiest round. Then comes: “Why this queue? What was the alternative? How many messages? What broke first?” After five questions many people say: “That was decided before my time.”

## Choose with four questions
- Did I make at least **three decisions** in it?
- Do I still know the **numbers**?
- Did something go wrong?
- Can I draw it in five minutes?

If one answer is no, take another project. Smaller and yours is better than large and somebody else’s.

## The page you prepare
Write one page, and learn it:

1. **Why.** One sentence for somebody outside: “Shops waited up to two days for their money.”
2. **Numbers.** Users, requests per second, data, people, months.
3. **The drawing.** At most seven boxes.
4. **Three decisions**, each with the alternative and the price.
5. **The worst day.** What broke, how you noticed, what you changed.
6. **Today.** What you would do differently.

**Example of a decision.** “We wrote payouts into a table and not into Kafka. We had 40 per second at peak, and a table can take thousands. In return, every payout is a row that the support team can see. The price: at about 50 times the load we would have to change it.” Calculation, gain, price, limit. Four sentences.

## The chain of whys
Practise with a friend who only asks “why?”:

- Why a second database? *Reports slowed down the orders.*
- Why not a copy for reading? *The reports needed other indexes.*
- Why not at night? *The shops wanted today’s numbers.*
- How fresh must they be? *We first said one second. Then we asked: an hour was enough.*
- So did you need it at all? *Honestly, a copy with two more indexes would have been enough for the first year.*

The last answer is not a defeat. It is exactly what the round is looking for.

## The time

| Minute | What |
|---|---|
| 0 to 3 | why it existed, and your role |
| 3 to 10 | drawing and numbers |
| 10 to 35 | their questions |
| 35 to 40 | what you would change |
| 40 to 45 | your questions |

## When you may not say everything
Say it at the start: “I leave out names and exact amounts. The proportions are right.” Never show documents of your employer. Somebody who tells secrets will tell yours, too.

## Common mistakes
- Ten boxes with product names and no numbers.
- Defending every decision. Name the one that was wrong before it is found.
- “Best practice” as a reason.

## Practise with a clock
Record yourself while you explain the project in seven minutes. Then count: how often did you say “we”, how many numbers were there, and when did you first say **why** it existed? If that is later than half a minute, begin again.

## Interview questions
**What was the most difficult technical decision?** Two real options, what spoke for each, what you chose, and what it cost. If one of them was obviously better, it was not a difficult decision.

**What would break first if the load were ten times as high?** Know it, with a number: “The table with the payouts: at about 2,000 writes per second the index no longer fits into memory. Until then we have room for a factor of 50.”

**How did you test it?** Name what you tested and what you did not. “We never tried the failure of a whole region. We wrote it down as a known risk.”

**If you began today, what would you leave out?** Almost every project has a part that nobody needed. Naming it shows more judgement than any part that you are proud of.
