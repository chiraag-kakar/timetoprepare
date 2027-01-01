from abc import ABC, abstractmethod
from collections import deque
from threading import Lock

class Rule(ABC):
    @abstractmethod
    def allow(self, now): ...

class TokenBucket(Rule):
    def __init__(self, size, per_second):
        self.size, self.speed = size, per_second
        self.tokens, self.seen = size, 0

    def allow(self, now):
        if now > self.seen:                       # what dripped in since then?
            self.tokens = min(self.size, self.tokens + (now - self.seen) * self.speed)
            self.seen = now
        if self.tokens < 1:
            return False
        self.tokens -= 1
        return True

class Window(Rule):                               # exact, but remembers each call
    def __init__(self, limit, seconds):
        self.limit, self.seconds, self.calls = limit, seconds, deque()

    def allow(self, now):
        while self.calls and self.calls[0] <= now - self.seconds:
            self.calls.popleft()
        if len(self.calls) >= self.limit:
            return False
        self.calls.append(now)
        return True

class Limiter:
    def __init__(self, make_rule):
        self.make_rule = make_rule                # a small factory: key -> rule
        self.rules = {}
        self.lock = Lock()

    def allow(self, key, now):
        with self.lock:
            if key not in self.rules:
                self.rules[key] = self.make_rule(key)
            return self.rules[key].allow(now)

# try it
def show(limiter, calls):
    print(" ".join("yes" if limiter.allow(k, t) else "no" for k, t in calls))

show(Limiter(lambda key: TokenBucket(2, 1)),
     [("ann", 0), ("ann", 0), ("ann", 0), ("ben", 0), ("ann", 1), ("ann", 1)])
show(Limiter(lambda key: Window(2, 60)),
     [("ann", 58), ("ann", 59), ("ann", 60), ("ann", 118), ("ann", 118)])
