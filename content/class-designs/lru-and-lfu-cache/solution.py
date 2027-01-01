from abc import ABC, abstractmethod
from collections import OrderedDict, defaultdict
from threading import Lock

class Policy(ABC):                            # knows keys, never values
    @abstractmethod
    def used(self, key): ...
    @abstractmethod
    def evict(self): ...                      # gives back the key to remove

class Lru(Policy):
    def __init__(self): self.order = OrderedDict()

    def used(self, key):
        self.order[key] = True
        self.order.move_to_end(key)           # newest at the end

    def evict(self): return self.order.popitem(last=False)[0]

class Lfu(Policy):
    def __init__(self):
        self.count = {}
        self.groups = defaultdict(OrderedDict)    # how often -> keys, oldest first
        self.least = 0

    def used(self, key):
        n = self.count.get(key, 0)
        if n:
            del self.groups[n][key]
            if not self.groups[n]:
                del self.groups[n]
                if self.least == n:
                    self.least = n + 1
        else:
            self.least = 1                    # a new key was used once
        self.count[key] = n + 1
        self.groups[n + 1][key] = True

    def evict(self):
        key = self.groups[self.least].popitem(last=False)[0]
        del self.count[key]
        return key

class Cache:
    def __init__(self, size, policy):
        self.size, self.policy, self.data, self.lock = size, policy, {}, Lock()

    def get(self, key):
        with self.lock:                       # reading changes the order too
            if key not in self.data:
                return None
            self.policy.used(key)
            return self.data[key]

    def put(self, key, value):
        with self.lock:
            if key not in self.data and len(self.data) == self.size:
                del self.data[self.policy.evict()]
            self.data[key] = value
            self.policy.used(key)

# try it
for policy in (Lru(), Lfu()):
    c = Cache(2, policy)
    c.put("a", 1)
    c.get("a")
    c.get("a")
    c.put("b", 2)
    c.get("b")
    c.put("c", 3)                             # full: who has to go?
    print(*(k for k in "abc" if c.get(k)))
