---
tags: ["candidates", "features", "training-serving skew", "ranking"]
sources: [["Google: rules of machine learning", "https://developers.google.com/machine-learning/guides/rules-of-ml"], ["Covington et al.: deep neural networks for YouTube recommendations", "https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/"]]
---

**The question.** The [news feed](/lessons/design-a-news-feed) delivers the posts of those whom you follow. This case is about the order. What does Ann see first?

Begin with the **goal**, and not with the model. “More clicks” brings loud headlines. Ask which behaviour the company wants to see more of in three months.

## What we need
- From about 1,500 possible posts choose 25, in under 200 ms.
- Learn from what people do, without strengthening what harms them.
- New posts and new people must get a chance.

## The numbers
- 35,000 feeds per second · 1,500 posts = 52 million values per second. A large model for each is too expensive.
- So in stages: 1,500 with a small model, 300 with a larger one. That is **10 million large evaluations per second**, five times fewer.
- One row of training data for each post shown: 300 million people · 250 posts a day = 75 billion rows a day. Nobody needs all of them. Keep all positive ones and a sample of the others.

## The design

```diagram
u (0,0) Ann
c (1,0) Candidates
s (2,0) Small model
m (3,0) Large model
v (3,1) Value, rules
f (2,1) Features
l (1,1) Log
u -> c
c -> s
s -> m
m -> v
f -> s
f -> m
v -> l
```

1. **Candidates**: posts of friends, plus some that fit your interests.
2. **Features**: the person (language, hour), the post (age, type, numbers), and both together (how often does Ann look at Ben’s posts?).
3. **Small model**: 1,500 become 300.
4. **Large model**: gives several probabilities at once: likes, comments, watches to the end, hides, reports.
5. **Value**: a weighted sum, for example `1 · like + 8 · comment + 2 · watch - 50 · hide`. The weights are a decision of people.
6. **Rules** at the end: not three posts from the same person in a row, no reported content, at least some new authors.
7. Everything that was shown is logged, **with the features as they were at this moment**.

## The interface and the data

### The interface

```wrap
POST /rank {user_id, candidates[], context} → [{post_id, value}]
```

### Data tables

```wrap
shown(user_id, post_id, position, features, model, at)
action(user_id, post_id, kind, at)
feature:{author}:{10min} → counters
```

## Going deeper
**An example.** Post A: like 10 %, comment 1 %, hide 0.1 %. Value: 0.10 + 0.08 - 0.05 = 0.13. Post B, a provoking one: like 12 %, comment 3 %, hide 1 %. Value: 0.12 + 0.24 - 0.50 = **-0.14**. Without the negative part, B would win clearly.

**The most expensive mistake: training and reality differ.** In training, “number of likes” is calculated from the database, after a week: 5,000. When the post was shown, it had 3. The model learns from the future. In the test everything looks excellent, and in reality nothing improves. The cure: **write down the features at the moment of showing** and train only with these.

**People click what is at the top.** Position 1 gets more clicks because it is position 1. If you ignore this, the model confirms itself. Give the position as an input in training and set it to a fixed value when ranking. In addition, show a small part in another order.

**New posts** have no history. Use the content, the author and a small share of places for trying out.

**How fresh?** The model is trained again daily. The counters (“likes in the last ten minutes”) are seconds old and come from a [stream](/lessons/stream-processing-windows-watermarks-and-state).

## When something fails
- **The large model is slow**: take the order of the small one.
- **Features are missing**: fixed default values, which were also used in training.
- **A new model is bad**: 1 % of the people first, an automatic stop when hides or reports rise, and a switch back in minutes.

## Common wrong answers
- Beginning with the architecture of the neural network.
- Only one goal: clicks.
- A random division into training and test. Divide by **time**, otherwise you test with the past of the future.

## Interview questions
**Offline the model is 3 % better, online nothing happens. Why?** The likely causes: different features in training and reality, a measure that does not fit the goal, a test on old data that the old model had chosen, or a slower answer that eats the gain. Compare the logged features with those of the training first.

**How do you decide that a new ranking is better?** With an experiment over weeks and not over hours: do people come back, and do they hide less? Look at new users and small authors separately. See [A/B testing](/lessons/design-an-a-b-testing-platform) and [statistics](/lessons/statistics-for-evals).

**How do you prevent that people only see their own opinion?** Reserve places for other sources, limit the share of one topic, and measure variety as its own number. Say openly that this costs short-term clicks.

**Why several probabilities and not one value?** Because the weights can then be changed without training again, and because you can see why something was at the top. One single number hides the decision.

## What is expected at each level

**Mid.** Stages from many to few, sensible features, and an experiment before the launch.

**Senior.** Names the difference between training and reality, the effect of the position, and a second goal against harm.

**Architect.** Discusses the goal itself, who sets the weights, and how the company notices slow damage that no weekly test shows.
