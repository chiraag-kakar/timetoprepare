## The problem

A program consists of packages. Many packages need other packages, which must be built **first**.

You are given a list `needs`. In each row, the first entry is the name of a package, and all others are the packages it needs. Return **all** packages in an order in which each package comes after everything it needs. This also includes packages that appear only as a need of others.

If several packages could be next, take the one that comes first in the alphabet. If packages need each other in a circle, there is no order. Then return an empty list.

## Examples

### Example 1

[[example 1]]

log needs nothing. lib needs log. app needs both.

### Example 2

[[example 2]]

a needs b, b needs c, and c needs a. Nobody can begin.

## Limits

- up to 1000 rows
- each package has at most one row
- no need is listed twice in a row

[[try-first]]

## Understand it first

This is "Course Schedule II" as it appears at work: tools such as npm, Maven or Make solve exactly this problem. Take a package that is waiting for nothing. After that, some others may be free. The new rule is that the smallest name must always come first. So among all free packages, you always need the smallest.

## The limit that decides

A list of needs for each package, and no doubles in it.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Go through all packages again and again, and look for the smallest one whose needs have all been built: O(n²).

## The best way: the key idea

[[cost O((n + m) log n) | O(n + m)]]

Kahn's method with a **min heap** in place of a normal queue. Count for each package how many needs are still open. The heap contains all packages with 0. Take the smallest, append it to the result, and lower the number for all packages that were waiting for it.

## The solution, step by step

1. know(p): enter a package with 0 open needs if it is still unknown.
1. For each row: enter the package and all its needs. For each need, raise the number of the package, and note that it is waiting for the need.
1. Put all packages with 0 into the heap.
1. Take the smallest one, append it, and lower the numbers of those waiting. Whoever reaches 0 goes into the heap.
1. If all packages are in the result, return it. Otherwise return an empty list.

## The full code

```js
function buildOrder(needs) {
  const left = new Map(), waits = new Map();
  const know = p => { if (!left.has(p)) { left.set(p, 0); waits.set(p, []); } };
  for (const [name, ...deps] of needs) {
    know(name);
    for (const d of deps) {
      know(d);
      left.set(name, left.get(name) + 1);
      waits.get(d).push(name);
    }
  }
  const ready = new Heap((a, b) => (a < b ? -1 : a > b ? 1 : 0)), out = [];
  for (const [p, n] of left) if (n === 0) ready.push(p);
  while (ready.size) {
    const p = ready.pop();
    out.push(p);
    for (const w of waits.get(p)) {
      left.set(w, left.get(w) - 1);
      if (left.get(w) === 0) ready.push(w);
    }
  }
  return out.length === left.size ? out : []; // fewer means a cycle
}
```

```py
import heapq

def buildOrder(needs):
    left, waits = {}, {}
    for name, *deps in needs:
        for p in [name, *deps]:
            left.setdefault(p, 0)
            waits.setdefault(p, [])
        for d in deps:
            left[name] += 1
            waits[d].append(name)
    ready = [p for p, n in left.items() if n == 0]
    heapq.heapify(ready)
    out = []
    while ready:
        p = heapq.heappop(ready)
        out.append(p)
        for w in waits[p]:
            left[w] -= 1
            if left[w] == 0:
                heapq.heappush(ready, w)
    return out if len(out) == len(left) else []      # fewer means a cycle
```

```cpp
vector<string> buildOrder(vector<vector<string>>& needs) {
    map<string, int> left;
    map<string, vector<string>> waits;
    for (auto& row : needs) {
        left[row[0]];
        for (size_t i = 1; i < row.size(); i++) {
            left[row[i]];
            left[row[0]]++;
            waits[row[i]].push_back(row[0]);
        }
    }
    priority_queue<string, vector<string>, greater<>> ready;
    for (auto& [p, n] : left) if (n == 0) ready.push(p);
    vector<string> out;
    while (!ready.empty()) {
        string p = ready.top();
        ready.pop();
        out.push_back(p);
        for (auto& w : waits[p]) if (--left[w] == 0) ready.push(w);
    }
    return out.size() == left.size() ? out : vector<string>{};   // fewer means a cycle
}
```

## Walk through an example

Take app: lib, log and lib: log.
1. Open needs: app 2, lib 1, log 0. The heap contains log.
1. Take log: app has 1, lib has 0. lib goes into the heap.
1. Take lib: app has 0. Take app. The order is log, lib, app.

## Why it works, and what it costs

With n packages and m needs: each package goes through the heap once, and each need is handled once: O((n + m) log n) time and O(n + m) memory.

## What stays true at every step

In the heap are exactly the packages whose needs are all finished. The smallest name of these is taken. So the result is the first valid order in the alphabet, and every run gives the same one.

## Common mistakes

- Forgetting packages without a row of their own, such as log.
- Returning a part of the order when there is a circle.
- Using a normal queue. The order would be valid, but not the smallest one.

## An input that breaks a tempting shortcut

`needs = [["app","log"]]`. "log" never appears at the front of a line, but only as a need. If you only create the packages from the first column, it is missing, and app waits for ever. The right answer is **["log","app"]**.

## What the interviewer asks next

- **Build at the same time?** Everything that is free forms one round.
- **Only build what changed?** Walk from the changed packages to all that need them.

## Remember this

A topological sort with a wish about the order: use a heap in place of the queue.
