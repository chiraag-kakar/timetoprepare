---
sources: [["USACO Guide: time complexity", "https://usaco.guide/bronze/time-comp"]]
---

Most people do not fail an interview because they do not know enough. They fail because they start to write code before they have understood the problem. This page gives you a fixed order of steps, so that you always know what to do next, even with a problem you have never seen.

## Step 1: Understand the question
Read the problem and repeat it in your own words. Then answer three questions:

- **What goes in?** An array, a text, a grid, a tree, or a list of connections?
- **What must come out?** One number, a yes or no, a position, or all possible results?
- **What are the special cases?** An empty input, one element, equal elements, negative numbers.

Write down one small example and calculate the answer by hand. Watch what your head does while you calculate. Very often this is already the solution.

## Step 2: Look at the size of the input
The limits tell you how fast your solution must be. A computer can do roughly 100 million simple steps in a second. So you can estimate what is possible:

- n up to 10: you may try every order, O(n!).
- n up to 20: you may try every selection, O(2ⁿ). Think of backtracking or a bitmask.
- n up to about 2,000: two nested loops, O(n²), are fine.
- n up to 100,000: you need O(n log n) or O(n). Think of sorting, a heap, binary search, a hash map or two pointers.
- n up to a billion: you cannot even look at everything. Think of O(log n) or a formula.

## Step 3: Say the simple solution first
Describe the most obvious solution and its cost, even if it is slow. It shows that you have understood the problem, and it gives you something to improve. You do not have to write it out.

## Step 4: Find the repeated work
Ask yourself: "What does the simple solution calculate more than once?" Then remove it with one of these tools:

- You search for the same thing again and again: remember it in a **hash map**.
- You compare everything with everything: **sort** first, then use two pointers or binary search.
- You add up the same ranges again: use **prefix sums** or a **sliding window**.
- You always need the smallest or largest: use a **heap**.
- You solve the same smaller problem again: store the answer. This is **dynamic programming**.
- You must try everything: **backtracking**, but stop as early as possible.

## Step 5: Write, then check
Say your plan in two sentences before you write. Then write the code. After that, go through it with your small example, line by line, and with the special cases from step 1. At the end, name the time and the memory.

## Example: how it sounds
Problem: find two numbers in an array whose sum is 9.

- "An array goes in, two positions come out. There is exactly one solution."
- "There can be 100,000 numbers, so two nested loops are too slow."
- "The simple way is to try each pair, O(n²). For each number, it searches for the partner again."
- "I can remember the numbers I have seen in a map. Then finding the partner takes one step. This makes O(n) time and O(n) memory."

## Interview questions
**What do you say in the first minute?** Repeat the problem in your own words, ask about sizes and special cases, and give one small example. This shows that you listen, and it gives you time to think.

**What do you do when you are stuck?** Say what you know so far, and solve a very small example by hand. Then ask which work you repeated. If this does not help, go through the list in step 4 aloud. Interviewers want to see how you think, and silence shows them nothing.

**In which order do you explain a finished solution?** The problem in one sentence, the simple solution and its cost, what it repeats, the better idea, the new cost, and the special cases.
