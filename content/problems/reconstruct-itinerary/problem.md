## The problem

You are given a list of flight tickets. `tickets[i] = [from, to]` contains the airport codes of departure and arrival. All tickets belong to one person, and their journey began in `"JFK"`.

Put the tickets into the right order and return the list of the airports visited. **Each ticket must be used exactly once.** If there are several possible journeys, return the one that comes first in alphabetical order when you compare the lists airport by airport. There is always at least one valid journey.

## Examples

### Example 1

[[example 1]]

The tickets form a single chain that starts in JFK.

### Example 2

[[example 2]]

From JFK you can fly to ATL or SFO. ATL comes first in the alphabet, and all tickets can still be used.

## Limits

- 1 ≤ tickets.length ≤ 300
- from ≠ to

[[try-first]]

## Understand it first

The obvious plan is: always fly to the alphabetically smallest destination. But this can lead into a **dead end**. Suppose you have JFK → KUL, JFK → NRT and NRT → JFK. KUL is smaller, but there is no ticket out of it, and the other two tickets would remain. So a dead end must be the **last** station. This is the idea that solves the problem.

## The limit that decides

Every ticket must be used exactly once: edges and not places.

## Start simple: brute force

[[cost O(E!) | O(E)]]

Always try the smallest unused ticket first. If you get stuck before all tickets are used, go back and try another one. This is correct, but in bad cases the time is exponential.

```js
function findItinerary(tickets) {
  const sorted = [...tickets].sort((a, b) => (a[1] < b[1] ? -1 : 1));
  const used = sorted.map(() => false), trip = ['JFK'];
  const go = () => {
    if (trip.length === tickets.length + 1) return true;
    for (let i = 0; i < sorted.length; i++) {
      if (used[i] || sorted[i][0] !== trip[trip.length - 1]) continue;
      used[i] = true;
      trip.push(sorted[i][1]);
      if (go()) return true;
      trip.pop();
      used[i] = false;
    }
    return false;
  };
  go();
  return trip;
}
```

## The best way: the key idea

[[cost O(E log E) | O(E)]]

**Hierholzer's algorithm**: fly as long as you can, always with the smallest ticket. When you are stuck, you know that this airport is the end of the journey, so write it down. Go back one airport. If it still has tickets, fly on from there, otherwise write it down too. In this way you write the journey **from the end to the beginning**. Reverse it at the end.

## The solution, step by step

1. For each airport, create a list of its destinations, sorted so that the smallest one is at the end. Then it can be taken away quickly.
1. Put "JFK" on a stack.
1. While the stack is not empty: look at the airport on top.
1. If it has a ticket left, take the smallest one and put the destination on the stack.
1. Otherwise take the airport from the stack and append it to the journey.
1. Return the reversed journey.

## The full code

```js
function findItinerary(tickets) {
  const next = new Map();
  for (const [from, to] of tickets) {
    if (!next.has(from)) next.set(from, []);
    next.get(from).push(to);
  }
  for (const list of next.values()) list.sort().reverse(); // smallest is last, so pop() is cheap
  const stack = ['JFK'], trip = [];
  while (stack.length) {
    const list = next.get(stack[stack.length - 1]);
    if (list && list.length) stack.push(list.pop());
    else trip.push(stack.pop()); // stuck here: this airport is final
  }
  return trip.reverse();
}
```

```py
from collections import defaultdict

def findItinerary(tickets):
    following = defaultdict(list)
    for start, end in sorted(tickets, reverse=True):
        following[start].append(end)  # smallest is last, so pop() is cheap
    stack, trip = ['JFK'], []
    while stack:
        if following[stack[-1]]:
            stack.append(following[stack[-1]].pop())
        else:
            trip.append(stack.pop())  # stuck here: this airport is final
    return trip[::-1]
```

```cpp
vector<string> findItinerary(vector<vector<string>>& tickets) {
    unordered_map<string, priority_queue<string, vector<string>, greater<string>>> next;
    for (auto& t : tickets) next[t[0]].push(t[1]);
    vector<string> stack{"JFK"}, trip;
    while (!stack.empty()) {
        auto& list = next[stack.back()];
        if (list.empty()) { // stuck here: this airport is final
            trip.push_back(stack.back());
            stack.pop_back();
        } else {
            string to = list.top();
            list.pop();
            stack.push_back(to);
        }
    }
    reverse(trip.begin(), trip.end());
    return trip;
}
```

## Walk through an example

Take JFK→KUL, JFK→NRT, NRT→JFK.
1. Stack: JFK, KUL. KUL has no tickets: write down KUL.
1. JFK still has NRT. Stack: JFK, NRT, JFK. No tickets are left.
1. Write down JFK, NRT, JFK. The list is KUL, JFK, NRT, JFK.
1. Reversed: JFK, NRT, JFK, KUL. All three tickets are used.

## Why it works, and what it costs

Each ticket is used once. The sorting is the most expensive part: O(E log E) time. The lists and the stack need O(E) memory. This is a so-called **Eulerian path**: a way that uses every connection exactly once.

## What stays true at every step

An airport is written down only when it has **no** ticket left. A dead end can only be the end of the trip, so it is written first. Everything written later belongs before it. Reversing gives the right order.

## Common mistakes

- Writing down the airports when you arrive. This fails with a dead end.
- Forgetting to reverse the list.
- Using a set for the destinations. The same ticket can exist twice.

## An input that breaks a tempting shortcut

`tickets = [["JFK","KUL"],["JFK","NRT"],["NRT","JFK"]]`. Always taking the smallest name and writing it down immediately leads to JFK, KUL, and there you are stuck with two tickets left. The right answer is **["JFK","NRT","JFK","KUL"]**.

## What the interviewer asks next

- **Is there always a way?** Here yes. In general, all places but two need as many flights in as out.
- **Why write the places backwards?** A dead end is found first, but belongs at the end.

## Remember this

Use every connection once: write down a point only when you are stuck there, and reverse the result.

## Similar problems to practise

- [Valid Arrangement of Pairs](https://leetcode.com/problems/valid-arrangement-of-pairs/) (hard). The same, but you must find the start.
- [Cracking the Safe](https://leetcode.com/problems/cracking-the-safe/) (hard). An Euler circuit over digit strings.
- [Course Schedule II](/problems/course-schedule-ii) (medium). Every node once, following the rules.
- [Evaluate Division](/problems/evaluate-division) (medium). Paths between nodes, multiplying on the way.
