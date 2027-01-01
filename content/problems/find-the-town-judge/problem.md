## The problem

In a town with people 1 to n, one may be the judge. The judge trusts nobody. Everybody else trusts the judge. `[a, b]` in the list means that a trusts b. Return the number of the judge, or -1 if there is none.

## Examples

### Example 1

[[example 1]]

1 trusts 2, and 2 trusts nobody.

### Example 2

[[example 2]]

3 trusts 1, so 3 is not the judge.

## Limits

- 1 ≤ n ≤ 1,000
- 0 ≤ trust.length ≤ 10,000, all different

[[try-first]]

## Understand it first

Draw an arrow from a to b for each pair. The judge has n - 1 arrows coming in and none going out. Nobody else can have this.

## The limit that decides

No pair appears twice. Otherwise you would have to remove repeats first.

## Start simple: brute force

[[cost O(n · t) | O(1)]]

For each person, search the whole list twice.

```py
def findJudge(n, trust):
    for p in range(1, n + 1):
        if all(a != p for a, _ in trust) and sum(b == p for _, b in trust) == n - 1:
            return p
    return -1
```

## The best way: the key idea

[[cost O(n + t) | O(n)]]

Keep one number per person: plus one for each arrow in, minus one for each arrow out. Only n - 1 in and 0 out gives n - 1.

## The solution, step by step

1. Go over the list: `score[a]--`, `score[b]++`.
1. Return the person with the score n - 1, otherwise -1.

## The full code

```js
function findJudge(n, trust) {
  const score = new Array(n + 1).fill(0);
  for (const [a, b] of trust) { score[a]--; score[b]++; }
  for (let p = 1; p <= n; p++) if (score[p] === n - 1) return p;
  return -1;
}
```

```py
def findJudge(n, trust):
    score = [0] * (n + 1)
    for a, b in trust:
        score[a] -= 1
        score[b] += 1
    return next((p for p in range(1, n + 1) if score[p] == n - 1), -1)
```

```cpp
int findJudge(int n, vector<vector<int>>& trust) {
    vector<int> score(n + 1, 0);
    for (auto& t : trust) { score[t[0]]--; score[t[1]]++; }
    for (int p = 1; p <= n; p++) if (score[p] == n - 1) return p;
    return -1;
}
```

## Walk through an example

n = 3, pairs 1-3, 2-3, 3-1. Scores: 1 has 0, 2 has -1, 3 has 1. Nobody has 2: -1.

## Why it works, and what it costs

One walk over the list and one over the people.

## What stays true at every step

After each pair, the score is arrows in minus arrows out so far.

## Common mistakes

- Forgetting a town with one person. He is the judge.
- Counting only the arrows that come in.

## An input that breaks a tempting shortcut

`n = 3`, `[[1,3],[2,3],[3,1]]`. If you count only the arrows in, 3 has two and you return 3. The right answer is **-1**.

## What the interviewer asks next

- **Each question “does a know b?” costs money?** Two people, one question: one of them is out. After n - 1 questions one is left. Check him.
- **Where else do you count arrows?** In topological sorting: whoever has none coming in may go first.

## Remember this

In-degree and out-degree tell you the role of a node.

## Similar problems to practise

- [Course Schedule](/problems/course-schedule) (medium). Count the arrows that come in, and take them away.
- [Find the Celebrity](https://leetcode.com/problems/find-the-celebrity/) (medium). Each question to a person costs: ask as few as possible.
