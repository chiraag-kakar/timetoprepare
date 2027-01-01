## The problem

A processor has to carry out a list of `tasks`. Each task has a letter from A to Z, and tasks with the same letter are of the same kind. Each task takes exactly one unit of time.

You may choose the order. But after a task, the processor must wait **at least `n` units of time** before it can carry out another task of the **same** kind. During this time it may do other kinds of tasks, or do nothing (idle).

Return the smallest total time, including idle units, that is needed to finish all the tasks.

## Examples

### Example 1

[[example 1]]

One possible plan is A B idle A B idle A B. That is 8 units.

### Example 2

[[example 2]]

With n = 1, the plan A B A C D B needs no idle time: 6 tasks in 6 units.

## Limits

- 1 ≤ tasks.length ≤ 10,000
- 0 ≤ n ≤ 100

[[try-first]]

## Understand it first

The kind that appears most often is the difficult one, because its tasks must be far apart. All other kinds can be used to fill the gaps. So start with the most frequent kind, place it with the necessary distances, and look at how many places are left.

## The limit that decides

Only 26 kinds of tasks, so only the most frequent ones matter.

## Start simple: brute force

[[cost O(time·26) | O(1)]]

Simulate the time unit by unit. In each unit, choose the kind with the most remaining tasks that is not blocked. If all are blocked, idle. This gives the correct result, and it shows the plan, but it does more work than necessary.

```js
function leastInterval(tasks, n) {
  const left = {}, readyAt = {};
  for (const t of tasks) left[t] = (left[t] || 0) + 1;
  let time = 0;
  for (let done = 0; done < tasks.length; time++) {
    let pick = null;
    for (const t in left)
      if (left[t] > 0 && (readyAt[t] || 0) <= time && (!pick || left[t] > left[pick])) pick = t;
    if (pick) {
      left[pick]--;
      readyAt[pick] = time + n + 1;
      done++;
    }
  }
  return time;
}
```

## A better way

[[cost O(tasks log 26) | O(1)]]

Work in rounds of n + 1 units. In each round, take the n + 1 most frequent kinds from a max-heap, each once. Put them back with one task less. If the heap becomes empty in the last round, stop early. It is easy to believe and quick enough.

```js
function leastInterval(tasks, n) {
  const count = {};
  for (const t of tasks) count[t] = (count[t] || 0) + 1;
  const heap = new Heap((a, b) => b - a);
  for (const t in count) heap.push(count[t]);
  let time = 0;
  while (heap.size) {
    const again = [];
    let used = 0;
    for (let i = 0; i <= n && heap.size; i++) {
      const c = heap.pop() - 1;
      used++;
      if (c > 0) again.push(c);
    }
    again.forEach(c => heap.push(c));
    time += heap.size ? n + 1 : used;
  }
  return time;
}
```

## The best way: the key idea

[[cost O(tasks) | O(1)]]

**Count** instead of planning. Let `most` be the highest count. The tasks of this kind create most - 1 gaps, and each of these blocks is n + 1 units long: the task itself and n units behind it. After the last block, the task comes once more. If several kinds have this same highest count, each of them needs one more place at the end. That gives (most - 1) × (n + 1) + ties.

## The solution, step by step

1. Count how often each kind appears.
1. most = the highest count. ties = how many kinds have this count.
1. Calculate (most - 1) × (n + 1) + ties.
1. The answer is the larger of this number and the number of tasks.

## The full code

```js
function leastInterval(tasks, n) {
  const count = new Map();
  for (const t of tasks) count.set(t, (count.get(t) || 0) + 1);
  const most = Math.max(...count.values());
  const ties = [...count.values()].filter(c => c === most).length;
  return Math.max(tasks.length, (most - 1) * (n + 1) + ties);
}
```

```py
from collections import Counter

def leastInterval(tasks, n):
    count = Counter(tasks).values()
    most = max(count)
    ties = sum(1 for c in count if c == most)
    return max(len(tasks), (most - 1) * (n + 1) + ties)
```

```cpp
int leastInterval(vector<char>& tasks, int n) {
    vector<int> count(26, 0);
    for (char t : tasks) count[t - 'A']++;
    int most = *max_element(count.begin(), count.end());
    int ties = std::count(count.begin(), count.end(), most);
    return max((int)tasks.size(), (most - 1) * (n + 1) + ties);
}
```

## Walk through an example

Take A, A, A, B, B, B and n = 2.
1. most = 3, ties = 2 (A and B).
1. There are 2 blocks of length 3: "A B _" and "A B _". After them comes "A B".
1. (3 - 1) × 3 + 2 = 8. There are 6 tasks, so the larger number is 8.

## Why it works, and what it costs

Counting takes O(number of tasks) time, and there are at most 26 kinds: O(1) memory. Why the maximum with the number of tasks? If there are so many different kinds that all gaps are full, the blocks simply become longer, and no idle time is necessary. Then each task needs one unit, and the total is the number of tasks.

## What stays true at every step

The most frequent task needs max - 1 breaks of length n between its executions. All other tasks first fill these gaps. If they do not all fit, no gap is empty, and the plan is simply as long as the number of tasks.

## Common mistakes

- Forgetting the ties. With A and B both at the maximum, the last part has two tasks.
- Returning the formula alone. With many different kinds it gives a number that is too small.

## An input that breaks a tempting shortcut

`tasks = ["A","A","B","B","C","C"]`, `n = 1`. The formula alone gives (2 - 1) · 2 + 3 = 5, but there are 6 tasks. Without the maximum of both, you find too little as soon as there are **many different** tasks. The right answer is **6**.

## What the interviewer asks next

- **Return the order?** A heap by what is left, and a queue for those who must wait.
- **The order of the tasks is fixed?** Then remember for each kind when it may run again.

## Remember this

Let the most frequent item build the frame, and let the others fill it.

## Similar problems to practise

- [Reorganize String](/problems/reorganize-string) (medium). The gap is 1 and idling is not allowed.
- [Rearrange String k Distance Apart](https://leetcode.com/problems/rearrange-string-k-distance-apart/) (hard). Same, with gap k and the actual order returned.
- [Task Scheduler II](https://leetcode.com/problems/task-scheduler-ii/) (medium). Order is fixed, so track the next allowed day in a map.
- [Distant Barcodes](https://leetcode.com/problems/distant-barcodes/) (medium). Always solvable: fill even slots first.
