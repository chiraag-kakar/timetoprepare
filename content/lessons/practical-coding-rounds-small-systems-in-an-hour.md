---
tags: ["machine coding", "clean code", "tests", "extension"]
sources: [["Google: small functions and naming (Testing on the Toilet)", "https://testing.googleblog.com/"], ["Refactoring Guru: code smells", "https://refactoring.guru/refactoring/smells"]]
---

“Write a class that stores transactions. Now add a balance at a given time. Now cancel a transaction.” Nothing here is difficult. Yet many strong candidates fail, because the third step does not fit into what they built in the first.

Many companies use this kind of round for experienced engineers. It looks more like real work than a riddle does.

## What is being measured
1. **Do you ask?** Can amounts be negative? What happens with an unknown id? Are two calls at the same second possible?
2. **Does it run after each step?** A small working thing beats a large unfinished one.
3. **Can it grow?** The next step is already in the interviewer's hand.
4. **Do you test it yourself?** Before you say “finished”.

## The plan for 60 minutes

| Minute | Do this |
|---|---|
| 0 to 5 | Repeat the task, write down inputs, outputs and three special cases |
| 5 to 10 | Write the names of the methods and the data. Say which operations must be fast |
| 10 to 30 | Write the simplest version that works. Run it |
| 30 to 50 | The extensions, one after the other. Each time: run the old tests again |
| 50 to 60 | Clean names, one test for an error, say what you would do in production |

## Choose the data by the question
Write the operations down, and next to each what it needs:

- “By id”: a hash map.
- “In the order of time”: a list to which you only append. Then it is already sorted, and binary search works.
- “The best k”: a heap, or sort when asked.
- “By prefix”: a trie, or a sorted list.

**Example.** Balance of an account at time t. Keep for each account a list of `[time, balance after]`. An update appends. The question is a binary search for the last entry that is not later than t. With 1,000 entries this takes 10 looks.

**What goes wrong:** you store only the current balance. It works for step 1. In step 2 you have to begin again. So before you throw information away, ask yourself whether the next step might need it.

## Code that can grow
- One class for each responsibility. The class that stores does not print.
- Give in the clock: `constructor(now = Date.now)`. Then you can test “after 60 seconds” without waiting.
- No numbers without a name: `const WINDOW_MS = 60_000`.
- Decide how errors look, and do it the same way everywhere.
- No patterns in advance. A factory for one single class is a bad sign.

## Common mistakes
- Twenty minutes of silence. Say what you do while you do it.
- Building for a million users when nobody asked. Say it in one sentence and go on.
- Changing three things, then running. If it fails, you do not know why.
- Money as numbers with a decimal point. `0.1 + 0.2` is not `0.3`. Count in cents.

## Interview questions
**You have ten minutes left and the third extension is missing. What do you do?** Make sure that what exists runs. Then say in two sentences how the extension would look and which method would change. A clear plan counts more than half-written code.

**How do you test code that depends on time?** Give the clock in from outside. In the test, use a clock that you set yourself. Then you can check the moment before and the moment after the limit exactly.

**When do you use inheritance here?** Rarely. If there are really several kinds with the same interface, such as pricing rules, a list of small functions or objects is easier. Inheritance pays off when the parts share code and will not change often.

**What would change for production?** Name three things, briefly: storage that survives a restart, locks or transactions for calls at the same time, and metrics with limits. Then say which one you would do first, and why.
