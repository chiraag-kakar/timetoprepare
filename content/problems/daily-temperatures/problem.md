## The problem

You are given an array `temperatures`, where `temperatures[i]` is the temperature on day `i`.

Return an array `answer` of the same length. `answer[i]` is the **number of days you have to wait** after day `i` until it gets warmer. Warmer means strictly higher. If it never gets warmer after day i, `answer[i]` is `0`.

## Examples

### Example 1

[[example 1]]

Day 0 has 73, and day 1 has 74, so you wait 1 day. Day 2 has 75, and the next warmer day is day 6 with 76, so you wait 4 days.

### Example 2

[[example 2]]

Each day is warmer than the one before. The last day has no later day, so it gets 0.

## Limits

- 1 ≤ temperatures.length ≤ 100,000
- 30 ≤ temperatures[i] ≤ 100

[[try-first]]

## Understand it first

Turn the question around. Instead of letting each day search for its warmer day, let each new day look back and say: "I am the answer for all of you who were waiting for something warmer." Many days can be waiting at the same moment. Their temperatures always fall from old to new, because any warmer day would have already answered the earlier ones.

## The limit that decides

Only temperatures from 30 to 100: this would also allow an array with 71 entries.

## Start simple: brute force

[[cost O(n²) | O(1)]]

For each day, look ahead day by day until you find a higher temperature. In a long period of falling temperatures, each day looks through all the rest: O(n²).

```js
function dailyTemperatures(temperatures) {
  return temperatures.map((t, i) => {
    for (let j = i + 1; j < temperatures.length; j++) if (temperatures[j] > t) return j - i;
    return 0;
  });
}
```

```py
def dailyTemperatures(temperatures):
    answer = [0] * len(temperatures)
    for i in range(len(temperatures)):
        for j in range(i + 1, len(temperatures)):
            if temperatures[j] > temperatures[i]:
                answer[i] = j - i
                break
    return answer
```

```cpp
vector<int> dailyTemperatures(vector<int>& temperatures) {
    int n = temperatures.size();
    vector<int> answer(n, 0);
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (temperatures[j] > temperatures[i]) {
                answer[i] = j - i;
                break;
            }
    return answer;
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Keep a stack with the days that still wait for an answer. When a new day arrives, compare it with the top. If it is warmer, the top day has found its answer: pop it and write down the difference of the two indices. Go on with the next one on the stack, until the top is not colder. Then push the new day, because now it waits too. A stack whose values only fall (or only rise) is called a **monotonic stack**.

## The solution, step by step

1. Create the answer array filled with 0, and an empty stack of day indices.
1. For each day i: while the stack is not empty and the temperature of the top day is lower than today's, pop that day and set its answer to i - day.
1. Push i.
1. Days that stay on the stack never get warmer. Their answer remains 0.

## The full code

```js
function dailyTemperatures(temperatures) {
  const wait = new Array(temperatures.length).fill(0);
  const waiting = []; // indices, temperatures fall from bottom to top
  for (let i = 0; i < temperatures.length; i++) {
    while (waiting.length && temperatures[waiting[waiting.length - 1]] < temperatures[i]) {
      const day = waiting.pop();
      wait[day] = i - day;
    }
    waiting.push(i);
  }
  return wait;
}
```

```py
def dailyTemperatures(temperatures):
    wait = [0] * len(temperatures)
    waiting = []  # indices, temperatures fall from bottom to top
    for i, t in enumerate(temperatures):
        while waiting and temperatures[waiting[-1]] < t:
            day = waiting.pop()
            wait[day] = i - day
        waiting.append(i)
    return wait
```

```cpp
vector<int> dailyTemperatures(vector<int>& temperatures) {
    vector<int> wait(temperatures.size(), 0), waiting; // indices, temperatures fall upward
    for (int i = 0; i < (int)temperatures.size(); i++) {
        while (!waiting.empty() && temperatures[waiting.back()] < temperatures[i]) {
            int day = waiting.back();
            waiting.pop_back();
            wait[day] = i - day;
        }
        waiting.push_back(i);
    }
    return wait;
}
```

## Walk through an example

Take `[73, 75, 71, 72, 76]`.
1. Day 0 (73): push. The stack has day 0.
1. Day 1 (75): warmer than day 0, so answer[0] = 1. Push day 1.
1. Day 2 (71): not warmer than 75. Push. Waiting: days 1 and 2.
1. Day 3 (72): warmer than day 2, so answer[2] = 1. Not warmer than day 1. Push.
1. Day 4 (76): warmer than day 3, so answer[3] = 1. Warmer than day 1, so answer[1] = 3. Push.
1. The answer is `[1, 3, 1, 1, 0]`.

## Why it works, and what it costs

Each day is pushed once and popped at most once. So all the inner loops together make at most n pops, and the time is O(n). The stack may hold all days when temperatures only fall: O(n) memory.

## What stays true at every step

The days on the stack are waiting, and their temperatures never rise from bottom to top. If today is not warmer than the top one, it is not warmer than any below it either. So you may stop there.

## Common mistakes

- Storing temperatures on the stack and not indices. You need the index to calculate the distance.
- Popping days with an equal temperature. Equal is not warmer.

## An input that breaks a tempting shortcut

`temperatures = [50,50,60]`. Equal is not **warmer**. If you compare with `>=`, the first day gets the answer 1. The right answer is **[2,1,0]**.

## What the interviewer asks next

- **The last warmer day before?** The same stack: what remains on top is the answer.
- **As a stream?** Yes. A day gets its answer as soon as a warmer one arrives.

## Remember this

For "next larger element", keep the waiting items on a stack and let each new item answer them.

## Similar problems to practise

- [Next Greater Element I](/problems/next-greater-element-i) (easy). Same scan, answers looked up through a map.
- [Next Greater Element II](https://leetcode.com/problems/next-greater-element-ii/) (medium). Circular: loop over the array twice.
- [Online Stock Span](https://leetcode.com/problems/online-stock-span/) (medium). Look back instead of ahead, as data arrives.
- [Next Greater Node In Linked List](https://leetcode.com/problems/next-greater-node-in-linked-list/) (medium). Copy to an array first.
- [Number of Visible People in a Queue](https://leetcode.com/problems/number-of-visible-people-in-a-queue/) (hard). Count pops, plus one for the blocker.
- [132 Pattern](https://leetcode.com/problems/132-pattern/) (medium). Scan from the right and remember the best popped value.
