## The problem

When somebody types into a search field, it suggests the most popular searches. Write the class `Autocomplete()`:

- `add(phrase, times)` records that this text was searched `times` more times.
- `suggest(prefix)` returns up to **three** texts that begin with prefix. The text that was searched most often comes first. If the numbers are equal, the text that comes first in the alphabet comes first.

## Examples

### Example 1

[[example 1]]

"cat" was searched 5 times, "car" 3 times. Nothing begins with "x".

### Example 2

[[example 2]]

With equal numbers, the alphabet decides. After one more search, "ad" is at the top.

## Limits

- phrases have 1 to 50 small letters or spaces
- the prefix has at least one character
- times ≥ 1
- up to 10000 calls

[[try-first]]

## Understand it first

Suggestions are requested with **every letter** somebody types, but the numbers change much less often. So it is worth doing more work when adding, to make each question very cheap. The best thing would be if the answer for each beginning were already waiting.

## The limit that decides

Only three results, so each node can store its best three.

## Start simple: brute force

[[cost O(all phrases) per letter | O(all phrases)]]

For each question, go through all texts, keep those with the right beginning, and sort them. With millions of texts, this is far too slow for each letter.

## A better way

[[cost O(phrases below) | O(letters)]]

A **trie**: a tree in which each step is one letter. You find the place for "ca" in two steps. But then you still have to collect all texts below it. For a short beginning such as "c", this can be a huge part of the tree.

## The best way: the key idea

[[cost O(length) per question | O(letters)]]

Store the finished answer in **each node of the trie**: its best three texts. A question is then only a walk down to the right node. When the number of a text grows, only the nodes on its own path can change. In each of them, add the text if necessary, sort the at most four entries, and throw away the fourth.

## The solution, step by step

1. Each node has its children and a list `best`.
1. add: raise the number of the text. Go down letter by letter, and create missing nodes.
1. In each node: add the text if it is not in the list, sort by number and then by alphabet, and if there are four, remove the last.
1. suggest: go down along the prefix. If a letter is missing, return an empty list. Otherwise return a copy of best.

## The full code

```js
class Autocomplete {
  constructor() {
    this.count = new Map();
    this.root = { next: new Map(), best: [] };
  }
  add(phrase, times) {
    this.count.set(phrase, (this.count.get(phrase) ?? 0) + times);
    const better = (a, b) => this.count.get(b) - this.count.get(a) || (a < b ? -1 : 1);
    let node = this.root;
    for (const c of phrase) {
      if (!node.next.has(c)) node.next.set(c, { next: new Map(), best: [] });
      node = node.next.get(c);
      if (!node.best.includes(phrase)) node.best.push(phrase);
      node.best.sort(better);
      if (node.best.length > 3) node.best.pop();
    }
  }
  suggest(prefix) {
    let node = this.root;
    for (const c of prefix) {
      node = node.next.get(c);
      if (!node) return [];
    }
    return [...node.best];
  }
}
```

```py
class Autocomplete:
    def __init__(self):
        self.count = {}
        self.root = [{}, []]                  # children, best three

    def add(self, phrase, times):
        self.count[phrase] = self.count.get(phrase, 0) + times
        node = self.root
        for c in phrase:
            node = node[0].setdefault(c, [{}, []])
            best = node[1]
            if phrase not in best:
                best.append(phrase)
            best.sort(key=lambda p: (-self.count[p], p))
            del best[3:]

    def suggest(self, prefix):
        node = self.root
        for c in prefix:
            if c not in node[0]:
                return []
            node = node[0][c]
        return list(node[1])
```

```cpp
class Autocomplete {
    struct Node {
        map<char, unique_ptr<Node>> next;
        vector<string> best;
    };
    unordered_map<string, int> count;
    Node root;

public:
    Autocomplete() {}

    void add(string phrase, int times) {
        count[phrase] += times;
        Node* node = &root;
        for (char c : phrase) {
            auto& child = node->next[c];
            if (!child) child = make_unique<Node>();
            node = child.get();
            auto& best = node->best;
            if (find(best.begin(), best.end(), phrase) == best.end()) best.push_back(phrase);
            sort(best.begin(), best.end(), [&](const string& a, const string& b) {
                return count[a] != count[b] ? count[a] > count[b] : a < b;
            });
            if (best.size() > 3) best.pop_back();
        }
    }
    vector<string> suggest(string prefix) {
        Node* node = &root;
        for (char c : prefix) {
            auto it = node->next.find(c);
            if (it == node->next.end()) return {};
            node = it->second.get();
        }
        return node->best;
    }
};
```

## Walk through an example

Take car (3) and cat (5).
1. After car: the nodes c, ca and car have [car].
1. After cat: c and ca have [cat, car], and the node cat has [cat].
1. suggest("ca") goes two steps and returns [cat, car].

## Why it works, and what it costs

A question costs only the length of the prefix. Adding costs the length of the text, with a very small sorting in each step. The memory grows with the total number of letters.

## What stays true at every step

Each node knows the best three phrases below it. When a count grows, only the nodes along this one phrase can change, because no other node lies above it.

## Common mistakes

- Assuming that this works for falling numbers too. If a number falls, a fourth text might have to move up, but the node has forgotten it. Here numbers only grow, so it is correct.
- Returning the list itself. The caller could change it.

## An input that breaks a tempting shortcut

`add("car", 1)`, `add("cat", 2)`, `add("cab", 3)`, `add("can", 4)`, `add("car", 9)`, `suggest("ca")`. "car" had fallen out of the best three and comes back. So when repairing, you must also check phrases that are **not** in the list. The right answer is **["car","can","cab"]**.

## What the interviewer asks next

- **The numbers change all the time?** Calculate the lists anew every few minutes. Nobody notices.
- **Typing errors?** Also look at words with one change, or use a search engine.

## Remember this

Many questions and few changes: store the finished answer where the question ends.
