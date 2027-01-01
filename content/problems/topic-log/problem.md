## The problem

Write a small version of a message system such as **Kafka**. Messages are stored in topics. Different groups of readers read the same messages independently of each other. Each group has its own bookmark.

The class `TopicLog()` has these functions:

- `publish(topic, message)` appends a message to the topic and returns its **offset**. This is its number in the topic, beginning at 0.
- `poll(topic, group, max)` returns up to max messages, beginning with the first one that this group has **not confirmed**. The bookmark does not move.
- `commit(topic, group, offset)` confirms everything up to and including this offset and returns true. If this offset is already confirmed or does not exist, it returns false.
- `lag(topic, group)` returns how many messages the group has not confirmed yet.

## Examples

### Example 1

[[example 1]]

Without a confirmation, "a" comes again with each poll. After offset 0 is confirmed, only "b" is left.

### Example 2

[[example 2]]

Offset 1 does not exist. Offset 0 can be confirmed only once.

## Limits

- max ≥ 1
- offsets are 0 or more
- up to 10000 calls

[[try-first]]

## Understand it first

Think of a magazine in a library and two readers with their own bookmarks. If one of them has finished, the magazine stays for the other. Reading does not destroy anything, only the bookmark moves. This is the difference to a normal queue, in which a message is gone as soon as somebody takes it.

## The limit that decides

max limits each answer. So a slow reader never gets everything at once.

## Start simple: brute force

[[cost O(readers) per message | O(messages · readers)]]

A separate queue for each group, with a copy of each message. With ten groups, each message is stored ten times. And a new group cannot read old messages.

## The best way: the key idea

[[cost O(answer) per poll | O(messages)]]

Store each topic only once, as a list to which you only append. For each pair of topic and group, store **one number**: the next offset that is not confirmed. Why are `poll` and `commit` separate? If a reader takes messages and crashes before it has processed them, it has not confirmed them. After the restart, it gets them again. Nothing is lost.

## The solution, step by step

1. log(topic): return the list of the topic, and create it if necessary.
1. at(topic, group): return the bookmark, 0 at the beginning.
1. publish: append the message and return its index.
1. poll: return the messages from the bookmark on, at most max.
1. commit: if the offset is before the bookmark or behind the end, return false. Otherwise set the bookmark to offset + 1.
1. lag: the length of the list minus the bookmark.

## The full code

```js
class TopicLog {
  constructor() {
    this.logs = new Map(); // topic -> messages
    this.next = new Map(); // topic and group -> next offset to read
  }
  log(topic) {
    if (!this.logs.has(topic)) this.logs.set(topic, []);
    return this.logs.get(topic);
  }
  at(topic, group) {
    return this.next.get(topic + '\n' + group) ?? 0;
  }
  publish(topic, message) {
    return this.log(topic).push(message) - 1; // its offset
  }
  poll(topic, group, max) {
    const from = this.at(topic, group);
    return this.log(topic).slice(from, from + max);
  }
  commit(topic, group, offset) { // everything up to this offset is done
    if (offset < this.at(topic, group) || offset >= this.log(topic).length) return false;
    this.next.set(topic + '\n' + group, offset + 1);
    return true;
  }
  lag(topic, group) {
    return this.log(topic).length - this.at(topic, group);
  }
}
```

```py
class TopicLog:
    def __init__(self):
        self.logs = {}                 # topic -> messages
        self.next = {}                 # (topic, group) -> next offset to read

    def publish(self, topic, message):
        log = self.logs.setdefault(topic, [])
        log.append(message)
        return len(log) - 1            # its offset

    def poll(self, topic, group, max):
        start = self.next.get((topic, group), 0)
        return self.logs.get(topic, [])[start:start + max]

    def commit(self, topic, group, offset):      # done with everything up to here
        if not self.next.get((topic, group), 0) <= offset < len(self.logs.get(topic, [])):
            return False
        self.next[topic, group] = offset + 1
        return True

    def lag(self, topic, group):
        return len(self.logs.get(topic, [])) - self.next.get((topic, group), 0)
```

```cpp
class TopicLog {
    map<string, vector<string>> logs;
    map<pair<string, string>, int> nextOffset;       // topic, group -> next to read

public:
    TopicLog() {}

    int publish(string topic, string message) {
        logs[topic].push_back(message);
        return (int)logs[topic].size() - 1;          // its offset
    }
    vector<string> poll(string topic, string group, int limit) {
        auto& log = logs[topic];
        int from = nextOffset[{topic, group}];
        int to = (int)min<long long>(log.size(), (long long)from + limit);
        return vector<string>(log.begin() + from, log.begin() + to);
    }
    bool commit(string topic, string group, int offset) {   // done up to here
        int& at = nextOffset[{topic, group}];
        if (offset < at || offset >= (int)logs[topic].size()) return false;
        at = offset + 1;
        return true;
    }
    int lag(string topic, string group) {
        return (int)logs[topic].size() - nextOffset[{topic, group}];
    }
};
```

## Walk through an example

Take the messages a (0) and b (1), and the group g.
1. poll with max 5: [a, b]. The bookmark stays at 0.
1. commit 0: the bookmark is 1. lag = 2 - 1 = 1.
1. poll: [b]. Another group h still has the bookmark 0 and gets [a, b].

## Why it works, and what it costs

publish, commit and lag take O(1), and poll takes as long as there are messages in the answer. Each message is stored only once.

## What stays true at every step

The messages never change, only new ones are added at the end. Each group has its own bookmark, and it moves only with `commit`. So groups do not disturb each other.

## Common mistakes

- Moving the bookmark when polling. A crash would then lose messages.
- Accepting an old confirmation that arrives late. The bookmark would go back.
- Forgetting that messages can arrive twice with this method. It is called "at least once". The reader must be able to handle repeated messages.

## An input that breaks a tempting shortcut

A reader fetches messages 0 to 4, processes them and crashes **before** `commit`. The next one gets all five again. This is intended: nothing is lost, but something can come twice. If you commit **before** processing, it is the other way round: nothing twice, but something can be lost.

## What the interviewer asks next

- **Two readers in one group?** Divide the topic into parts, and give each part to one of them.
- **The reader crashes after working and before saving its position?** It reads again. So the work must be safe to repeat.

## Remember this

The messages stay, only the bookmark moves, and only when the work is done.
