from abc import ABC, abstractmethod

class Item:
    def __init__(self, name, price): self.name, self.price = name, price   # in cents

class Cart:
    def __init__(self): self.lines = {}           # name -> [item, how many]

    def add(self, item, n=1):
        self.lines.setdefault(item.name, [item, 0])[1] += n

    def sum(self):
        return sum(item.price * n for item, n in self.lines.values())

class Offer(ABC):
    name = ""
    @abstractmethod
    def off(self, cart, left): ...                # how much to take away

class ThreeForTwo(Offer):
    def __init__(self, item): self.item, self.name = item, f"3 for 2: {item}"
    def off(self, cart, left):
        item, n = cart.lines.get(self.item, (None, 0))
        return n // 3 * item.price if item else 0

class PercentOff(Offer):
    def __init__(self, percent): self.percent, self.name = percent, f"{percent}% off"
    def off(self, cart, left): return left * self.percent // 100

class MoneyOff(Offer):
    def __init__(self, cents, above):
        self.cents, self.above, self.name = cents, above, f"{cents} off"
    def off(self, cart, left): return self.cents if left >= self.above else 0

class Checkout:
    def __init__(self, offers): self.offers = offers       # the order matters

    def receipt(self, cart):
        left = cart.sum()
        lines = [("Items", left)]
        for offer in self.offers:
            off = min(left, offer.off(cart, left))         # never below zero
            if off:
                left -= off
                lines.append((offer.name, -off))
        return lines + [("To pay", left)]

# try it
cart = Cart()
cart.add(Item("tea", 400), 3)
cart.add(Item("cup", 1500), 2)
offers = [ThreeForTwo("tea"), PercentOff(10), MoneyOff(500, 3000)]
for name, cents in Checkout(offers).receipt(cart):
    print(name, cents)
print(Checkout(offers[::-1]).receipt(cart)[-1][1])
