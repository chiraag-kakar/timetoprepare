## The problem

You have different points in a plane. Return the largest number of points that lie on the same straight line.

## Examples

### Example 1

[[example 1]]

All three are on one line.

### Example 2

[[example 2]]

(3, 2), (4, 1), (2, 3) and (1, 4) are on one line.

## Limits

- 1 ≤ points.length ≤ 300
- All points are different
- -10,000 ≤ x, y ≤ 10,000

[[try-first]]

## Understand it first

Stand on one point and look at all others. Two points that you see in the same direction, or exactly behind you, are on one line with you.

## The limit that decides

300 points: n² is 90,000. n³ would be 27 million, still possible. The fractions are the real test here.

## Start simple: brute force

[[cost O(n³) | O(1)]]

Two points fix a line. For each pair, count how many points are on it. With 300 points this is about 13 million checks.

```py
def maxPoints(points):
    best = 1
    for i, (a, b) in enumerate(points):
        for c, d in points[i + 1:]:
            best = max(best, sum((c - a) * (y - b) == (d - b) * (x - a) for x, y in points))
    return best
```

## The best way: the key idea

[[cost O(n²) | O(n)]]

From point i, calculate the direction to each later point: `dx` and `dy`. Shorten the fraction with the greatest common divisor, and make the sign unique. Equal directions get the same key in a map.

## The solution, step by step

1. For each point i make an empty map.
1. For each later point j: calculate dx and dy, divide both by their greatest common divisor, and turn the sign so that dx is not negative.
1. Count the key. The number of points is the count plus i itself.

## The full code

```js
function maxPoints(points) {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  let best = 1;
  for (let i = 0; i < points.length; i++) {
    const count = new Map();
    for (let j = i + 1; j < points.length; j++) {
      let dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1];
      const g = gcd(dx, dy), sign = dx < 0 || (dx === 0 && dy < 0) ? -1 : 1;
      const key = `${sign * dx / g}/${sign * dy / g}`;
      count.set(key, (count.get(key) || 1) + 1);
      best = Math.max(best, count.get(key));
    }
  }
  return best;
}
```

```py
def maxPoints(points):
    best = 1
    for i, (a, b) in enumerate(points):
        count = defaultdict(lambda: 1)
        for x, y in points[i + 1:]:
            dx, dy = x - a, y - b
            g = math.gcd(dx, dy) * (-1 if dx < 0 or (dx == 0 and dy < 0) else 1)
            count[dx // g, dy // g] += 1
        best = max(best, max(count.values(), default=1))
    return best
```

```cpp
int maxPoints(vector<vector<int>>& points) {
    int best = 1;
    for (size_t i = 0; i < points.size(); i++) {
        map<pair<int, int>, int> count;
        for (size_t j = i + 1; j < points.size(); j++) {
            int dx = points[j][0] - points[i][0], dy = points[j][1] - points[i][1], g = gcd(dx, dy);
            if (dx < 0 || (dx == 0 && dy < 0)) g = -g;
            best = max(best, ++count[{dx / g, dy / g}] + 1);
        }
    }
    return best;
}
```

## Walk through an example

Take (1, 1), (2, 2), (3, 3).
1. From (1, 1): (1, 1) and (2, 2). The second becomes (1, 1), too.
1. Count 2, plus the point itself: 3.

## Why it works, and what it costs

n²/2 pairs, and the divisor costs a few steps for each.

## What stays true at every step

After point i, the best line that begins with point i is known. Each line is found at its first point.

## Common mistakes

- Using dy / dx as a number with a point. Rounding can make different directions equal or equal ones different, and a vertical line divides by 0.
- Treating (1, -1) and (-1, 1) as different.

## An input that breaks a tempting shortcut

`[[0, 0], [0, 5], [0, -3]]`. With dy / dx you get Infinity and -Infinity: two different directions. The right answer is **3**.

## What the interviewer asks next

- **Why not compare with a small tolerance?** Then “equal” is no longer clear: a equals b, b equals c, but a does not equal c. Whole numbers are safe.
- **Millions of points?** Take random pairs and count (RANSAC). This is how cameras find lines.

## Remember this

Use a shortened fraction as the key.

## Similar problems to practise

- [Line Reflection](https://leetcode.com/problems/line-reflection/) (medium). Points and a set.
- [Valid Square](https://leetcode.com/problems/valid-square/) (medium). Compare distances, without fractions.
