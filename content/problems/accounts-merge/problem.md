## The problem

You are given a list `accounts`. Each account is a list of strings. The first one is the **name** of a person, and all the others are **email addresses** of this account.

Two accounts certainly belong to the same person if they have at least one address in common. Two accounts with the same name do **not** have to belong to the same person, because different people can have the same name. But all accounts of one person have the same name.

Merge all accounts that belong to the same person. Return each merged account as a list: first the name, and then all its addresses **in sorted order**, without repetition. The accounts themselves may be in any order.

## Examples

### Example 1

[[example 1]]

The first and the third account share a@m, so they belong together. The other John shares no address with them.

### Example 2

[[example 2]]

The third account shares "2" with the first and "3" with the second. So it connects all three.

## Limits

- 1 ≤ accounts.length ≤ 1000
- 2 ≤ accounts[i].length ≤ 10

[[try-first]]

## Understand it first

The interesting point is in example 2: accounts 1 and 2 have nothing in common, but account 3 connects them. So it is a question about **connected groups**, as in a graph. The accounts are the points, and a common address is a connection.

## The limit that decides

Two accounts belong together by email, not by name. Different people can share a name.

## Start simple: brute force

[[cost O(n²·k) | O(n·k)]]

Look for any two accounts with a common address and merge them. Begin again, until there is nothing left to merge. This is very slow with many accounts.

```js
function accountsMerge(accounts) {
  const people = accounts.map(([name, ...emails]) => [name, new Set(emails)]);
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < people.length && !changed; i++)
      for (let j = i + 1; j < people.length && !changed; j++)
        if ([...people[j][1]].some(e => people[i][1].has(e))) {
          people[j][1].forEach(e => people[i][1].add(e));
          people.splice(j, 1);
          changed = true;
        }
  }
  return people.map(([name, emails]) => [name, ...[...emails].sort()]);
}
```

```py
def accountsMerge(accounts):
    people = [(account[0], set(account[1:])) for account in accounts]
    changed = True
    while changed:
        changed = False
        for i in range(len(people)):
            for j in range(i + 1, len(people)):
                if people[i][1] & people[j][1]:
                    people[i][1].update(people[j][1])
                    people.pop(j)
                    changed = True
                    break
            if changed:
                break
    return [[name] + sorted(emails) for name, emails in people]
```

```cpp
vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
    vector<pair<string, set<string>>> people;
    for (auto& a : accounts) people.push_back({a[0], set<string>(a.begin() + 1, a.end())});
    auto share = [](set<string>& a, set<string>& b) {
        for (auto& email : a) if (b.count(email)) return true;
        return false;
    };
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < people.size() && !changed; i++)
            for (int j = i + 1; j < people.size() && !changed; j++)
                if (share(people[i].second, people[j].second)) {
                    people[i].second.insert(people[j].second.begin(), people[j].second.end());
                    people.erase(people.begin() + j);
                    changed = true;
                }
    }
    vector<vector<string>> result;
    for (auto& [name, emails] : people) {
        result.push_back({name});
        result.back().insert(result.back().end(), emails.begin(), emails.end());
    }
    return result;
}
```

## A better way

[[cost O(n·k log(n·k)) | O(n·k)]]

Build a graph of the addresses: connect the first address of each account with all others of the same account. Then start a search at each unvisited address. Everything it reaches belongs to one person.

```js
function accountsMerge(accounts) {
  const near = new Map(), seen = new Set(), out = [];
  for (const [, first, ...rest] of accounts) {
    if (!near.has(first)) near.set(first, []);
    for (const e of rest) {
      if (!near.has(e)) near.set(e, []);
      near.get(first).push(e);
      near.get(e).push(first);
    }
  }
  for (const [name, first] of accounts) {
    if (seen.has(first)) continue;
    seen.add(first);
    const group = [first];
    for (const e of group)
      for (const x of near.get(e))
        if (!seen.has(x)) {
          seen.add(x);
          group.push(x);
        }
    out.push([name, ...group.sort()]);
  }
  return out;
}
```

```py
def accountsMerge(accounts):
    links, owner = {}, {}
    for name, first, *others in accounts:
        for email in (first, *others):
            owner[email] = name
            links.setdefault(email, set()).add(first)
            links.setdefault(first, set()).add(email)

    seen, result = set(), []
    for start in links:
        if start in seen:
            continue
        seen.add(start)
        group, stack = [], [start]
        while stack:
            email = stack.pop()
            group.append(email)
            for other in links[email]:
                if other not in seen:
                    seen.add(other)
                    stack.append(other)
        result.append([owner[start]] + sorted(group))
    return result
```

```cpp
vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
    unordered_map<string, vector<string>> links;
    unordered_map<string, string> owner;
    for (auto& a : accounts)
        for (int i = 1; i < a.size(); i++) {
            owner[a[i]] = a[0];
            links[a[i]].push_back(a[1]);
            links[a[1]].push_back(a[i]);
        }
    unordered_set<string> seen;
    vector<vector<string>> result;
    for (auto& [start, name] : owner) {
        if (!seen.insert(start).second) continue;
        vector<string> group, stack = {start};
        while (!stack.empty()) {
            string email = stack.back();
            stack.pop_back();
            group.push_back(email);
            for (string& other : links[email]) if (seen.insert(other).second) stack.push_back(other);
        }
        sort(group.begin(), group.end());
        group.insert(group.begin(), name);
        result.push_back(group);
    }
    return result;
}
```

