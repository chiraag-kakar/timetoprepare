from threading import Lock

class Topic:
    def __init__(self, keep):
        self.keep = keep                 # how many messages stay
        self.messages = []
        self.first = 0                   # number of the oldest one we still have
        self.bookmark = {}               # group -> next number to read
        self.lock = Lock()

    def publish(self, message):
        with self.lock:
            self.messages.append(message)
            if len(self.messages) > self.keep:
                self.messages.pop(0)
                self.first += 1
            return self.first + len(self.messages) - 1

    def poll(self, group, count):        # reading does not move the bookmark
        with self.lock:
            start = max(self.bookmark.get(group, 0), self.first)
            i = start - self.first
            return list(enumerate(self.messages[i:i + count], start))

    def commit(self, group, number):     # done with everything up to this number
        with self.lock:
            self.bookmark[group] = max(self.bookmark.get(group, 0), number + 1)

class Broker:
    def __init__(self, keep=1000):
        self.keep, self.topics, self.lock = keep, {}, Lock()

    def topic(self, name):
        with self.lock:
            if name not in self.topics:
                self.topics[name] = Topic(self.keep)
            return self.topics[name]

    def publish(self, name, message): return self.topic(name).publish(message)
    def poll(self, name, group, count=10): return self.topic(name).poll(group, count)
    def commit(self, name, group, number): self.topic(name).commit(group, number)

# try it
def show(found): print(" ".join(f"{i}:{m}" for i, m in found) or "nothing")

b = Broker(keep=3)
for m in ("a", "b", "c"):
    b.publish("orders", m)
show(b.poll("orders", "mail", 2))
show(b.poll("orders", "mail", 2))        # not confirmed, so it comes again
b.commit("orders", "mail", 1)
show(b.poll("orders", "mail", 2))
b.publish("orders", "d")                 # "a" is dropped
show(b.poll("orders", "stats"))
b.commit("orders", "stats", 3)
show(b.poll("orders", "stats"))
