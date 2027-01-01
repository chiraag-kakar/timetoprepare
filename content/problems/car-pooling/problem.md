## The problem

A car has `capacity` free seats for passengers. It drives only in one direction and never turns around.

You are given a list `trips`. Each trip is `[passengers, from, to]`: that many people get in at kilometre `from` and get out at kilometre `to`.

Return `true` if the car can carry out all trips without ever having more passengers than seats. Otherwise return `false`. People who get out at a place leave their seats before new people get in at the same place.

## Examples

### Example 1

[[example 1]]

Between kilometre 3 and 5, both groups are in the car: 2 + 3 = 5 people, but there are only 4 seats.

### Example 2

[[example 2]]

The same trips with 5 seats. The car is full between kilometre 3 and 5, but not too full.

## Limits

- 1 ≤ trips.length ≤ 1000
- 1 ≤ passengers ≤ 100
- 0 ≤ from < to ≤ 1000
- 1 ≤ capacity ≤ 100,000

[[try-first]]

## Understand it first

You do not need to know who is in the car, only how many. And this number changes only at two moments of a trip: it goes up where people get in, and it goes down where they get out. In between, nothing happens. So write down only the changes.

## The limit that decides

The road is at most 1,000 km long, so an array over the places is possible.

## Start simple: brute force

[[cost O(n·L) | O(L)]]

For each kilometre of the road keep a counter. For each trip, walk over all its kilometres and add its passengers. Then check whether any counter is above the capacity. With 1,000 trips of up to 1,000 kilometres each, this is a million steps. It works here, but it grows badly.

```js
function carPooling(trips, capacity) {
  const load = new Array(1001).fill(0);
  for (const [people, from, to] of trips)
    for (let km = from; km < to; km++) load[km] += people;
  return load.every(x => x <= capacity);
}
```

## A better way

[[cost O(n log n) | O(n)]]

Make two events for every trip: "+passengers at from" and "-passengers at to". Sort the events by place, with leaving before entering at the same place. Then go through them and keep a running number of people. The sorting costs O(n log n). This is the best choice when the road is extremely long.

```js
function carPooling(trips, capacity) {
  const events = [];
  for (const [people, from, to] of trips) events.push([from, people], [to, -people]);
  events.sort((a, b) => a[0] - b[0] || a[1] - b[1]); // drop-offs first on ties
  let load = 0;
  for (const [, change] of events) {
    load += change;
    if (load > capacity) return false;
  }
  return true;
}
```

## The best way: the key idea

[[cost O(n + L) | O(L)]]

The places are only numbers from 0 to 1,000, so no sorting is needed. Make an array with one entry per kilometre that stores the **change** at this place. Add the passengers at `from` and subtract them at `to`. Then walk over the array once and add up the changes. The running sum is the number of people in the car at each place. This is called a difference array.

## The solution, step by step

1. Create an array `change` with 1,001 zeros.
1. For each trip, add its passengers to `change[from]` and subtract them from `change[to]`.
1. Walk from kilometre 0 to 1,000, adding `change` to `load`.
1. If load is ever above capacity, return false. If you reach the end, return true.

## The full code

```js
function carPooling(trips, capacity) {
  const change = new Array(1001).fill(0);
  for (const [people, from, to] of trips) {
    change[from] += people;
    change[to] -= people;
  }
  let load = 0;
  for (const c of change) {
    load += c;
    if (load > capacity) return false;
  }
  return true;
}
```

```py
def carPooling(trips, capacity):
    change = [0] * 1001
    for people, start, end in trips:
        change[start] += people
        change[end] -= people
    load = 0
    for c in change:
        load += c
        if load > capacity:
            return False
    return True
```

```cpp
bool carPooling(vector<vector<int>>& trips, int capacity) {
    vector<int> change(1001, 0);
    for (auto& t : trips) {
        change[t[1]] += t[0];
        change[t[2]] -= t[0];
    }
    int load = 0;
    for (int c : change) {
        load += c;
        if (load > capacity) return false;
    }
    return true;
}
```

## Walk through an example

Take `[[2, 1, 5], [3, 3, 7]]` with capacity 4.
1. The changes are: +2 at 1, -2 at 5, +3 at 3, -3 at 7.
1. Kilometre 1: load 2.
1. Kilometre 3: load 5. This is more than 4, so return false.
1. With capacity 5 you would go on: kilometre 5 gives load 3, kilometre 7 gives load 0, and the answer is true.

## Why it works, and what it costs

Each trip costs two updates, and the walk covers L = 1,001 places. The time is O(n + L) and the memory is O(L). Passengers leaving and entering at the same place are added into the same entry, so leaving first is handled automatically.

## What stays true at every step

After adding up to place x, the running sum is the number of passengers directly **after** x. The number changes only where somebody gets in or out, so nothing in between has to be checked.

## Common mistakes

- Subtracting at `to + 1`. People leave at `to`, so their seats are free there.
- Using this method when places can be a billion. The array would be far too large. Then sort the events.

## An input that breaks a tempting shortcut

`trips = [[3,1,5],[4,5,8]]`, `capacity = 4`. At 5, three get out and four get in. If you first add the new ones and check at once, you count 7. The right answer is **true**, because people get out first.

## What the interviewer asks next

- **Places up to a billion?** Sort the changes, or keep them in an ordered map.
- **Where is the car fullest?** Remember the place at which the running sum is largest.

## Remember this

Do not colour the entire range. Mark +x where it begins and -x where it ends, then add up.

## Similar problems to practise

- [Corporate Flight Bookings](https://leetcode.com/problems/corporate-flight-bookings/) (medium). The end is included, so subtract at end + 1.
- [Meeting Rooms II](/problems/meeting-rooms-ii) (medium). Same sweep: the most rooms in use at once.
- [My Calendar III](/problems/my-calendar-iii) (hard). Updates and reads mix, so keep the differences in an ordered map.
- [Range Addition](https://leetcode.com/problems/range-addition/) (medium). The pure difference array exercise.
- [Describe the Painting](https://leetcode.com/problems/describe-the-painting/) (medium). Sweep, but output each constant segment.
