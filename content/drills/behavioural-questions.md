---
title: "Behavioural questions"
---

Tell one real story for each, in two minutes: situation, task, what **you** did, result. Add a number and what you learned. The weak answers are not wrong, they only show nothing. The strong ones are invented examples. Use them for the shape and never for the content.

## Tell me about a conflict with a colleague.

**What they look for:** can you disagree without making an enemy?

**Weak:** “I had a difficult colleague, but I stayed professional and we found a solution.”

**Strong:** “Ben wanted to split the service, I did not. We were going round in circles. I suggested that each of us writes down the **other** one’s best argument. In his, I saw that deployments blocked his team twice a week. That was the real problem. We kept one service, but separated the release. After two months nobody was blocked any more. I learned to ask for the pain behind a proposal first.”

## Tell me about a mistake you made.

**What they look for:** do you take responsibility, and did something change?

**Weak:** “I am a perfectionist.” Or a mistake that was really somebody else’s.

**Strong:** “I ran a migration without trying it on a copy. It locked the order table for eleven minutes on a Friday evening. I called it at once in the channel, stopped it, and wrote down what had happened. Then I built a check that refuses migrations with long locks. It has stopped three of them since, one of them mine.”

## Describe a technical decision you would make differently today.

**What they look for:** judgement over time.

**Weak:** “We should have used Kubernetes from the start.”

**Strong:** “I chose event sourcing for the billing, because we needed a history. With four people, every new report took days. A simple table with changes would have been enough. Today I ask first which question the history must answer, and who will look after it in a year.”

## How do you lead without being the boss?

**What they look for:** influence through clarity and not through rank.

**Weak:** “I have good communication skills.”

**Strong:** “Three teams had three ways to call services. I did not write a rule. I measured: 40 % of our incidents were time-outs. I built a small library with my own team, showed the numbers in a 15-minute talk, and helped the first other team for two days. After a quarter all three used it, because it saved them work.”

## You have too much to do. How do you decide?

**What they look for:** a method, and the courage to say no.

**Weak:** “I work more and make lists.”

**Strong:** “I had five requests and time for two. For each I wrote one line: who is waiting, and what happens if we do it in a month. Two of them had no answer to the second question. I told both people the same day, with the reason and a new date. One found another solution within the week.”

## Tell me about a project that failed.

**What they look for:** can you see why, without blaming?

**Weak:** “The requirements changed all the time.”

**Strong:** “We built a recommendation service for five months and it raised sales by nothing we could measure. We had tested it against our own taste. I should have shown a simple list of bestsellers to 5 % of the customers in week two. The next project I began exactly like this, and we stopped it after three weeks. That was a success, too.”

## How do you help a colleague who is falling behind?

**What they look for:** care and honesty together.

**Weak:** “I told my manager.”

**Strong:** “Cem’s reviews took many rounds. I asked him in private what was hard. He did not know the domain and was ashamed to ask. We worked together two hours a week for a month, and I gave him one part that he owned. His changes then needed one round. I also told him clearly what was still missing for the next level.”

## Tell me about a time when you disagreed with a decision and it was made anyway.

**What they look for:** disagree openly, then carry it honestly.

**Weak:** “I did what I was told.” Or: “I proved them wrong in the end.”

**Strong:** “I was against launching before the load test. I said it with the risk in numbers: three times the traffic of any day so far. My lead decided to launch. So I asked for one thing: a switch to turn off the new search. Then I helped to make it work. We needed the switch for 20 minutes. Without the decision we would have lost the season.”

## How did you deal with a serious incident?

**What they look for:** calm, order, and learning.

**Weak:** “I found the bug and fixed it.”

**Strong:** “Payments failed for 12 % of users. I took the lead: one person looks at the last release, one at the provider, I write an update every 15 minutes. We rolled back after 9 minutes, before we knew the cause. Repair first, understand later. In the review we found that the alarm came from customers and not from us. So the action was an alarm on the success rate, not ‘be more careful’.”

## When did you simplify something?

**What they look for:** senior people remove things.

**Weak:** “I refactored the code.”

**Strong:** “Our nightly job had nine steps and failed twice a week. I drew who reads the results. Four steps had no reader any more. I turned them off for two weeks, nobody noticed, and then I deleted 6,000 lines. The job now takes 20 minutes and has failed once in six months.”

## How do you work with unclear requirements?

**What they look for:** do you move forward anyway?

**Weak:** “I wait until the product manager has clarified it.”

**Strong:** “The task was ‘make the export better’. I talked to three customers for 20 minutes each. Two did not want a better file, they wanted the data in their own system. I showed a sketch the next day and built a small interface for one of them. So we learned in two weeks what a specification would not have said.”

## Tell me about feedback that was hard to hear.

**What they look for:** did you change your behaviour?

**Weak:** “I am told that I work too hard.”

**Strong:** “A junior said that she no longer asked in meetings, because my answers came too fast and sounded like a verdict. It hurt, because I wanted to help. Since then I ask one question before I answer, and I let others go first. Half a year later she led the design of our new cache, and I only asked questions.”

## How do you decide between speed and quality?

**What they look for:** not an opinion, but a rule.

**Weak:** “Quality always comes first.”

**Strong:** “I ask how expensive it is to change later. A screen we can change tomorrow: quick. A public interface or a data format: slow and careful. For the launch of the referral page I hard-coded three texts and wrote a ticket with a date. For the table of bookings, in the same week, I asked two others for a review.”

## What is the largest thing you have had an effect on?

**What they look for:** scope. For staff level: more than one team.

**Weak:** A list of technologies.

**Strong:** “The cost of our cloud grew faster than our customers. Nobody owned this. I showed the cost per order for each of six teams, picked the two largest causes with them, and wrote down how we review it each month. In a year the cost per order fell by 35 %. I wrote perhaps 300 lines of code. The rest was making it visible and keeping at it.”

## Do you have questions for us?

**What they look for:** do you choose, too?

**Weak:** “No, everything is clear.”

**Strong questions:** “What would I have done after six months so that you say: it was right to hire this person?” “Tell me about the last incident. What changed after it?” “Which decision are you discussing at the moment?” “How does somebody here get from senior to staff? Who was the last one?”

Ask people about their own work. This tells you more than a question about the culture.
