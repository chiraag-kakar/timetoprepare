---
tags: ["evolutionary search", "evaluator", "verification"]
sources: [["AlphaEvolve", "https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/", "2025"]]
checked: "2026-12-31"
---

Can a language model discover something **new**, although it sometimes invents things? **AlphaEvolve** from Google DeepMind shows how: with a strict judge.

## The loop
1. Begin with a program that works.
2. A language model suggests changes.
3. An **evaluator** runs each version and gives it a number, for example how quick it is.
4. The best ones are kept and are the starting point for the next round.

This is like breeding plants: many variations, keep the best, repeat.

Here it does no harm if the model is wrong. A wrong idea gets a bad number and disappears. It may be wrong a thousand times, if it is right once.

## What came out of it
According to Google: a better distribution of tasks in its data centres, which recovers about **0.7%** of the computing capacity. A simpler circuit for calculations. And a method of multiplying 4 × 4 matrices with complex numbers with only **48** multiplications.

The limit: it works only for tasks where a machine can judge the solution.

## Why the judge is the actual work
By Google's account, a part of the calculation for training its own models became 23% faster, which shortened the entire training by about 1%. This sounds small, but with such costs it is a lot of money. And note what the two numbers say: the improved part was only a small share of the total.

The more interesting question: what if the judge can be deceived? "Make this function faster" with a test of 10 inputs. The search finds a version that has these 10 answers stored. The mark is perfect, the program is worthless.

So a good judge has: inputs that the search does not see, a check for **correctness** before speed, and a limit for length.

Independent experts have pointed out that the details published do not permit a full check of some results. Keep this in mind for every announcement by a company about itself.

**What you can copy**: many cheap attempts plus a strict automatic check. This also works on a small scale, for example for a slow SQL query: 50 variants, same result, measure the time.

**What not**: tasks without a clear number. "A better design" has no judge that you could run a thousand times.

## Interview questions
**Where would a loop of generate and test help in your own work?** Wherever checking is easy but finding is difficult. *Slow SQL query*: the model suggests variants, the evaluator checks that the result is the same and measures the time. *Test data* that brings a program to a crash. *Settings* for compression or a cache, measured on recorded traffic. *Text of instructions* for a bot, judged by an eval set.

**What makes a good evaluator?** It is **right**: first it checks correctness, only then speed. It is **quick**, because it runs thousands of times. It is **fine-grained**: a number such as 73.2 shows progress, "failed" does not. And it cannot be **tricked**.

**How can the search cheat?** It finds gaps in your judge. An example: it should be fast, and it returns an empty result. Or it learns the test data by heart. Protection: hidden test cases that the search never sees, hard conditions, and people who read the winner.

**Why does this not work for "write a good novel"?** Because nobody can calculate a reliable number for "good". A second model as a judge is possible, but the search then finds what the judge likes and not what is good.
