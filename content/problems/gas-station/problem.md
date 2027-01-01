## The problem

There are `n` petrol stations along a circular road. You are given two arrays:

- `gas[i]` is the amount of petrol you get at station i.
- `cost[i]` is the amount you need to drive from station i to the next one. After the last station comes station 0 again.

Your tank is empty at the beginning, and it can hold any amount. Return the index of the station from which you can drive **once around the circle** in the given direction. If this is not possible from any station, return `-1`. If there is an answer, there is only one.

## Examples

### Example 1

[[example 1]]

Start at station 3 with 4 units. You need 1 to get to station 4. The tank then has 3 + 5 = 8, then 7, 6, 5 on the following stations, and it is just enough.

### Example 2

[[example 2]]

In total there are 9 units of petrol, but the circle needs 10. No start can work.

## Limits

- 1 ≤ n ≤ 100,000
- 0 ≤ gas[i], cost[i] ≤ 10,000

[[try-first]]

## Understand it first

For each station, only the difference counts: gain = gas - cost. A positive gain fills the tank, a negative one empties it. You look for a starting point from which the running sum never falls below 0. Two observations make it easy, and they are explained below.

## The limit that decides

There is at most one answer, and 100,000 stations rule out trying each start.

## Start simple: brute force

[[cost O(n²) | O(1)]]

Try each station as the start and simulate the whole circle: O(n²). With 100,000 stations this is too slow.

```js
function canCompleteCircuit(gas, cost) {
  const n = gas.length;
  for (let start = 0; start < n; start++) {
    let tank = 0, i = 0;
    while (i < n && tank >= 0) {
      const at = (start + i++) % n;
      tank += gas[at] - cost[at];
    }
    if (tank >= 0) return start;
  }
  return -1;
}
```

## The best way: the key idea

[[cost O(n) | O(1)]]

Observation 1: if the sum of all gains is negative, there is not enough petrol for anybody, so the answer is -1. If it is 0 or more, there is a solution. Observation 2: if you start at s and the tank first falls below 0 on the way after station i, then **no station between s and i can be the start either**. From s, you arrived at each of these stations with 0 or more in the tank. Starting there with an empty tank would only be worse. So you can jump directly to i + 1 as the next candidate.

## The solution, step by step

1. Set total = 0, tank = 0 and start = 0.
1. For each station: add its gain to total and to tank.
1. If tank < 0, set start = i + 1 and tank = 0.
1. At the end, return start if total >= 0, otherwise -1.

## The full code

```js
function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0;
  for (let i = 0; i < gas.length; i++) {
    const gain = gas[i] - cost[i];
    total += gain;
    tank += gain;
    if (tank < 0) { // no start up to i can work
      start = i + 1;
      tank = 0;
    }
  }
  return total >= 0 ? start : -1;
}
```

```py
def canCompleteCircuit(gas, cost):
    total = tank = start = 0
    for i in range(len(gas)):
        gain = gas[i] - cost[i]
        total += gain
        tank += gain
        if tank < 0:  # no start up to i can work
            start = i + 1
            tank = 0
    return start if total >= 0 else -1
```

```cpp
int canCompleteCircuit(vector<int>& gas, vector<int>& cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < (int)gas.size(); i++) {
        int gain = gas[i] - cost[i];
        total += gain;
        tank += gain;
        if (tank < 0) { // no start up to i can work
            start = i + 1;
            tank = 0;
        }
    }
    return total >= 0 ? start : -1;
}
```

## Walk through an example

Take gas [1, 2, 3, 4, 5] and cost [3, 4, 5, 1, 2]. The gains are -2, -2, -2, 3, 3.
1. Station 0: tank -2, so start = 1. Station 1: again -2, start = 2. Station 2: start = 3.
1. Station 3: tank 3. Station 4: tank 6.
1. The total is -6 + 6 = 0, so a round trip is possible. Return 3.

## Why it works, and what it costs

One pass: O(n) time and O(1) memory. Why does the last candidate also manage the part of the circle at the beginning? All earlier parts end with a negative sum. If the total is still not negative, the last part has collected at least as much as these parts lose.

## What stays true at every step

If the tank runs empty between a and b, no station between them is a good start either: starting at a, you arrived there with 0 or more in the tank, and it still was not enough. So you may jump directly behind b.

## Common mistakes

- Leaving out the check of the total. Then you return a wrong station when there is no solution.
- Setting start = i in place of i + 1.

## An input that breaks a tempting shortcut

`gas = [2,3,4]`, `cost = [3,4,3]`. Nowhere is there enough. The loop still ends with some start. So the total must be checked separately. The right answer is **-1**.

## What the interviewer asks next

- **Why may you skip all stations up to the failure?** Each of them was reached with at least 0 in the tank, and even that was not enough.
- **Driving in both directions?** Run it a second time on the reversed lists.

## Remember this

If you fail at i, everything up to i has failed. Start again after it.

## Similar problems to practise

- [Maximum Subarray](/problems/maximum-subarray) (medium). The same "drop a losing beginning" idea.
- [Minimum Number of Refueling Stops](https://leetcode.com/problems/minimum-number-of-refueling-stops/) (hard). Pass stations, and take the largest one later with a heap.
- [Candy](/problems/candy) (hard). Another greedy that needs a careful proof.
- [Maximum Sum Circular Subarray](https://leetcode.com/problems/maximum-sum-circular-subarray/) (medium). Going round the circle, with sums.
