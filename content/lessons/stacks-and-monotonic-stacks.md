---
sources: [["CP-Algorithms: stacks and queues with a minimum", "https://cp-algorithms.com/data_structures/stack_queue_modification.html"]]
---

A **stack** is a pile. You put things on the top, and you take them from the top. So the last thing that goes in is the first to come out. This order is called LIFO: last in, first out.

## Where a stack fits naturally
A stack fits wherever something that was opened **last** must be closed **first**:

- Brackets: in `( [ ] )`, the square bracket must be closed before the round one.
- The undo function: the last change is undone first.
- Function calls: the function that was called last returns first. The computer itself uses a stack for this.

## Example: are the brackets correct?
Go through the text. Put each opening bracket on the stack. For each closing bracket, take the top one. The two must belong together. At the end, the stack must be empty.

Take `([)]`: put `(`, put `[`. Then comes `)`, but on top is `[`. This does not fit, so the text is wrong.

## The monotonic stack
This is a stack that you keep **sorted**, so that its values only rise or only fall. It answers the question: "What is the **next larger** element for each element?"

Think of people who stand in a queue and are waiting to see somebody taller. Those who are waiting stand on the stack. When a taller person arrives, everybody smaller has their answer and may leave.

Take [2, 1, 3]:

- 2 waits. Stack: [2].
- 1 is smaller than 2, so it waits too. Stack: [2, 1].
- 3 arrives. It is larger than 1, so the answer for 1 is 3. It is also larger than 2, so the answer for 2 is 3. Stack: [3].

```
for each i:
    while the stack is not empty and value[top] < value[i]:
        answer[top] = i, remove top
    put i on the stack
```

Typical problems are "how many days until it is warmer" and "the largest rectangle in a histogram".

## Common mistakes
- Taking something from an empty stack.
- Storing the values, although you need the positions to calculate a distance. Store the indexes.
- Forgetting the elements that are left on the stack at the end. They have no answer.


## Rising or falling? Decide with one question
“When may a waiting element leave?”

| You look for | It leaves when | The stack, from bottom to top |
|---|---|---|
| next **larger** | something larger comes | falls |
| next **smaller** | something smaller comes | rises |
| previous larger | look at the top **after** removing smaller ones | falls |

## A failure, traced
Largest rectangle in [2, 1, 2]. At the end the stack still holds the bars 1 and 2. If the program stops there, the rectangle of height 1 over all three bars (area 3) is never measured, and the answer is 2. Put a bar of height 0 at the end. It throws everything out, and each bar gets its turn.

## Positions or values?
Store **positions**. From a position you get the value, the distance and the width. From a value you get nothing else. “How many days until it gets warmer?” cannot be answered with values.

**When not to use it:** for the k-th larger value, or the largest in a moving window. There, old elements must leave at the bottom as well, and you need a deque.

## The ladder
Solve these in this order. Each adds one new idea. Go on only when you can write the last one without looking.

1. [Valid Parentheses](/problems/valid-parentheses): close the most recent thing first.
2. [Next Greater Element I](/problems/next-greater-element-i): let values wait on a stack until someone larger comes.
3. [Daily Temperatures](/problems/daily-temperatures): keep a line of items still waiting for an answer.
4. [Evaluate Reverse Polish Notation](/problems/evaluate-reverse-polish-notation): an operator always works on the last two results.
5. [Largest Rectangle in Histogram](/problems/largest-rectangle-in-histogram): find the nearest smaller item on both sides.

## The code to know by heart

[[template monotonic-stack]]

## Interview questions
**Why is it O(n), although there is a loop inside a loop?** Each element goes onto the stack once and is removed at most once. So all rounds of the inner loop together are at most n.

**How do you know whether the stack has to rise or fall?** Ask what you are looking for. For the next **larger** one, small ones wait on the stack, so a larger one releases them: from bottom to top the values fall. For the next **smaller** one, the reverse. If you are unsure, play it through with three numbers.

**What do you do with equal values?** Decide it on purpose. For "strictly larger", equal ones stay and wait. When counting parts by their minimum, let one side use `<` and the other one `<=`, otherwise parts with two equal minimums are counted twice or not at all.
