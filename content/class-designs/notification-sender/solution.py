from abc import ABC, abstractmethod

class Channel(ABC):
    @abstractmethod
    def send(self, user, text): ...               # True if it worked

class Email(Channel):
    def send(self, user, text):
        print(f"mail to {user}: {text}")
        return True

class Sms(Channel):                               # this one fails now and then
    def __init__(self, failures): self.failures = failures

    def send(self, user, text):
        if self.failures > 0:
            self.failures -= 1
            print("sms failed")
            return False
        print(f"sms to {user}: {text[:20]}")
        return True

class Retry(Channel):                             # is a channel, and has a channel
    def __init__(self, inner, times): self.inner, self.times = inner, times

    def send(self, user, text):                   # in real life, wait a little longer each time
        return any(self.inner.send(user, text) for _ in range(self.times))

class Wishes:
    def __init__(self): self.table = {}           # (user, kind) -> names of channels

    def want(self, user, kind, *channels): self.table[user, kind] = channels
    def of(self, user, kind): return self.table.get((user, kind), ())

class Notifier:
    def __init__(self, channels, wishes):
        self.channels, self.wishes, self.done = channels, wishes, set()

    def send(self, event, user, kind, text):
        failed = []
        for name in self.wishes.of(user, kind):
            if (event, user, name) in self.done:  # never twice on one channel
                continue
            if self.channels[name].send(user, text):
                self.done.add((event, user, name))
            else:
                failed.append(name)
        return failed

# try it
wishes = Wishes()
wishes.want("Ann", "parcel", "mail", "sms")
wishes.want("Ben", "parcel", "mail")
n = Notifier({"mail": Email(), "sms": Retry(Sms(3), 2)}, wishes)
print(*n.send(1, "Ann", "parcel", "On its way"))
print(len(n.send(1, "Ann", "parcel", "On its way")))
n.send(1, "Ben", "parcel", "On its way")
n.send(2, "Ben", "advert", "Buy more")
