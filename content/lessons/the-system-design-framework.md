---
tags: ["requirements", "estimation", "API", "data model", "bottleneck"]
sources: [["System design primer", "https://github.com/donnemartin/system-design-primer"]]
---

System design interviews feel frightening because there is no single right answer. With a fixed procedure, you always know what comes next. This page gives you one for 45 minutes.

## The seven steps
**1. Clarify (5 minutes).** Who uses it, and for what? Choose three or four functions and say what you leave out. Then ask about the qualities: how many users, how fast, how fresh, what must never happen?

**2. Estimate (3 to 5 minutes).** Requests per second, storage, and the ratio of reading to writing. Rounded numbers are enough. A day has about 100,000 seconds.

**3. Interface (3 minutes).** Three to five calls with input and output. This shows whether you have understood the task.

**4. Data (5 minutes).** What do you store? By which key is it read? Only then choose the database.

**5. The simple drawing (5 to 8 minutes).** Client, service, database, and only what the numbers really demand. Follow **one** request from beginning to end and speak aloud.

**6. Go deeper (15 minutes).** Say yourself where it gets difficult, and choose two places. For each: the problem, two solutions, your choice, the price.

**7. Failures and conclusion (5 minutes).** What happens if the cache, the database or a whole site fails? What do you measure? What would you do next?

## A worked estimate
100 million daily users, each opens the app 10 times: 1 billion requests a day. Divided by 100,000 seconds: 10,000 per second. In the evening about three times as many: 30,000. If one server manages 1,000, you need 30 plus reserve.

## Common mistakes
- Starting to draw without having asked.
- Naming tools ("I take Kafka") without saying why.
- Building for a billion users when there are ten thousand.
- Staying silent for minutes while thinking.
- Defending a mistake. "Good point, I would change that" makes a better impression.

## The clock, as a table

| Minute | You do | You have at the end |
|---|---|---|
| 0 to 5 | ask, choose four functions | a list and three qualities with numbers |
| 5 to 9 | estimate | requests per second, storage, one sentence: “So reading is the problem” |
| 9 to 12 | interface | three to five calls |
| 12 to 17 | data | tables or keys, and the most important query |
| 17 to 25 | simple drawing | one request followed from start to end |
| 25 to 40 | go deeper twice | two problems with two ways each |
| 40 to 45 | failure, measure, next step | an end that you chose yourself |

Write these minutes in the corner of the board. If you are still asking questions at minute 10, you will have no time for the part that decides about the level.

## Use every number you calculate
A number without a consequence is decoration. Finish the sentence: “…and therefore…”.

- 30 writes per second, **and therefore** one database is enough for years.
- 100,000 reads per second, **and therefore** a cache, because one database manages perhaps 10,000.
- 5 TB a day, **and therefore** object storage and a plan for deleting.

## When the procedure is wrong
If the interviewer says “Let us look only at the storage”, leave the plan and go there. And for a [change to an existing system](/lessons/break-up-a-monolith-without-stopping), begin with what hurts today and not with functions and numbers.

## Interview questions
**You have 45 minutes. How do you structure the answer?** With the seven steps above. Say the plan at the beginning: "I would first clarify the requirements, calculate briefly, then show a simple design and go deeper in two places. Is that all right for you?" This makes you look calm, and the interviewer can say what interests them.

**Estimate the storage for a photo app with 100 million daily users.** Assumption: 1 in 10 uploads a photo each day: 10 million photos. Each is stored in several sizes, together 2 MB: 20 TB a day. In a year: 7,300 TB, so about 7 PB. In five years, about 36 PB. With three copies it would be more than 100 PB, with erasure coding at 1.5 times about 55 PB. The information **about** the photos is tiny: 1 KB each are 10 GB a day. Conclusion: photos belong in object storage and a CDN, the information in a database.

**What if you do not know the topic at all?** Go back to the basic questions: what is stored, who reads it, how often, and what must never happen? This leads you to a sensible design for every topic.

**Your interviewer says nothing for ten minutes. What do you do?** Ask for the direction: “I would now go deeper into the fan-out. Or would you like to see the storage?” Silence often means that you may lead. Offer two ways and recommend one.
