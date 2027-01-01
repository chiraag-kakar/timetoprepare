---
tags: ["candidate generation", "ranking", "two-tower", "feature store", "cold start"]
sources: [["TensorFlow recommenders", "https://github.com/tensorflow/recommenders"]]
---

**The question.** Design the home page of a video service: 200 million users, 50 million videos, a fresh list of 30 in under 200 ms, and better every day.

## The numbers
200 million people · 3 visits = 600 million lists a day, about 20,000 per second at peak. If you rated all 50 million videos for each list, that would be 1 trillion ratings per second. Impossible.

## The basic idea: a funnel
As in a job application: first roughly sort out by documents, then conduct a few long conversations.

1. **Finding candidates**: from 50 million to about 500. Quick and rough.
2. **Rating**: an exact model gives each of the 500 a score.
3. **Mixing**: choose 30 so that the list is varied.

## The design

```diagram
u (0,0) User
h (1,0) Home
c (2,0) Candidates
r (2,1) Ranker
f (3,1) Features
e (0,1) Events
t (1,1) Training
u -> h
h -> c
h -> r
c -> r
r -> f
u -> e
e -> t
t -> r
t -> c
```

1. Ann opens the page.
2. Several sources deliver candidates **at the same time**: new videos from people she follows, videos similar to those she liked, what similar people like, what is popular in her country.
3. The service fetches the features: what has Ann watched in the last few minutes, how popular is each video?
4. The model calculates the scores for all 500 in one go, in about 50 ms.
5. Mixing: not five videos from the same person in a row, nothing already seen, add something new.
6. Show it. Every click and every second watched goes into a log. New models are trained from it every day.

**Similarity with vectors**: one network turns Ann into a list of numbers, another does the same with each video. Close together means suitable. The nearest ones are found in a few milliseconds with an approximate index.


## The interface and the data

### The interface

```wrap
GET /home?user&context → items with reasons
POST /events
internal: candidates(user, n), rank(user, items)
```

### Data tables

```wrap
event(user, item, kind, position, model_version, at)
user_features(user, key, value, at)
item_vector(item, vec, version)
impression(list_id, user, items, scores)
```

## A failure, step by step
A new model is better in the offline test (+3%). Online, the viewing time falls by 2%.

1. In the test, the feature "average viewing time of the video" was calculated from today's data, although the event was last week. The model had seen the **future**.
2. In operation, this value does not exist yet for new videos. So it is 0, and all new videos fall to the bottom.

This is called training-serving skew. The remedy: when a list is shown, store the features **exactly as the model saw them**, and train only on these. And compare every day: is the distribution of each feature in operation the same as in training? A feature that is suddenly 0 in 40% of cases must trigger an alarm.

## Common wrong answers
- One large model over all products for each visit.
- Training with data that you will not have when somebody visits.
- Measuring only clicks. A shocking picture wins every time.

## Interview questions
**Why not score every video for every user?** Because of the numbers above. In addition, 99.99% of the videos are obviously unsuitable, for example in a language that Ann does not speak. Cheap rules can sort these out.

**A new user. A new video. What do you show?** This is called **cold start**. *New user*: what is popular in their country and language. Perhaps ask for three interests. After the first five videos, you already know a lot, if the system reacts immediately. *New video*: nobody has watched it, so there are no numbers. Use its content (title, picture, sound, creator) for a first estimate, and deliberately show it to a few hundred suitable people. If they like it, more.

**How do you know that a change is really better?** First offline: would the new model have ranked the videos that people really watched higher? This is only a rough filter. Then an A/B test with 1% of people for two weeks. Do not only measure clicks, because sensational titles win there. Measure whether people watch to the end, whether they come back next week, and how often they press "not interested".

**The model learns from what it showed. Is that a problem?** Yes, a large one. If it never shows cooking videos, it never learns that Ann likes them, and becomes more and more certain. This is a **feedback loop**. Solutions: about 1 to 5% of the places are given to slightly random candidates. When training, take into account that things at the top are clicked more often just because of their position. And keep a small group of people who get the old model, as a comparison.

**The rating model fails.** After 100 ms, use the order of the candidate sources. If everything fails, a list of popular videos from the cache. The page must never be empty.

## What is expected at each level

**Mid.** Splits into candidates and ranking, and stores events.

**Senior.** Explains vectors, feature consistency, cold start, exploration and A/B tests.

**Architect.** Asks what the business really wants, sets limits against harm, and plans the platform on which many teams run models.