## The best way: the key idea

[[cost O(n·k log(n·k)) | O(n·k)]]

Union-find with the **numbers of the accounts**. Store in a map which account had an address first. If the address appears again in another account, join the two groups. At the end, collect all addresses under the root of their account.

## The solution, step by step

1. Set parent[i] = i for each account, and create an empty map `owner`.
1. For each address of account i: if it is already in owner, join account i with the owner. Otherwise store i as the owner.
1. For each address in owner, find the root of its account and add the address to this group.
1. For each group, return the name of the root account and the sorted addresses.

## The full code

```js
function accountsMerge(accounts) {
  const parent = accounts.map((_, i) => i);
  const find = x => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const owner = new Map(); // email -> first account that had it
  accounts.forEach(([, ...emails], i) => {
    for (const e of emails) {
      if (owner.has(e)) parent[find(i)] = find(owner.get(e));
      else owner.set(e, i);
    }
  });
  const groups = new Map();
  for (const [email, i] of owner) {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(email);
  }
  return [...groups].map(([root, emails]) => [accounts[root][0], ...emails.sort()]);
}
```

```py
from collections import defaultdict

def accountsMerge(accounts):
    parent = list(range(len(accounts)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    owner = {}  # email -> first account that had it
    for i, (_, *emails) in enumerate(accounts):
        for e in emails:
            if e in owner:
                parent[find(i)] = find(owner[e])
            else:
                owner[e] = i
    groups = defaultdict(list)
    for email, i in owner.items():
        groups[find(i)].append(email)
    return [[accounts[root][0]] + sorted(emails) for root, emails in groups.items()]
```

```cpp
int findRoot(vector<int>& parent, int x) {
    return parent[x] == x ? x : parent[x] = findRoot(parent, parent[x]);
}

vector<vector<string>> accountsMerge(vector<vector<string>>& accounts) {
    int n = accounts.size();
    vector<int> parent(n);
    iota(parent.begin(), parent.end(), 0);
    map<string, int> owner; // email -> first account that had it; map keeps emails sorted
    for (int i = 0; i < n; i++)
        for (int j = 1; j < (int)accounts[i].size(); j++) {
            auto [it, isNew] = owner.insert({accounts[i][j], i});
            if (!isNew) parent[findRoot(parent, i)] = findRoot(parent, it->second);
        }
    map<int, vector<string>> groups;
    for (auto& [email, i] : owner) groups[findRoot(parent, i)].push_back(email);
    vector<vector<string>> out;
    for (auto& [root, emails] : groups) {
        out.push_back({accounts[root][0]});
        out.back().insert(out.back().end(), emails.begin(), emails.end());
    }
    return out;
}
```

## Walk through an example

Take A: [1, 2], A: [3, 4], A: [2, 3].
1. Account 0: the owner of 1 and 2 is 0. Account 1: the owner of 3 and 4 is 1.
1. Account 2: address 2 belongs to 0, so join 2 with 0. Address 3 belongs to 1, so join this group with 1.
1. All three have the same root. The result is one account with 1, 2, 3, 4.

## Why it works, and what it costs

Each address is looked at a few times, and the sorting is the most expensive step: O(N log N) for N addresses in total. The map needs O(N) memory.

## What stays true at every step

Two accounts are in the same group exactly if a chain of common addresses connects them. An address only has to remember its first owner, because everybody else who has it is joined with this one.

## Common mistakes

- Merging by name.
- Looking at the owners but not at their roots when you create the groups. Then groups that were joined later stay separate.
- Forgetting to sort the addresses.

## An input that breaks a tempting shortcut

Account 1 has a and b, account 2 has c and d, account 3 has b and c. When you see account 3, it connects two groups that were already finished. If you add each account to **one** existing group only, two remain. And two people named John without a common address stay separate.

## What the interviewer asks next

- **Accounts come in every second?** Keep the map from email to group, and join when one fits.
- **What is the risk in real life?** A shared address joins two people. Joining must be reversible.

## Remember this

"Belongs together if they share something" is always a question for union-find.

## Similar problems to practise

- [Number of Provinces](https://leetcode.com/problems/number-of-provinces/) (medium). The same grouping, given as a matrix.
- [Smallest String With Swaps](https://leetcode.com/problems/smallest-string-with-swaps/) (medium). Sort the letters inside each connected group.
- [Evaluate Division](/problems/evaluate-division) (medium). Union-find with ratios, or DFS.
- [Sentence Similarity II](https://leetcode.com/problems/sentence-similarity-ii/) (medium). Are two words in the same group?
- [Groups of Strings](https://leetcode.com/problems/groups-of-strings/) (hard). Link strings by small bitmask changes.
