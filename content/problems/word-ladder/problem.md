## The problem

You are given two different words of the same length, `beginWord` and `endWord`, and a list `wordList`. You want to change beginWord step by step into endWord. In each step you may change **exactly one letter**, and each new word must be in the list. beginWord itself does not have to be in the list.

Return the number of **words** in the shortest such chain, including the first and the last word. If there is no chain, return `0`.

## Examples

### Example 1

[[example 1]]

One shortest chain is "hit" → "hot" → "dot" → "dog" → "cog". It has five words.

### Example 2

[[example 2]]

"cog" is not in the list, so it can never be reached.

## Limits

- 1 ≤ beginWord.length ≤ 10
- 1 ≤ wordList.length ≤ 5000
- all words have the same length

[[try-first]]

## Understand it first

Imagine that each word is a point, and two words are connected if they differ in exactly one letter. Now the question is the shortest way between two points, and each step costs the same. This is what BFS does. The graph is not given, you create the neighbours yourself when you need them.

## The limit that decides

Words have at most 10 letters, but there are 5,000. So change letters in place of comparing words.

## Start simple: brute force

[[cost O(n!) | O(n)]]

Try all possible chains with DFS. DFS finds some chain, but not the shortest, so you would have to compare all of them: exponential time.

```js
function ladderLength(beginWord, endWord, wordList) {
  const near = (a, b) => [...a].filter((ch, i) => ch !== b[i]).length === 1;
  const go = (word, used) => {
    if (word === endWord) return 1;
    let best = Infinity;
    for (const w of wordList)
      if (!used.has(w) && near(word, w)) best = Math.min(best, 1 + go(w, new Set([...used, w])));
    return best;
  };
  const steps = go(beginWord, new Set([beginWord]));
  return steps === Infinity ? 0 : steps;
}
```

```py
def ladderLength(beginWord, endWord, wordList):
    best = float("inf")

    def go(word, used, length):
        nonlocal best
        if word == endWord:
            best = min(best, length)
            return
        for other in wordList:
            if other not in used and sum(a != b for a, b in zip(word, other)) == 1:
                go(other, used | {other}, length + 1)

    go(beginWord, {beginWord}, 1)
    return 0 if best == float("inf") else best
```

```cpp
int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
    int best = INT_MAX;
    set<string> used = {beginWord};
    auto close = [](const string& a, const string& b) {
        int different = 0;
        for (int i = 0; i < a.size(); i++) different += a[i] != b[i];
        return different == 1;
    };
    function<void(string, int)> go = [&](string word, int length) {
        if (word == endWord) {
            best = min(best, length);
            return;
        }
        for (string& other : wordList)
            if (!used.count(other) && close(word, other)) {
                used.insert(other);
                go(other, length + 1);
                used.erase(other);
            }
    };
    go(beginWord, 1);
    return best == INT_MAX ? 0 : best;
}
```

## A better way

[[cost O(n·L²·26) | O(n·L)]]

BFS from beginWord. To find the neighbours of a word, replace each of its letters with each of the 26 letters, and check whether the new word is in the list. For a word of length L these are 26 · L attempts, which is much better than comparing with all 5,000 words. Delete each word from the list as soon as you have reached it.

```js
function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  let level = [beginWord];
  for (let length = 1; level.length; length++) {
    const next = [];
    for (const word of level) {
      if (word === endWord) return length;
      for (let i = 0; i < word.length; i++)
        for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
          const w = word.slice(0, i) + ch + word.slice(i + 1);
          if (words.delete(w)) next.push(w);
        }
    }
    level = next;
  }
  return 0;
}
```

```py
from collections import deque

def ladderLength(beginWord, endWord, wordList):
    left = set(wordList)
    queue = deque([(beginWord, 1)])
    while queue:
        word, length = queue.popleft()
        if word == endWord:
            return length
        for i in range(len(word)):
            for ch in "abcdefghijklmnopqrstuvwxyz":
                other = word[:i] + ch + word[i + 1:]
                if other in left:
                    left.remove(other)
                    queue.append((other, length + 1))
    return 0
```

```cpp
int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
    unordered_set<string> left(wordList.begin(), wordList.end());
    queue<pair<string, int>> q;
    q.push({beginWord, 1});
    while (!q.empty()) {
        auto [word, length] = q.front();
        q.pop();
        if (word == endWord) return length;
        for (char& ch : word) {
            char keep = ch;
            for (ch = 'a'; ch <= 'z'; ch++)
                if (left.erase(word)) q.push({word, length + 1});
            ch = keep;
        }
    }
    return 0;
}
```

## The best way: the key idea

[[cost O(n·L²·26) | O(n·L)]]

**Search from both ends at the same time.** One search from the start grows quickly: with each step the number of words is multiplied. Two small searches that meet in the middle visit far fewer words than one large search. Always extend the **smaller** side. When a new word is contained in the other side, the two halves are connected.

