---
tags: ["discovery", "scoping", "deployment", "product feedback"]
sources: [["Exponent: forward deployed engineer interview guide", "https://www.tryexponent.com/blog/forward-deployed-engineer-interview-the-definitive-2026-guide-fde", "2026"]]
---

A **forward deployed engineer** (FDE) is a software engineer who works directly with one customer. You build real software with their data, inside their systems, and for their problem.

## What you do
Normal product engineers build one thing for many customers. An FDE builds many things for one customer. A typical week: on Monday you sit next to a planner and watch how they work. On Tuesday you find out that the most important data is in an Excel file. On Wednesday you build a first version. On Thursday three people try it. On Friday you tell your product team what is missing in the product.

The work is a circle: understand the problem, choose a small part, build, bring it into real use, measure, and bring back what you have learned.

It is **not** sales, and not only consulting. You write code that has to work in production.

## What is tested in the interviews
1. **Coding**: practical tasks, often with untidy data.
2. **System design**, with a customer in it: rights, old systems, limits.
3. **Decomposition**: a vague problem and an hour of time. See the next page.
4. **A role play**: a customer is dissatisfied or wants something impossible.
5. **Stories about yourself**: what have you done, and with what effect?

They pay attention to your **judgement**: what do you ask first, what do you leave out, how do you say no?

## Three days at a customer, as a story
A machine factory. The task: “We want AI for our maintenance.”

- **Day 1.** You do not build. You sit next to the planner for three hours. He copies numbers from two systems into a list, each morning, 90 minutes. Nobody had mentioned it.
- **Day 2.** You show a page that puts both sources together. Ugly, with real data. He finds a mistake in two minutes: machine 14 has two names.
- **Day 3.** Three planners use it. 90 minutes become 10.

The calculation for the manager: 80 minutes · 4 planners · 220 days = **1,170 hours a year**. Only now do you talk about a model that predicts failures. You have the data for it, and their trust.

## What goes wrong

| Mistake | How you notice | Better |
|---|---|---|
| building what was asked for | nobody uses it after a week | watch the work first |
| a special solution for each wish | the fifth customer has the fifth version | settings in the product, and say no |
| only talking with the manager | the users are against it | find the person whose day gets better |
| no access to data | week three, still waiting | ask on day one who grants it |

## Custom or product? A rule
Once: build it for the customer. Twice: write down what is equal. Three times: it belongs into the product. Tell your product team with a number: “Three customers, two weeks each.”

## When this job does not fit you
If you want to polish one system for years, travel bothers you, or unclear tasks make you nervous. Saying this honestly is better for both sides.

## Interview questions
**Why do you want to be an FDE and not a software engineer?** Give a real reason with an example. For instance: "I enjoy it most when I see somebody use what I have built. In my last job I sat with the support team for a day, and learned more than from a month of tickets. I like unclear problems and I like talking to people." Also mention that you know the difficult side: travelling, old systems, pressure.

**Tell me about something you built for a user you sat next to.** Use this structure: 1. The person and their problem. 2. What you noticed that was not in the task. 3. What you built in the first week. 4. A number that changed. 5. What you would do differently today. Two minutes are enough.

**How do you decide what goes into the product?** Ask: do other customers have the same problem? A good rule: build it separately and small for the first customer. If the second one needs it too, look for what they have in common. With the third one, it belongs in the product.
