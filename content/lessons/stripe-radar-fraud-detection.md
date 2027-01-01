---
tags: ["classification", "precision and recall", "threshold", "feature", "embeddings"]
sources: [["How we built it: Stripe Radar", "https://stripe.dev/blog/how-we-built-it-stripe-radar", "2023"], ["Payments Intelligence Suite", "https://stripe.com/en-ee/blog/using-ai-optimize-payments-performance-payments-intelligence-suite"]]
checked: "2026-12-31"
---

**Stripe Radar** decides for each card payment whether it is genuine or fraud, in less than 100 milliseconds, before the money moves.

## The balance
There are two mistakes. If you block too little, thieves win. If you block too much, honest customers leave, annoyed. By its own account, Stripe wrongly blocks about 0.1% of the legitimate payments.

So the model does not say "yes" or "no", but gives a score, for example 0.82. A **threshold** decides what happens. In between there is a third way: ask for an additional confirmation, for example in the bank's app.

## Which signals
More than 1,000 of them. Many are counts over the entire network: how often was this card used in the last hour? With how many different shops? Does the country of the card fit the address?

The newest step: a model trained on tens of billions of payments creates an **embedding** for each payment, similar to words in a language model. It looks at the **sequence**. In this way it recognises **card testing**: a thief tries hundreds of stolen numbers with tiny amounts. For large customers, the detection of this rose from 59% to 97%, according to the company.

## Rare events deceive you
About 1 in 1,000 payments is fraud. A program that always says "genuine" is right in **99.9%** of cases and catches nobody. So accuracy is the wrong number here.

Calculate with a million payments, 1,000 of them fraud. The model finds 800 of them, and wrongly blocks 0.1% of the genuine ones, so 999.

- Of the blocked ones, 800 of 1,799 are really fraud: 44%.
- So more than half of the blocked customers are honest, although the error rate is "only 0.1%".

Therefore there is the third way: when in doubt, ask for a confirmation and do not block.

In 2022, Stripe replaced a combination of two models (decision trees plus a neural network) with a single neural network. The trees were good, but they were slow to train again and hard to combine with newer methods. The **speed of learning** was the reason, because thieves change their methods every week.

**What you can copy**: calculate in money. A missed fraud costs perhaps 80 euros, a customer driven away 15 euros in profit, and perhaps the customer for good.

**What not**: a model from the first day on. Ten good rules ("more than 5 cards per hour from one device") catch a lot and can be explained to every customer.

## Interview questions
**Design a fraud detection system for card payments.** *At payment*: collect the features (the finished counters lie in a fast memory), calculate the model, apply rules (for example "always block this list"), decide. The total budget is 100 ms. If the model fails, simple rules take over. *In the background*: a stream of events updates the counters. *Training*: weekly with new results. Attention: at training time, use only values that were known **at the moment of payment**. *Introduction*: the new model runs along silently at first, then for 1%.

**Precision or recall: which matters more here?** Both, and the exchange rate is money. A missed fraud of 100 euros costs the goods, the fee and the trouble. A blocked honest purchase of 100 euros costs the profit, perhaps 20 euros, and maybe the customer forever. Calculate the expected costs for each threshold and take the lowest. A shop with a small profit margin will choose differently from one that sells software.

**Why is accuracy a useless number here?** If 1 payment in 1,000 is fraud, "everything is fine" is right 99.9% of the time and catches nobody.

**What is hard about the labels?** They come late. A customer complains only weeks later. And from blocked payments you never learn whether they were genuine. So let a tiny random part through in order to learn from it.
