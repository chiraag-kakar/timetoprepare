from math import inf

class Entry:
    def __init__(self, value, until=inf):
        self.value, self.until = value, until      # value None means "gone"

class Store:
    def __init__(self):
        self.layers = [{}]                         # the lowest one is the truth

    def set(self, key, value, now=0, ttl=inf):
        self.layers[-1][key] = Entry(value, now + ttl)

    def delete(self, key):                         # hide it, also in lower layers
        self.layers[-1][key] = Entry(None)

    def get(self, key, now=0):
        for layer in reversed(self.layers):        # the first one found wins
            if key in layer:
                entry = layer[key]
                return entry.value if now < entry.until else None
        return None

    def begin(self):
        self.layers.append({})

    def rollback(self):
        if len(self.layers) == 1:
            raise RuntimeError("Nothing was begun")
        self.layers.pop()

    def commit(self):
        if len(self.layers) == 1:
            raise RuntimeError("Nothing was begun")
        top = self.layers.pop()
        self.layers[-1].update(top)
        if len(self.layers) == 1:                  # at the bottom, "gone" is really gone
            for key, entry in top.items():
                if entry.value is None:
                    del self.layers[0][key]

# try it
def show(value): print("-" if value is None else value)

s = Store()
s.set("a", 1)
s.begin()
s.set("a", 2)
s.begin()
s.delete("a")
show(s.get("a"))
s.rollback()
show(s.get("a"))
s.commit()
show(s.get("a"))
s.set("b", 7, now=100, ttl=10)
show(s.get("b", now=109))
show(s.get("b", now=110))
try:
    s.rollback()
except RuntimeError as e:
    print(e)
