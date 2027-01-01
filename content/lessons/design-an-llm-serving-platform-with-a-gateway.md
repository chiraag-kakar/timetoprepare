---
tags: ["continuous batching", "KV cache", "prefix routing", "token budget", "fallback"]
sources: [["The vLLM paper", "https://arxiv.org/abs/2309.06180"], ["Google Cloud: autoscaling LLM inference", "https://docs.cloud.google.com/kubernetes-engine/docs/best-practices/machine-learning/inference/autoscaling"]]
---

**The question.** Design the platform through which 200 product teams use language models: some run on our own graphics cards, some come from outside. 50,000 requests a second at peak, the first word in under 500 ms, a budget for each team, and no data where it must not go.

## What we need
- One common interface to all models.
- Limits and costs per team.
- Rules: which data may go to which model?
- If a model fails, another one takes over.
- Use the expensive cards well.

## The numbers
50,000 per second · 300 tokens of answer = 15 million tokens per second. If a machine creates 15,000 per second, that is **1,000 machines**. If a third of the requests can go to a small model that is ten times faster, you save about 300 of them. So choosing the right model is the greatest lever, and it is not a detail.

## The design

```diagram
t (0,1) Teams
g (1,1) Gateway
r (2,1) Router
p (3,0) GPU read
d (3,1) GPU write
x (2,0) Outside
c (1,0) Policy
t -> g
g -> c
g -> r
r -> p
p -> d
r -> d
g -> x
```

1. A team's service calls the **gateway**.
2. It checks: who is this? Is there budget left? Which class of data is it?
3. It masks personal data if necessary.
4. The **router** chooses the model, and then the copy.
5. The answer comes back word by word (**streaming**) and is passed on immediately.
6. Usage is recorded: team, product, model, tokens in and out, duration, cost.

For our own models, some cards handle the **reading** of the prompt and others the **writing**, because the two disturb each other.


## The interface and the data

### The interface

```wrap
POST /v1/responses {model | capability, input, tools, max_tokens, stream}
POST /v1/embeddings
PUT /teams/{id}/budget
GET /usage?team&by=model|feature
```

### Data tables

```wrap
team(id, budget_month, spent, data_class)
model(name, version, kind, price_in, price_out, max_context)
request(id, team, feature, model, tokens_in, tokens_cached, tokens_out, ttft_ms, cost, status)
```

## Rollout, cost and end
- **Rollout**: begin with the gateway alone, in front of the providers that the teams already use. It brings costs and rules under control from the first day. Your own graphics cards come later, for the first task that is large and steady.
- **Cost**: cards cost money by the hour, whether they work or not. Calculate the price per million tokens at your **real** use. At 20% use, it is five times as high as at 100%.
- **Owner**: the platform owns the gateway, limits and models. Each product team owns its prompts, its tests and its budget.
- **It stops making sense** if a few teams use one provider. Then a small shared library with limits and a log is enough. Operating your own models is not worth it as long as the volume varies a lot.

## Going deeper, step by step
How many conversations fit on a card is calculated in [KV caching](/lessons/kv-caching-what-can-the-next-token-reuse). How free places are filled is shown in [continuous batching](/lessons/continuous-batching). How the number of machines follows the load is explained in [inference autoscaling](/lessons/inference-autoscaling).

## A failure, step by step
A new customer sends requests with 100,000 tokens each, 20 at the same time.

1. The limit counts **requests**: 20 are harmless.
2. Reading each of them takes 10 to 20 seconds of computing time on a card.
3. Everybody else on the same cards waits. Their first word comes after 15 seconds and not after 0.5.

So limit by tokens and not by requests, and count the input as well. Cut long inputs into pieces (chunked prefill), so that the short ones get a turn in between. And give very long requests their own group of machines. The number to watch is the time to the first word, separately by length of the input. In the average, this problem is invisible.

## Interview questions
**A GPU has room for how many people at once, and what decides that?** The memory and not the computing power. The model itself occupies a large part. What remains is for the **KV cache**: for each token of each running conversation, the model remembers something, depending on its size tens to hundreds of kilobytes. Example: 100 KB per token, a conversation with 8,000 tokens needs 800 MB. If 40 GB are free, there is room for **50 conversations**. So the length of the texts decides. Accept new requests according to free memory and not by number.

**How do you route when each request takes between one second and two minutes?** "In turn" fails here: one copy gets three giants, another three dwarfs. Look at how many tokens are waiting at each copy and how much memory is free. In addition: if many requests begin with the same long system prompt, send them to a copy that **already has** this beginning in its cache. This saves a large part of the reading. But do not overload it, so weigh the two.

**A provider is down. What does the user see?** Ideally nothing. Before the first word: the gateway switches to a comparable model of another provider after a short wait. For each task, a substitute is defined and **tested**, because prompts do not work equally well everywhere. If it happens in the middle of the answer: do not simply begin again. Either let the substitute continue from the text so far, or say openly that it was interrupted. If one provider fails repeatedly, a circuit breaker leaves it out completely.

**The bill doubled in a week. Where did it go?** Because each request is recorded with team, product and version, you can break it down. Typical causes: a new version sends the entire history each time. An agent goes round in circles. Somebody uses the largest model for simple sorting. Retries after time-outs. To prevent it: a budget with a warning at 80%, a limit per run, and an alarm for the **speed** of spending and not only for the monthly total.

**Why limit by tokens and not by requests?** One request with 100,000 tokens is a thousand times more expensive than one with 100. Before the call, reserve the input plus the maximum output. Afterwards, return what was not used.

**How do you make sure that no data goes where it must not?** Each team declares the class of its data. The gateway knows which models are permitted for which class, and refuses everything else. Prompts are not stored by default.

## What is expected at each level

**Mid.** Has a gateway, streaming and a cache.

**Senior.** Explains batching, KV memory, prefix routing, token limits and fallbacks.

**Architect.** Decides what to host and what to buy, plans GPU purchase against demand, and governs data, quality and cost for the company.
