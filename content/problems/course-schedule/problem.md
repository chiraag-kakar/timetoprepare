## The problem

You have to take `numCourses` courses. They are numbered from 0 to numCourses - 1. Some of them have requirements. You are given an array `prerequisites`, in which each entry `[a, b]` means: before you can take course a, you must finish course b.

Return `true` if it is possible to finish **all** courses, otherwise `false`.

## Examples

### Example 1

[[example 1]]

Take course 0 first and then course 1.

### Example 2

[[example 2]]

Course 1 needs course 0, and course 0 needs course 1. You can start with neither of them.

## Limits

- 1 ≤ numCourses ≤ 2000
- 0 ≤ prerequisites.length ≤ 5000
- all pairs are different

[[try-first]]

## Understand it first

When is it impossible? Exactly when some courses wait for each other in a **circle**: a waits for b, b waits for c, and c waits for a. Without a circle, there is always at least one course that waits for nothing. Take it. After that, other courses may become free. Go on like this. If at some point no course is free, although some are left, there is a circle.

## The limit that decides

Only yes or no: is there a circle?

## Start simple: brute force

[[cost O(V·(V + E)) | O(V)]]

Start at each course and follow the requirements to see whether you come back to the same course. This is a complete search for each course: O(V · (V + E)).

```js
function canFinish(numCourses, prerequisites) {
  const reaches = (from, goal, seen) => prerequisites.some(([a, b]) => {
    if (b !== from) return false;
    if (a === goal) return true;
    if (seen.has(a)) return false;
    seen.add(a);
    return reaches(a, goal, seen);
  });
  for (let c = 0; c < numCourses; c++) if (reaches(c, c, new Set())) return false;
  return true;
}
```

```py
def canFinish(numCourses, prerequisites):
    after = [[] for _ in range(numCourses)]
    for course, first in prerequisites:
        after[first].append(course)

    for start in range(numCourses):
        seen, stack = set(), after[start][:]
        while stack:
            course = stack.pop()
            if course == start:
                return False
            if course not in seen:
                seen.add(course)
                stack += after[course]
    return True
```

```cpp
bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> after(numCourses);
    for (auto& rule : prerequisites) after[rule[1]].push_back(rule[0]);
    for (int start = 0; start < numCourses; start++) {
        vector<bool> seen(numCourses, false);
        vector<int> stack = after[start];
        while (!stack.empty()) {
            int course = stack.back();
            stack.pop_back();
            if (course == start) return false;
            if (seen[course]) continue;
            seen[course] = true;
            for (int next : after[course]) stack.push_back(next);
        }
    }
    return true;
}
```

## A better way

[[cost O(V + E) | O(V + E)]]

A single DFS with three colours. White means not visited, grey means "I am still on the way below this course", black means finished. If you meet a **grey** course, you have come back to your own way: this is a circle. A simple "visited" mark is not enough, because meeting a finished course is harmless.

```js
function canFinish(numCourses, prerequisites) {
  const next = Array.from({ length: numCourses }, () => []);
  for (const [a, b] of prerequisites) next[b].push(a);
  const color = new Array(numCourses).fill(0); // 0 new, 1 in progress, 2 done
  const ok = c => {
    if (color[c]) return color[c] === 2;
    color[c] = 1;
    if (!next[c].every(ok)) return false;
    color[c] = 2;
    return true;
  };
  return next.every((_, c) => ok(c));
}
```

```py
def canFinish(numCourses, prerequisites):
    after = [[] for _ in range(numCourses)]
    for course, first in prerequisites:
        after[first].append(course)
    state = [0] * numCourses  # 0 new, 1 in progress, 2 done

    def ok(course):
        if state[course]:
            return state[course] == 2
        state[course] = 1
        if not all(ok(other) for other in after[course]):
            return False
        state[course] = 2
        return True

    return all(ok(course) for course in range(numCourses))
```

```cpp
bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> after(numCourses);
    for (auto& rule : prerequisites) after[rule[1]].push_back(rule[0]);
    vector<int> state(numCourses, 0); // 0 new, 1 in progress, 2 done
    function<bool(int)> ok = [&](int course) {
        if (state[course]) return state[course] == 2;
        state[course] = 1;
        for (int next : after[course]) if (!ok(next)) return false;
        state[course] = 2;
        return true;
    };
    for (int course = 0; course < numCourses; course++) if (!ok(course)) return false;
    return true;
}
```

