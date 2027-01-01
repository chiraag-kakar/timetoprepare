## The problem

Write a leaderboard for a game. The class `Leaderboard()` has these functions:

- `add(player, points)` adds points to a player. A new player begins at 0. The points may be negative.
- `top(k)` returns the names of the k best players, with the highest score first. If there are fewer players, return all of them.
- `rank(player)` returns the place of the player, beginning at 1. For an unknown player, return 0.

If two players have the same score, the one whose name comes first in the alphabet is placed first.

## Examples

### Example 1

[[example 1]]

ben has 7 points, ann 5. So ann is in second place. zoe is unknown.

### Example 2

[[example 2]]

With equal scores, the name decides. After the additional point, c is at the top.

## Limits

- up to 10000 calls
- scores fit in a 32-bit integer

[[try-first]]

## Understand it first

Imagine a list on the wall, always sorted. When somebody gets points, you take their card out and put it back in at the right place. If the list is always sorted, "the best ten" is simply the beginning, and the place is the position of the card.

## The limit that decides

10,000 calls: a sorted list with binary search is enough.

## Start simple: brute force

[[cost O(n log n) per question | O(n)]]

Store only the scores in a map and sort all players for each question: O(n log n). If scores change often and are asked for often, this is wasteful.

## The best way: the key idea

[[cost O(log n) to find | O(n)]]

A **map** from the player to the score, plus a **sorted list** of [score, name]. Since the list is sorted, you can find each place with binary search. For `add`: find the old place, remove the entry, calculate the new score, find the new place, insert it. For `rank`: the number of entries before the player, plus 1.

## The solution, step by step

1. find(score, name): binary search for the number of entries that come before this one. An entry comes before if its score is higher, or if the score is equal and the name is smaller.
1. add: if the player exists, remove the old entry. Calculate the new score, store it, and insert the entry at its place.
1. top: return the names of the first k entries.
1. rank: 0 for an unknown player, otherwise find(...) + 1.

## The full code

```js
class Leaderboard {
  constructor() {
    this.score = new Map();
    this.order = []; // [score, name], best first
  }
  find(score, name) { // how many stand before (score, name)
    let lo = 0, hi = this.order.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1, [s, n] = this.order[mid];
      if (s > score || (s === score && n < name)) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }
  add(player, points) {
    const old = this.score.get(player);
    if (old !== undefined) this.order.splice(this.find(old, player), 1);
    const now = (old ?? 0) + points;
    this.score.set(player, now);
    this.order.splice(this.find(now, player), 0, [now, player]);
  }
  top(k) {
    return this.order.slice(0, k).map(x => x[1]);
  }
  rank(player) {
    return this.score.has(player) ? this.find(this.score.get(player), player) + 1 : 0;
  }
}
```

```py
from bisect import bisect_left, insort

class Leaderboard:
    def __init__(self):
        self.score = {}
        self.order = []                       # (-score, name), best first

    def add(self, player, points):
        old = self.score.get(player)
        if old is not None:
            del self.order[bisect_left(self.order, (-old, player))]
        now = (old or 0) + points
        self.score[player] = now
        insort(self.order, (-now, player))

    def top(self, k):
        return [name for _, name in self.order[:k]]

    def rank(self, player):
        if player not in self.score:
            return 0
        return bisect_left(self.order, (-self.score[player], player)) + 1
```

```cpp
class Leaderboard {
    unordered_map<string, int> score;
    vector<pair<int, string>> order;             // -score, name: best first

    vector<pair<int, string>>::iterator place(const string& name) {
        return lower_bound(order.begin(), order.end(), make_pair(-score[name], name));
    }

public:
    Leaderboard() {}

    void add(string player, int points) {
        if (score.count(player)) order.erase(place(player));
        score[player] += points;
        order.insert(place(player), {-score[player], player});
    }
    vector<string> top(int k) {
        vector<string> out;
        for (int i = 0; i < k && i < (int)order.size(); i++) out.push_back(order[i].second);
        return out;
    }
    int rank(string player) {
        return score.count(player) ? (int)(place(player) - order.begin()) + 1 : 0;
    }
};
```

## Walk through an example

Take c, a and b with 3 points each.
1. The order is a, b, c.
1. c gets 1 point: remove [3, c], and insert [4, c] at the place 0.
1. The order is c, a, b. The rank of b is 3.

## Why it works, and what it costs

Searching costs O(log n). Inserting into an array has to move entries, so O(n), but this is a very fast operation, and for tens of thousands of players it is no problem. Redis has a finished type for this, the sorted set. It uses a skip list, with O(log n) for all operations.

## What stays true at every step

The list is always sorted by score, and by name for equal scores. A player stands in it exactly once. For a new score, the old entry must first be found and removed, with the old score.

## Common mistakes

- Not deciding what happens with equal scores. Players would jump around when the page is loaded again.
- Changing the score in the map before you search for the old entry. You need the old score to find it.

## An input that breaks a tempting shortcut

`add("ann", 5)`, `add("ben", 7)`, `add("ann", 5)`, `rank("ann")`. If the old entry stays in the list, Ann appears twice, and all places behind her are wrong. The right answer is **1**: 10 points now.

## What the interviewer asks next

- **Ten million players?** A sorted set in Redis: O(log n) for everything.
- **Equal points?** Decide who stands first, for example who reached them earlier.

## Remember this

A map for the score, a sorted list for the place.
