---
tags: ["pilot", "success metric", "rollout", "change management", "hand-over"]
sources: [["Google SRE book: reliable product launches", "https://sre.google/sre-book/reliable-product-launches/"]]
---

A demo shows that something is **possible**. A pilot shows that it is **useful**. In between lies the hardest part of the work.

## Before you build: one page
Write down with the customer: the problem, the number that should change, who uses it, what is **not** included, and what happens if the pilot succeeds. The last point is often forgotten. Then the pilot is a success and nothing follows.

## During the pilot
- Show something with **real data** in the first week, even if it is ugly. Wrong assumptions become visible while they are cheap.
- Begin with five people who want it. Sit next to them. Repair what disturbs them on the same day.
- Then 20 people, then everybody.

## From demo to production
A demo shows the best case. For production you also need: behaviour in the event of errors, rights, monitoring, backups, a way back, documentation, and somebody who can be called. Allow at least as much time for this as for the function itself.

**Handing over** begins early: training, documents, and one responsible person on the side of the customer. If it dies when you leave, you were not finished.

## What you hand over: the pilot agreement
The last of three documents for the sales assistant of Nordwind GmbH, after the [brief](/lessons/the-decomposition-interview) and the [map](/lessons/enterprise-integration). It is signed **before** the pilot begins.

**Extent.** 8 sales people from the region North, 4 weeks from 2 April. Read only.

| | Before | Goal | How it is measured |
|---|---|---|---|
| Preparation for a visit | 50 minutes | 15 minutes | stopwatch, the same 6 people |
| Visits with preparation | 50% | 90% | page opened before the appointment |
| Wrong statements | not known | below 2% | 50 pages per week, checked by the back office |

**Success** means: the first two goals are reached and the third is not violated. Then all 40 people get it from 15 May. The budget for this has **already** been approved.

**We switch it off at once if**
- somebody sees data from a customer that is not theirs, even once,
- more than 5% of the checked statements in a week are wrong,
- it cannot be reached for more than 4 hours on a working day.

Switching off takes one click (the switch `assistant_visits`), and Ms Lind may do it without asking us. The old way remains available during the entire pilot.

**Who is responsible afterwards**

| Task | During the pilot | From 15 May |
|---|---|---|
| Operation, first contact | we | IT department, Mr Demir |
| Rules for contracts | Mr Haas | Mr Haas |
| Weekly check of 50 pages | back office | back office, 20 pages |
| Changes to the prompt and tests | we | Mr Demir, with us for 3 months |

Mr Demir takes part from the **first** day. Whoever only gets a system at the end does not know why it is the way it is.

## Interview questions
**The demo went well, but nobody uses the pilot. What do you do?** Do not add functions. Watch two or three people at work. Usual reasons: it is an additional step and does not replace one. It is not where they work. They do not trust the numbers. Or the boss wanted it, not they. Find **one** person for whom it should save time every day, and make it work for them. Measure the use every week.

**The customer wants ten more functions before the start. How do you answer?** Repeat what they need, name the price, and offer a choice: "I understand that the ten points are important to you. If we do all of them first, we start in May. Or we start on the 4th with these three, and decide the rest with the experience from the first two weeks. Which do you prefer?" So it is their decision, with open cards.

**Production breaks an hour before the customer's board meeting.** 1. Limit the damage: go back to the last version or switch the function off. 2. Call the customer yourself, before they call you: what is affected, what you are doing, when you will speak again. 3. Offer a replacement, for example yesterday's numbers as a PDF. 4. Keep the promised time, even without news. 5. Look for the cause only afterwards, and write down what will change.

**How do you prove that it was worth it?** With the number from the first page: before and after, or compared with a team that does not have it yet.