## The best way: the key idea

[[cost O(V + E) | O(V + E)]]

**Kahn's method** does exactly what a student would do. Count for each course how many requirements are still open. Put all courses with 0 into a list. Take one after the other, and lower the number for each course that was waiting for it. When a number becomes 0, this course goes into the list. If all courses are in the list at the end, everything is possible.

## The solution, step by step

1. For each pair [a, b], add a to the list next[b], and raise waitingFor[a].
1. Put each course with waitingFor = 0 into the list `ready`.
1. Go through `ready`. For each course in next of the current one, lower waitingFor. If it is 0 now, append the course to `ready`.
1. Return whether `ready` contains all the courses.

## The full code

```js
function canFinish(numCourses, prerequisites) {
  const next = Array.from({ length: numCourses }, () => []);
  const waitingFor = new Array(numCourses).fill(0);
  for (const [a, b] of prerequisites) {
    next[b].push(a);
    waitingFor[a]++;
  }
  const ready = [];
  for (let c = 0; c < numCourses; c++) if (waitingFor[c] === 0) ready.push(c);
  for (const c of ready) // the loop also visits items added on the way
    for (const x of next[c]) if (--waitingFor[x] === 0) ready.push(x);
  return ready.length === numCourses;
}
```

```py
def canFinish(numCourses, prerequisites):
    following = [[] for _ in range(numCourses)]
    waiting_for = [0] * numCourses
    for a, b in prerequisites:
        following[b].append(a)
        waiting_for[a] += 1
    ready = [c for c in range(numCourses) if waiting_for[c] == 0]
    for c in ready:  # the loop also visits items added on the way
        for x in following[c]:
            waiting_for[x] -= 1
            if waiting_for[x] == 0:
                ready.append(x)
    return len(ready) == numCourses
```

```cpp
bool canFinish(int numCourses, vector<vector<int>>& prerequisites) {
    vector<vector<int>> next(numCourses);
    vector<int> waitingFor(numCourses, 0);
    for (auto& p : prerequisites) {
        next[p[1]].push_back(p[0]);
        waitingFor[p[0]]++;
    }
    queue<int> ready;
    int taken = 0;
    for (int c = 0; c < numCourses; c++) if (waitingFor[c] == 0) ready.push(c);
    while (!ready.empty()) {
        int c = ready.front();
        ready.pop();
        taken++;
        for (int x : next[c]) if (--waitingFor[x] == 0) ready.push(x);
    }
    return taken == numCourses;
}
```

## Walk through an example

Take 3 courses with [1, 0] and [2, 1].
1. waitingFor = [0, 1, 1]. Ready = [0].
1. Take 0: course 1 falls to 0 and becomes ready.
1. Take 1: course 2 falls to 0 and becomes ready.
1. Take 2. Three courses are finished: true.
1. With the additional pair [0, 2], every course would wait for something. Ready would be empty: false.

## Why it works, and what it costs

Each course is processed once, and each pair once: O(V + E) time and memory. This is called **topological sorting**.

## What stays true at every step

The courses taken are always in a valid order. If nobody without open conditions is left, but courses remain, each of them waits for another remaining one. If you follow this, you must come back at some point: a circle.

## Common mistakes

- Turning the arrow around. [a, b] means b first, so the arrow goes from b to a.
- Using a single visited mark in the DFS.

## An input that breaks a tempting shortcut

`numCourses = 3`, `prerequisites = [[1,0],[2,0],[2,1]]`. Two ways lead to course 0, but there is no circle. If the search only remembers "seen" and not "on the current way", it reports one here. The right answer is **true**.

## What the interviewer asks next

- **Show the circle?** Depth-first search with three colours. Follow the way back from a grey node.
- **New rules arrive one by one?** Check whether the new edge leads back to its start.

## Remember this

"Must come before" means a topological sort: always take what waits for nothing.

## Similar problems to practise

- [Course Schedule II](/problems/course-schedule-ii) (medium). Return the order as well.
- [Find Eventual Safe States](https://leetcode.com/problems/find-eventual-safe-states/) (medium). Which nodes never reach a cycle?
- [Parallel Courses](https://leetcode.com/problems/parallel-courses/) (medium). How many rounds are needed?
- [Detect Cycles in 2D Grid](https://leetcode.com/problems/detect-cycles-in-2d-grid/) (medium). Cycles in an undirected grid.
