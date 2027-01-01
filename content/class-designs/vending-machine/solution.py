from abc import ABC, abstractmethod

class Slot:
    def __init__(self, name, price, left):
        self.name, self.price, self.left = name, price, left

class State(ABC):                         # what each button does in this mood
    @abstractmethod
    def insert(self, m, coin): ...
    @abstractmethod
    def choose(self, m, code): ...
    @abstractmethod
    def cancel(self, m): ...

class Idle(State):
    def insert(self, m, coin):
        m.money += coin
        m.state = HasMoney()
        return f"You have {m.money}"

    def choose(self, m, code):
        return "Put in money first"

    def cancel(self, m):
        return "Nothing to give back"

class HasMoney(State):
    def insert(self, m, coin):
        m.money += coin
        return f"You have {m.money}"

    def choose(self, m, code):
        slot = m.slots.get(code)
        if slot is None or slot.left == 0:     # check everything first
            return "Not there"
        if m.money < slot.price:
            return f"{slot.price - m.money} more, please"
        slot.left -= 1                         # then change everything
        change = m.empty()
        return f"{slot.name}, change {change - slot.price}"

    def cancel(self, m):
        return f"Back: {m.empty()}"

class Machine:
    def __init__(self, slots):
        self.slots, self.money, self.state = slots, 0, Idle()

    def empty(self):
        money, self.money, self.state = self.money, 0, Idle()
        return money

    def insert(self, coin): return self.state.insert(self, coin)
    def choose(self, code): return self.state.choose(self, code)
    def cancel(self): return self.state.cancel(self)

# try it
m = Machine({"A1": Slot("Water", 120, 1), "B2": Slot("Nuts", 200, 5)})
print(m.choose("A1"))
print(m.insert(100))
print(m.choose("A1"))
print(m.insert(50))
print(m.choose("A1"))
print(m.insert(200))
print(m.choose("A1"))
print(m.cancel())
