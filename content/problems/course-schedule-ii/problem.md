## The problem

You have `numCourses` courses, numbered from 0 to numCourses - 1. An entry `[a, b]` in the array `prerequisites` means that you have to finish course b before you can take course a.

Return **an order** in which you can take all the courses. If there are several correct orders, you may return any of them. If it is impossible to finish all courses, return an empty array.

## Examples

### Example 1

[[example 1]]

Course 1 needs course 0, so 0 comes first.

### Example 2

[[example 2]]

The courses form a chain, so there is only one order.

## Limits

- 1 ≤ numCourses ≤ 2000

[[try-first]]

## Understand it first

This is the same problem as "Course Schedule", but this time you have to give the plan itself. This happens often in real life: in which order must packages be installed, or tasks in a build be started? With the counting method, you get the plan for free: it is the order in which you take the courses.

## The limit that decides

Any valid order counts.

## Start simple: brute force

[[cost O(V·(V + E)) | O(V)]]

Go through the list of all courses again and again, and take each one whose requirements are finished. Up to n rounds with a look at all pairs: O(V · (V + E)).

```js
function findOrder(numCourses, prerequisites) {
  const order = [], done = new Set();
  for (let changed = true; changed; ) {
    changed = false;
    for (let c = 0; c < numCourses; c++) {
      if (done.has(c)) continue;
      if (prerequisites.every(([a, b]) => a !== c || done.has(b))) {
        order.push(c);
        done.add(c);
        changed = true;
      }
    }
  }
  return order.length === numCourses ? order : [];
}
```

## A better way

[[cost O(V + E) | O(V + E)]]

DFS with three colours. Write down a course when **everything that depends on it** has been written. Then the list is exactly the wrong way round, so reverse it at the end. If you meet a course that is still in progress, there is a circle: return an empty list.

```js
function findOrder(numCourses, prerequisites) {
  const next = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) next[b].push(a);
  const color = new Array(numCourses).fill(0); // 0 new, 1 in progress, 2 done
  const order = [];
  const visit = c => {
    if (color[c]) return color[c] === 2; // meeting an "in progress" node is a cycle
    color[c] = 1;
    for (const x of next[c]) if (!visit(x)) return false;
    color[c] = 2;
    order.push(c);
    return true;
  };
  for (let c = 0; c < numCourses; c++) if (!visit(c)) return [];
  return order.reverse();
}
```

## The best way: the key idea

[[cost O(V + E) | O(V + E)]]

Kahn's method: count the open requirements of each course, begin with the courses that have none, and lower the counts of the courses that follow. Append each free course to `order`. If the order is shorter than the number of courses at the end, some courses wait for each other in a circle.

## The solution, step by step

1. For each pair [a, b]: add a to next[b], and raise waitingFor[a].
1. Put all courses with waitingFor = 0 into order.
1. Go through order. For each following course, lower its number. If it reaches 0, append it to order.
1. If order contains all courses, return it. Otherwise return [].

## The full code

```js
function findOrder(numCourses, prerequisites) {
  const next = Array.from({ length: numCourses }, () => []);
  const waitingFor = new Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) {
    next[b].push(a);
    waitingFor[a]++;
  }
  const order = [];
  for (let c = 0; c < numCourses; c++) if (waitingFor[c] === 0) order.push(c);
  for (const c of order) // the loop also visits items added on the way
    for (const x of next[c]) if (--waitingFor[x] === 0) order.push(x);
  return order.length === numCourses ? order : []; // short means a cycle
}
```

```py
from collections import deque

def findOrder(numCourses, prerequisites):
    following = [[] for _ in range(numCourses)]
    waiting_for = [0] * numCourses
    for a, b in prerequisites:
        following[b].append(a)
        waiting_for[a] += 1
    q = deque(c for c in range(numCourses) if waiting_for[c] == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for x in following[c]:
            waiting_for[x] -= 1
            if waiting_for[x] == 0:
                q.append(x)
    return order if len(order) == numCourses else []  # short means a cycle
```

```cpp
vector<int> findOrder(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> next(numCourses);
    vector<int> waitingFor(numCourses, 0), order;
    for (auto& p : prerequisites) {
        next[p[1]].push_back(p[0]);
        waitingFor[p[0]]++;
    }
    queue<int> q;
    for (int c = 0; c < numCourses; c++) if (waitingFor[c] == 0) q.push(c);
    while (!q.empty()) {
        int c = q.front();
        q.pop();
        order.push_back(c);
        for (int x : next[c]) if (--waitingFor[x] == 0) q.push(x);
    }
    if ((int)order.size() != numCourses) return {}; // a cycle
    return order;
}
```

## Walk through an example

Take 4 courses with [1, 0], [2, 0], [3, 1], [3, 2].
1. waitingFor = [0, 1, 1, 2]. order = [0].
1. Take 0: 1 and 2 become free. order = [0, 1, 2].
1. Take 1: 3 falls to 1. Take 2: 3 falls to 0. order = [0, 1, 2, 3].

## Why it works, and what it costs

Each course and each pair is handled once: O(V + E) time and memory.

## What stays true at every step

A course is added only when all its conditions are already in the list. So every beginning of the list is valid. If the list is shorter than the number of courses at the end, there is a circle.

## Common mistakes

- Returning an incomplete order when there is a circle. Always compare the length.
- Adding the arrows in the wrong direction, which gives the reversed order.

## An input that breaks a tempting shortcut

`numCourses = 2`, `prerequisites = [[1,0]]`. The pair [1,0] means: first 0, then 1. Whoever reads the direction the other way round returns [1,0]. The right answer is **[0,1]**. For a circle, return an empty list and not the beginning.

## What the interviewer asks next

- **The smallest order in the alphabet?** A heap in place of the queue.
- **How many terms at least?** Count the rounds: everything that is free goes into one term.

## Remember this

The order in which courses become free is already a valid plan.

## Similar problems to practise

- [Course Schedule](/problems/course-schedule) (medium). Only yes or no.
- [Alien Dictionary](/problems/alien-dictionary) (hard). You must work out the edges first.
- [Minimum Height Trees](https://leetcode.com/problems/minimum-height-trees/) (medium). Peel off leaves in rounds, on an undirected tree.
- [Parallel Courses](https://leetcode.com/problems/parallel-courses/) (medium). The number of rounds is the answer.
- [Find All Possible Recipes from Given Supplies](https://leetcode.com/problems/find-all-possible-recipes-from-given-supplies/) (medium). Items instead of course numbers.
- [Sequence Reconstruction](https://leetcode.com/problems/sequence-reconstruction/) (medium). The order is unique if the queue never holds two.
