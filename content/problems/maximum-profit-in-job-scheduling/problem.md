## The problem

There are `n` jobs. Job i begins at the time `startTime[i]`, ends at `endTime[i]`, and brings the profit `profit[i]`.

Choose jobs so that **no two of them overlap in time**, and the total profit is as large as possible. If a job ends at the time X, you may begin another job exactly at the time X. Return the largest total profit.

## Examples

### Example 1

[[example 1]]

Take the job from 1 to 3 (50) and the one from 3 to 6 (70): 120.

### Example 2

[[example 2]]

Take 1 to 3 (20), 4 to 6 (70) and 6 to 9 (60): 150.

## Limits

- 1 ≤ n ≤ 50,000
- 1 ≤ startTime[i] < endTime[i] ≤ 10^9
- 1 ≤ profit[i] ≤ 10,000

[[try-first]]

## Understand it first

For each job there is again the question "take it or skip it?", as with the house robber. The difference: if you take a job, it is not only the direct neighbour that is forbidden, but every job that overlaps with it. So you need to find out quickly **which earlier jobs were finished** when this one begins.

## The limit that decides

Times up to a billion, so sort by time and do not use it as an index.

## Start simple: brute force

[[cost O(2ⁿ) | O(n)]]

Take or skip each job and check for overlaps: O(2ⁿ).

```js
function jobScheduling(startTime, endTime, profit) {
  const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]).sort((a, b) => a[0] - b[0]);
  const go = (i, free) => {
    if (i === jobs.length) return 0;
    const skip = go(i + 1, free);
    const [start, end, gain] = jobs[i];
    return start < free ? skip : Math.max(skip, gain + go(i + 1, end));
  };
  return go(0, 0);
}
```

## A better way

[[cost O(n²) | O(n)]]

Sort the jobs by their end. For each job, go back step by step until you find the last job that ends in time. O(n²) in the worst case.

```js
function jobScheduling(startTime, endTime, profit) {
  const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]).sort((a, b) => a[1] - b[1]);
  const best = [0];
  jobs.forEach(([start, , gain], i) => {
    let j = i;
    while (j > 0 && jobs[j - 1][1] > start) j--;
    best[i + 1] = Math.max(best[i], best[j] + gain);
  });
  return best[jobs.length];
}
```

## The best way: the key idea

[[cost O(n log n) | O(n)]]

Since the jobs are sorted by their end, you can find this job with **binary search**. `best[i]` is the largest profit from the first i jobs. For the next job: skip it (best[i]), or take it (its profit + the best result from all jobs that end by its start).

## The solution, step by step

1. Sort the jobs by their end. Set best = [0].
1. For each job i with start and gain: use binary search to find lo, the number of earlier jobs with an end <= start.
1. Append the larger of best[i] and best[lo] + gain.
1. Return the last value.

## The full code

```js
function jobScheduling(startTime, endTime, profit) {
  const jobs = startTime.map((s, i) => [s, endTime[i], profit[i]]).sort((a, b) => a[1] - b[1]);
  const best = [0]; // best[i]: most profit from the first i jobs
  for (let i = 0; i < jobs.length; i++) {
    const [start, , gain] = jobs[i];
    let lo = 0, hi = i; // how many earlier jobs end by `start`
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (jobs[mid][1] <= start) lo = mid + 1;
      else hi = mid;
    }
    best.push(Math.max(best[i], best[lo] + gain));
  }
  return best[jobs.length];
}
```

```py
from bisect import bisect_right

def jobScheduling(startTime, endTime, profit):
    jobs = sorted(zip(endTime, startTime, profit))
    ends = [job[0] for job in jobs]
    best = [0]  # best[i]: most profit from the first i jobs
    for i, (_, start, gain) in enumerate(jobs):
        j = bisect_right(ends, start, 0, i)  # how many earlier jobs end by start
        best.append(max(best[i], best[j] + gain))
    return best[-1]
```

```cpp
int jobScheduling(vector<int>& startTime, vector<int>& endTime, vector<int>& profit) {
    int n = profit.size();
    vector<array<int, 3>> jobs(n); // end, start, profit
    for (int i = 0; i < n; i++) jobs[i] = {endTime[i], startTime[i], profit[i]};
    sort(jobs.begin(), jobs.end());
    vector<int> ends, best(n + 1, 0); // best[i]: most profit from the first i jobs
    for (auto& job : jobs) ends.push_back(job[0]);
    for (int i = 0; i < n; i++) {
        // how many earlier jobs end by this start
        int j = upper_bound(ends.begin(), ends.begin() + i, jobs[i][1]) - ends.begin();
        best[i + 1] = max(best[i], best[j] + jobs[i][2]);
    }
    return best[n];
}
```

## Walk through an example

Take the jobs (1–3, 50), (2–4, 10), (3–5, 40), (3–6, 70).
1. Job 1: no job before it. best = [0, 50].
1. Job 2 begins at 2: nothing is finished. 0 + 10 < 50. best = [0, 50, 50].
1. Job 3 begins at 3: job 1 is finished. 50 + 40 = 90.
1. Job 4 begins at 3: 50 + 70 = 120. The answer is 120.

## Why it works, and what it costs

Sorting and n binary searches: O(n log n) time. best needs O(n) memory.

## What stays true at every step

Sorted by end, `best[i]` is the largest profit with the first i jobs. For the job i there are only two cases: without it (`best[i-1]`), or with it, plus everything that has ended by its start. Because of the order, these are always the first j jobs, so one number is enough.

## Common mistakes

- Sorting by the start and then searching among the ends. The binary search needs sorted ends.
- Using < in place of <=. A job may begin exactly when another one ends.
- Always taking the job with the highest profit first. It could block several good ones.

## An input that breaks a tempting shortcut

Start `[1,3]`, end `[3,5]`, profit `[50,60]`. A job may begin exactly when another one ends. If you search for `end < start` and not for `end <= start`, the two jobs count as overlapping, and you get 60. The right answer is **110**.

## What the interviewer asks next

- **Two people can work?** That is a flow problem. Sorting alone is not enough.
- **Which jobs?** Store each decision and walk back.

## Remember this

Take or skip, and find the last job that fits with binary search.

## Similar problems to practise

- [Non-overlapping Intervals](/problems/non-overlapping-intervals) (medium). All profits equal, so greedy works.
- [Maximum Number of Events That Can Be Attended II](https://leetcode.com/problems/maximum-number-of-events-that-can-be-attended-ii/) (hard). At most k jobs: add k to the state.
- [Maximum Earnings From Taxi](https://leetcode.com/problems/maximum-earnings-from-taxi/) (medium). The same with rides on a road.
- [Two Best Non-Overlapping Events](https://leetcode.com/problems/two-best-non-overlapping-events/) (medium). k = 2.
- [Solving Questions With Brainpower](https://leetcode.com/problems/solving-questions-with-brainpower/) (medium). The jump distance is given, so no search.