## The solution, step by step

1. Put the list into a set. If endWord is not in it, return 0.
1. Set near = {beginWord}, far = {endWord} and length = 2. Remove both words from the set.
1. If near is larger than far, exchange them.
1. For each word in near, create all words with one changed letter.
1. If such a word is in far, return length.
1. If it is in the set, delete it there and add it to the next level.
1. Continue with the next level as near, and raise length. If near is empty, return 0.

## The full code

```js
function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList);
  if (!words.has(endWord)) return 0;
  let near = new Set([beginWord]), far = new Set([endWord]);
  words.delete(beginWord);
  words.delete(endWord);
  for (let length = 2; near.size; length++) {
    if (near.size > far.size) [near, far] = [far, near];
    const next = new Set();
    for (const word of near)
      for (let i = 0; i < word.length; i++)
        for (const ch of 'abcdefghijklmnopqrstuvwxyz') {
          const w = word.slice(0, i) + ch + word.slice(i + 1);
          if (far.has(w)) return length;
          if (words.delete(w)) next.add(w);
        }
    near = next;
  }
  return 0;
}
```

```py
from string import ascii_lowercase

def ladderLength(beginWord, endWord, wordList):
    words = set(wordList)
    if endWord not in words:
        return 0
    near, far = {beginWord}, {endWord}
    words -= near | far
    length = 2
    while near:
        if len(near) > len(far):
            near, far = far, near
        following = set()
        for word in near:
            for i in range(len(word)):
                for ch in ascii_lowercase:
                    w = word[:i] + ch + word[i + 1:]
                    if w in far:
                        return length
                    if w in words:
                        words.remove(w)
                        following.add(w)
        near = following
        length += 1
    return 0
```

```cpp
int ladderLength(string beginWord, string endWord, vector<string>& wordList) {
    unordered_set<string> words(wordList.begin(), wordList.end());
    if (!words.count(endWord)) return 0;
    unordered_set<string> near{beginWord}, far{endWord};
    words.erase(beginWord);
    words.erase(endWord);
    for (int length = 2; !near.empty(); length++) {
        if (near.size() > far.size()) swap(near, far);
        unordered_set<string> next;
        for (string word : near)
            for (char& ch : word) {
                char original = ch;
                for (ch = 'a'; ch <= 'z'; ch++) {
                    if (far.count(word)) return length;
                    if (words.erase(word)) next.insert(word);
                }
                ch = original;
            }
        near = next;
    }
    return 0;
}
```

## Walk through an example

Take "hit" → "cog" with the list hot, dot, dog, cog.
1. near = {hit}, far = {cog}. New words from hit: hot. length becomes 3.
1. near = {hot}: dot. (lot is not in this list.) length becomes 4.
1. near = {dot}: dog. length becomes 5.
1. near = {dog}: the changed word cog is in far. Return 5.

## Why it works, and what it costs

Each word is processed at most once, with 26 · L attempts, and creating each new word costs another L steps. Together that is O(n · L² · 26). Many people count the new word as one step and say O(n · L · 26). Say which of the two you mean. The search from both ends has the same upper bound, but in practice it is much faster.

## What stays true at every step

Each level holds all words with the same distance from its end. When a word of one side is found in the other one, the sum of both distances is the shortest way: if there were a shorter one, the sides would have met earlier.

## Common mistakes

- Returning the number of steps and not the number of words. It is one larger.
- Not deleting reached words. You would walk in circles.
- Forgetting to check whether endWord is in the list.

## An input that breaks a tempting shortcut

`begin = "hit"`, `end = "cog"`, but the list does **not** contain "cog". The right answer is **0**, although the end could be reached by changing one letter of "dog". Check this first. And count **words**, not steps: the way hot → dot has length 2.

## What the interviewer asks next

- **All shortest ways?** Store every predecessor of the level before, then walk back.
- **Faster?** Search from both ends and always extend the smaller side.

## Remember this

Smallest number of steps with equal costs means BFS. If both ends are known, search from both.

## Similar problems to practise

- [Word Ladder II](https://leetcode.com/problems/word-ladder-ii/) (hard). Return all shortest chains: BFS for levels, then DFS back.
- [Open the Lock](https://leetcode.com/problems/open-the-lock/) (medium). States are 4-digit codes.
- [Minimum Genetic Mutation](https://leetcode.com/problems/minimum-genetic-mutation/) (medium). The same question with 4 letters.
- [Bus Routes](https://leetcode.com/problems/bus-routes/) (hard). BFS over routes instead of stops.
- [Sliding Puzzle](https://leetcode.com/problems/sliding-puzzle/) (hard). The state is the whole board as text.
- [Shortest Path in Binary Matrix](/problems/shortest-path-in-binary-matrix) (medium). BFS on a grid with 8 directions.
