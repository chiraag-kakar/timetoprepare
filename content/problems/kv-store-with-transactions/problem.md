## The problem

Write a small database in memory. The class `KvTransactions()` stores values for keys.

- `set(key, value)`, `remove(key)`.
- `get(key)` returns the value, or -1 if the key does not exist.
- `count(value)` returns how many keys have this value at the moment.
- `begin()` opens a **transaction**. This is also possible inside another one.
- `rollback()` undoes **all changes** since the last begin that is still open, and closes this transaction.
- `commit()` closes the last open transaction and keeps its changes. If there is a transaction around it, that one can still undo them.

commit and rollback return false if no transaction is open, otherwise true. `get` and `count` should take constant time.

## Examples

### Example 1

[[example 1]]

In the transaction, a has the value 2. After the rollback it is 1 again.

### Example 2

[[example 2]]

Without an open transaction, commit and rollback return false. After removing a, only one key has the value 5.

## Limits

- values are 0 or more
- up to 10000 calls
- get and count should take constant time

[[try-first]]

## Understand it first

You know this from a text editor: you write directly into the document, and with Ctrl + Z you go back. The editor does not store a complete copy of the document for each step. It only notes **what was there before**. A transaction can work in exactly the same way.

## The limit that decides

get and count must take constant time. So do not search through all open transactions.

## Start simple: brute force

[[cost O(all keys) per begin | O(keys · depth)]]

Copy the entire store with each begin. A rollback is then simple, but with a million keys each begin is very expensive.

## A better way

[[cost O(depth) per read | O(changes)]]

For each transaction, keep a layer with only the changes. begin is cheap, but `get` may have to look through all layers, and `count` becomes complicated.

## The best way: the key idea

[[cost O(1) per read | O(changes)]]

Change the store **directly**, and for each open transaction write an **undo list** with entries [key, old value]. A rollback goes through the list **backwards** and writes the old values back. A commit appends the list to the transaction around it, because this one may still want to undo everything. For `count`, keep a second map: how often does each value appear?

## The solution, step by step

1. write(key, value): change the store and update both numbers in the second map. Return the old value.
1. set and remove: call write. If a transaction is open, append [key, old value] to its list.
1. begin: open a new, empty list.
1. rollback: take the last list, go through it from the back to the front, and write the old values.
1. commit: take the last list. If there is still another one open, append the entries there.

## The full code

```js
class KvTransactions {
  constructor() {
    this.data = new Map();
    this.counts = new Map();
    this.open = []; // one undo list for each open transaction: [key, old value]
  }
  write(key, value) { // undefined means "not there"
    const old = this.data.get(key);
    if (old !== undefined) this.counts.set(old, this.counts.get(old) - 1);
    if (value === undefined) this.data.delete(key);
    else {
      this.data.set(key, value);
      this.counts.set(value, (this.counts.get(value) ?? 0) + 1);
    }
    return old;
  }
  change(key, value) {
    const old = this.write(key, value);
    if (this.open.length) this.open[this.open.length - 1].push([key, old]);
  }
  set(key, value) { this.change(key, value); }
  remove(key) { this.change(key, undefined); }
  get(key) { return this.data.get(key) ?? -1; }
  count(value) { return this.counts.get(value) ?? 0; }
  begin() { this.open.push([]); }
  commit() {
    if (!this.open.length) return false;
    const undo = this.open.pop();
    if (this.open.length) this.open[this.open.length - 1].push(...undo);
    return true;
  }
  rollback() {
    if (!this.open.length) return false;
    for (const [key, old] of this.open.pop().reverse()) this.write(key, old);
    return true;
  }
}
```

```py
class KvTransactions:
    def __init__(self):
        self.data, self.counts = {}, {}
        self.open = []                 # one undo list for each open transaction

    def write(self, key, value):       # None means "not there"
        old = self.data.pop(key, None)
        if old is not None:
            self.counts[old] -= 1
        if value is not None:
            self.data[key] = value
            self.counts[value] = self.counts.get(value, 0) + 1
        return old

    def change(self, key, value):
        old = self.write(key, value)
        if self.open:
            self.open[-1].append((key, old))

    def set(self, key, value):
        self.change(key, value)

    def remove(self, key):
        self.change(key, None)

    def get(self, key):
        return self.data.get(key, -1)

    def count(self, value):
        return self.counts.get(value, 0)

    def begin(self):
        self.open.append([])

    def commit(self):
        if not self.open:
            return False
        undo = self.open.pop()
        if self.open:
            self.open[-1] += undo
        return True

    def rollback(self):
        if not self.open:
            return False
        for key, old in reversed(self.open.pop()):
            self.write(key, old)
        return True
```

```cpp
class KvTransactions {
    using Old = pair<string, optional<int>>;
    unordered_map<string, int> data;
    unordered_map<int, int> counts;
    vector<vector<Old>> undo;                    // one list for each open transaction

    optional<int> write(const string& key, optional<int> value) {
        optional<int> old;
        auto it = data.find(key);
        if (it != data.end()) {
            old = it->second;
            counts[*old]--;
            data.erase(it);
        }
        if (value) {
            data[key] = *value;
            counts[*value]++;
        }
        return old;
    }
    void change(const string& key, optional<int> value) {
        auto old = write(key, value);
        if (!undo.empty()) undo.back().push_back({key, old});
    }

public:
    KvTransactions() {}

    void set(string key, int value) { change(key, value); }
    void remove(string key) { change(key, nullopt); }
    int get(string key) {
        auto it = data.find(key);
        return it == data.end() ? -1 : it->second;
    }
    int count(int value) {
        auto it = counts.find(value);
        return it == counts.end() ? 0 : it->second;
    }
    void begin() { undo.emplace_back(); }
    bool commit() {
        if (undo.empty()) return false;
        auto top = move(undo.back());
        undo.pop_back();
        if (!undo.empty()) undo.back().insert(undo.back().end(), top.begin(), top.end());
        return true;
    }
    bool rollback() {
        if (undo.empty()) return false;
        auto top = move(undo.back());
        undo.pop_back();
        for (auto it = top.rbegin(); it != top.rend(); ++it) write(it->first, it->second);
        return true;
    }
};
```

## Walk through an example

Take a = 1, begin, a = 2, begin, a = 3, commit, rollback.
1. First list: [a, 1]. Second list: [a, 2].
1. commit: the second list is appended to the first one: [a, 1], [a, 2]. a is still 3.
1. rollback, backwards: a = 2, then a = 1. The old state is back.

## Why it works, and what it costs

set, remove, get and count take O(1). A rollback takes as long as there were changes. The memory grows with the number of changes in open transactions.

## What stays true at every step

The store always shows the current state. The undo list of a transaction holds, for each key changed in it, the value from **before**. Going backwards through the list restores exactly the state at its beginning, also if one key was changed several times.

## Common mistakes

- Undoing from the front to the back. In the example, a would then be 2 at the end.
- Throwing the list away with an inner commit. The outer transaction could not undo these changes.
- Not updating the counters during a rollback. If everything goes through write(), this happens automatically.

## An input that breaks a tempting shortcut

`set a 1`, `begin`, `set a 2`, `begin`, `set a 3`, `commit`, `rollback`. The inner commit is only valid **within** the outer transaction. After the rollback, a must be 1 again. Whoever throws the inner list away on commit gets 2. It has to be handed to the outer one.

## What the interviewer asks next

- **Two users at the same time?** Then you need versions and a check at the end. This is MVCC.
- **Survive a crash?** Write each change into a log first.

## Remember this

Change directly, note the old value, and undo backwards.
