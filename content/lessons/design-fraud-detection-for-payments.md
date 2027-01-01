---
tags: ["imbalance", "velocity features", "rules", "delayed labels"]
sources: [["Stripe: a primer on machine learning for fraud detection", "https://stripe.com/guides/primer-on-machine-learning-for-fraud-protection"], ["Google: classification, accuracy, precision, recall", "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall"]]
---

**The question.** Each payment is allowed, checked further, or refused. 5,000 per second, at most 100 ms. About 1 of 1,000 is fraud.

## What we need
- Stop as much fraud as possible **without** annoying honest customers.
- A reason for each refusal. In many countries this is a legal duty.
- React to new tricks within hours.

## The numbers
First the money, because it decides everything. An example per day:

- 430 million payments a day, 0.1 % of them fraud: **430,000 cases**, 80 euros each: 34 million euros.
- The system finds 80 %. So 86,000 cases remain, about 7 million euros.
- It wrongly refuses 0.5 % of the honest ones: **2.1 million people a day**. If each means 2 euros of lost profit, that is 4.3 million.

Look at the alarms: 344,000 right and 2.1 million wrong. **Only 1 of 7 refused payments is really fraud**, although the model sounds good. This is what happens when something is rare. And “99.9 % correct” is what a program reaches that never says fraud.

## The design

```diagram
p (0,0) Payment
r (1,0) Rules
m (2,0) Model
d (3,0) Decision
f (2,1) Features
h (3,1) People
t (1,1) Truth
p -> r
r -> m
f -> m
m -> d
d -> h
h -> t
t -> m
```

1. The payment arrives with card, amount, device and shop.
2. **Features** are fetched from fast memory: how many payments with this card in the last 10 minutes? How far from the last place?
3. **Rules** first: blocked cards, impossible things. They are quick and can be changed within minutes.
4. The **model** gives a probability.
5. The **decision** compares it with limits: below 2 % allow, above 60 % refuse, in between ask for a second proof (3-D Secure).
6. Everything is written down with all values.
7. **People** look at difficult cases. Their result and the complaints of the customers become the truth for the training.

## The interface and the data

### The interface

```wrap
POST /decisions {payment} → {action: allow|challenge|refuse, reasons[], id}
POST /decisions/{id}/outcome {fraud: true}
```

### Data tables

```wrap
decision(id, payment_id, features, rules_hit, score, action, model, at)
count:{card}:{window} → number and sum
link(account_id, device_id), link(account_id, address_id)
```

## Going deeper
**Velocity features carry the most.** A stolen card is tried with small amounts: five payments of 1 euro in three minutes. Count per card, per device and per address, in windows of 1 minute, 10 minutes, 1 hour and 1 day. They are kept in a stream and must be seconds old.

**The limit is a calculation and not a feeling.** With a fraud probability p and an amount b: refusing costs the profit if the customer is honest, allowing costs b if he is not. Refuse if `p · b > (1 - p) · profit`. With b = 80 and a loss of 2 for a wrong refusal: from p = 2.4 % on. For 2,000 euros, from 0.1 % on. So the limit depends on the amount.

**The truth comes late.** A customer notices fraud on the bill and complains after weeks. The last six weeks look too good. Train with older data, and mark the newest as “not known yet”, and not as “honest”.

**You do not see what you refuse.** Was the refused payment really fraud? Nobody knows. Allow a small random part of the medium cases, for small amounts, and learn from it. This costs money, and it is the price of knowing.

**Networks.** 40 accounts with the same device are suspicious together, and harmless one by one. Connect accounts over device, address and card, and give the size of the group to the model.

## When something fails
- **The model does not answer in 50 ms**: decide with rules alone. Never stop all payments.
- **A wave of attacks**: a person sets a new rule in minutes. The model learns it in the next days.
- **The model gets worse slowly**: watch how the probabilities are distributed. If suddenly 3 % are above the limit in place of 0.6 %, something has changed: the world or your data.

## Common wrong answers
- Accuracy as the measure.
- A random division of the data. The same card is then in both parts. Divide by time.
- Only a model and no rules. Then you need days to react.

## Interview questions
**Which measure do you use?** Precision and recall, and the curve of both, because fraud is rare. In the end euros: prevented damage minus lost honest sales. And the share of honest customers who are stopped, because they do not come back.

**How do you explain a refusal?** Keep for each decision the rules that applied and the features with the largest effect. The customer hears something general: “Please confirm with your bank.” Support sees the details. Too much information helps the other side.

**How do you launch a new model?** Let it calculate along for two weeks without deciding. Compare where it differs, and let people look at these cases. Then 1 % of the decisions, then more. Keep the old one ready.

**Fraudsters adapt. What does this mean for the system?** The model gets older faster than in other fields. So: train often, set rules by hand in between, watch for new patterns without labels, and never publish exactly why something was refused.

## What is expected at each level

**Mid.** Rules and a model, counts over short times, and precision and recall in place of accuracy.

**Senior.** Calculates the limit from money, handles late truth, and launches in the shadow of the old model.

**Architect.** Balances damage, lost customers and law, plans the work of the people who check, and treats the other side as an opponent who learns.
