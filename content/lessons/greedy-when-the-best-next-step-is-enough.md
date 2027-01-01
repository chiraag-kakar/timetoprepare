---
tags: ["greedy", "exchange argument"]
sources: [["Princeton: greedy algorithms, interval scheduling (Kleinberg and Tardos slides)", "https://www.cs.princeton.edu/~wayne/kleinberg-tardos/pdf/04GreedyAlgorithmsI.pdf"]]
---

You pay 67 cents and want to use few coins. You take the largest that fits: 50, 10, 5, 2. Four coins. You never thought about the whole problem, only about the next coin. This is a **greedy** algorithm.

Now the coins are 1, 3 and 4, and you pay 6. Largest first: 4, 1, 1, three coins. But 3, 3 needs only two. The same method, and it is **wrong**.

So greedy is not a technique that you try. It is a claim that you must defend.

## The exchange argument
This is the one proof you need. It has three sentences:

1. Take any best solution that does **not** begin with my choice.
2. Exchange its first step for mine.
3. Show that the solution is still allowed and **not worse**.

Then there is always a best solution that begins with my choice, and I may take it without regret. After that, the same argument works for the rest.

**Example.** One room, many meetings. Keep as many as possible. The claim: take the meeting that **ends first**.

- Let a best plan begin with meeting X, and let E be the one that ends first.
- Put E in the place of X. E ends no later than X, so it disturbs none of the following meetings.
- The number of meetings is the same. So a best plan with E exists.

**The same with other choices fails.** “The shortest meeting first”: [1, 5], [4, 7], [6, 10]. The shortest is [4, 7], and it blocks both others. You keep one, but two are possible. “The earliest start first” fails with one meeting that lasts all day.

## How to find out quickly
In the interview, spend one minute looking for a small counter-example, with two or three elements. If you find one, you have saved ten minutes. If you do not, try the exchange argument aloud.

| If greedy fails because… | …then use |
|---|---|
| today's choice changes what is possible later | dynamic programming |
| all possible results are wanted | backtracking |
| the best next element changes all the time | greedy with a heap |

## Four faces of greedy
- **Sort, then walk.** Meetings by end, cookies by size.
- **Keep the reach.** Jump Game: how far can I get from everything I have seen so far?
- **Take the best from a heap.** Which task is waiting most urgently?
- **Keep a range of possibilities.** Brackets with stars: between `low` and `high` open ones.

## Common mistakes
- “It works on both examples.” Examples are chosen to be easy.
- Sorting by the wrong key. Write down two candidates and compare them on three elements.
- Forgetting ties. What if two meetings end at the same time?

## The code to know by heart

[[solution non-overlapping-intervals]]

## Interview questions
**How do you know that greedy is right here?** Give the exchange argument: take a best solution, swap its first choice for mine, and show that it is still allowed and not worse. Two sentences are enough, but they must be about this problem.

**Why is greedy right for coins 1, 2, 5, 10 and wrong for 1, 3, 4?** In the first set, a larger coin can always replace several smaller ones without loss. With 1, 3, 4, taking the 4 for the amount 6 leaves a 2 that is expensive to pay. For an unknown set of coins, use dynamic programming.

**Greedy or dynamic programming?** Ask whether my choice now takes away options that could have been better. If I can prove that it does not, greedy. If I cannot prove it in two minutes, dynamic programming: it is slower, but it is right.

**Show me a problem where a small change breaks greedy.** Meetings with a value: keep the largest total value. Now a long valuable meeting can be better than two short ones, and “ends first” is wrong. Sort by end, and decide for each meeting with dynamic programming and binary search.
