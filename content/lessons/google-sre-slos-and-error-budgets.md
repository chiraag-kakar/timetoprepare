---
tags: ["SLI", "SLO", "SLA", "error budget", "burn rate", "toil"]
sources: [["Site Reliability Engineering (free online)", "https://sre.google/sre-book/table-of-contents/", "2016"]]
---

Google created the job of the **site reliability engineer** (SRE): software developers who look after operation. Their most important idea is to express reliability in a number, and to treat **some failure as allowed**.

## Three abbreviations
- **SLI** (indicator): what you measure. "Share of requests answered successfully within 300 ms."
- **SLO** (objective): your own goal. "99.9% within 28 days."
- **SLA** (agreement): a contract with the customer. "Below 99.5% you get money back." It is always looser than your own goal.

## The error budget
100% is the wrong goal. Each additional nine costs far more, and the user's phone has bad reception more often than that anyway.

With 99.9% in 28 days, about **40 minutes** of failure remain. This is the **error budget**. As long as there is some left, the team can bring out new features boldly. If it is used up, reliability comes first.

This ends the eternal argument between "faster!" and "more careful!": both sides look at the same number.

## An argument, solved with a number
99.9% in 28 days are 40 minutes. On day 12, a failure of 25 minutes. 15 minutes remain for 16 days.

The product team wants to release the new checkout on day 14. What does the budget say?

- Normally, releases use up about 1 minute per week. 15 minutes are enough for this.
- But a new checkout is no normal release. If it goes wrong, it takes 10 minutes to notice and go back.
- So: yes, but for 1% of the users first, and with a switch. Then a failure costs 0.1 minutes and not 10.

Without the budget, this would have been a discussion about courage and fear.

**When the budget is used up**, it must have consequences that were agreed upon **before**: for example no new functions until the two main causes are repaired. If the boss makes an exception every time, it is only a graph.

**What you can copy**: one indicator, measured where the **user** is, and a page with the consequences, signed by both sides.

**What not**: 20 SLOs for a team of five. Begin with one: "logging in and buying works". And do not take over 99.9% because it sounds good. Ask at which value customers begin to complain.

## Interview questions
**What are SLI, SLO and SLA?** See above. An example for all three: measured were 99.93% (SLI), the goal was 99.9% (SLO), 99.5% was promised in the contract (SLA).

**The error budget is used up, and product wants to launch. What happens?** The rule should have been agreed **before**, by both sides: then only repairs and security updates go out until there is budget again. Exceptions are possible, but somebody with responsibility has to decide openly. I would also ask where the budget went. If a single failure of a provider used it up, a different answer is right than with ten faulty releases of our own.

**When do you wake somebody at night?** According to the **burn rate**: how quickly is the budget being used up? If 2% of the monthly budget is gone within one hour, call. If it falls slowly over days, a normal task is enough. So nobody is woken by a short, harmless peak.

**How do you choose good indicators?** Take what a user would notice: does the page open? Is it quick? Is the data right? Not "processor at 80%", because no user has ever been sad about that.

**How many nines do you need?** Ask what a failure costs and what the parts below you promise. You can hardly become better than your most unreliable necessary part.
