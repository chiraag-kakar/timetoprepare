---
tags: ["queue depth", "cold start", "admission control", "Little's law"]
sources: [["Google Cloud: autoscaling LLM inference", "https://docs.cloud.google.com/kubernetes-engine/docs/best-practices/machine-learning/inference/autoscaling"]]
---

**The question.** Your assistant gets 1,000 requests a minute. Then it is mentioned on television, and there are 100,000 (1 lakh). How does the system survive this?

## The short answer
Scale by the **length of the queue**, and not by the load of the graphics card. But no autoscaler helps in the first minutes, because new machines start too slowly. For this time you need a reserve, a limit at the entrance, and a simpler answer as a replacement.

## The numbers
Suppose a machine works on 40 requests at the same time and needs 8 seconds for each. It then manages 40 / 8 = 5 per second.

| | Before | After |
|---|---|---|
| Requests per minute | 1,000 | 100,000 |
| Per second | 17 | 1,667 |
| At the same time (per second · 8 seconds) | 133 | 13,333 |
| Machines needed | 4 | **334** |

The third row uses **Little's law**: whatever is in the system equals the arrivals per second multiplied by the time they stay.

Now the unpleasant part. A new machine has to be found, start, download the weights and load them onto the card. Suppose this takes 5 minutes. During this time, 500,000 requests arrive, and your 4 machines manage 6,000. **Nobody waits for the rest.** So waiting alone is not a plan.

## Which signal?

| Signal | Why (not) |
|---|---|
| Load of the graphics card | Bad. It shows almost 100% as soon as anything is running, with 1 or with 40 requests. |
| Processor load | Bad. The processor has little to do. |
| **Waiting requests per machine** | Good. It rises immediately when there is not enough. |
| Places used in the batch | Good for fast answers: it reacts before a queue forms. |
| Time to the first word | Good as an alarm. As a control signal, it comes a little late. |

The rule is simple: new number = current number · measured value / target value. If each machine has 30 waiting requests and the target is 10, you need three times as many. Set an upper limit for each step and for the total, because of the money.

If your target is a very short waiting time, use the places in the batch. If you want to use the cards well, use the queue.

## The design

```diagram
u (0,0) Requests
g (1,0) Gateway
q (2,0) Queue
r (3,0) Replicas
s (2,1) Autoscaler
f (1,1) Fallback
w (3,1) Warm spare
u -> g
g -> q
q -> r
q -> s
s -> w
w -> r
g -> f
```

**In the first seconds**
1. The gateway knows how much can be accepted: waiting tokens and free memory.
2. Whoever would have to wait longer than, for example, 10 seconds is not put into the queue. They get an honest answer immediately, or the replacement.
3. Paying customers and running conversations come first.

**In the first minutes**
1. A **warm reserve** takes over: machines on which the model is already loaded. During quiet times, they do work that can wait, such as nightly evaluations.
2. Simple questions go to a [small model](/lessons/model-routing). Answers become shorter.
3. If the contract and the data allow it, an outside provider takes the overflow.

**After that**
The new machines are ready, the queue becomes shorter, and the limits are removed step by step.

## Starting faster
- Keep the weights on a disk in the machine, and do not download them each time.
- Keep the program image small, and have it there beforehand.
- A smaller or [quantized](/lessons/quantization-14-gb-of-weights-on-an-8-gb-card) model loads faster.
- If you know the date, such as a sale or a match, scale up **before** it.

## When something fails
- **It scales up and down all the time.** Go up fast and down slowly, for example only after 10 quiet minutes.
- **A machine is removed in the middle of an answer.** First give it nothing new, let it finish, and then switch it off.
- **There are no more cards.** This happens. So reserve a minimum by contract, and be able to use a second region or a second type of card.
- **Retries make everything worse.** The programs of the users send again and double the load. Tell them when they may come back, and limit the retries.

## Interview questions
**Can you scale down to zero?** For internal tools at night, yes. The first person in the morning then waits several minutes. For a product with users, always keep at least two machines, in different locations.

**How large should the reserve be?** Calculate backwards: how fast does the load rise in your worst known case, and how long does a machine need to start? The reserve must cover the difference. Everything beyond that is a business decision, because each idle card costs money.

**Why count tokens and not requests?** One request with 100,000 tokens takes more than 100 short ones. If all are about equally long, requests are enough. Otherwise use waiting **tokens**.

**How do you test this?** With a load test that has the same mix of long and short texts as real use, and with a jump and not a slow rise. Practise it before the television does.
