from abc import ABC, abstractmethod

class Split(ABC):
    @abstractmethod
    def shares(self, amount, people): ...     # whole cents, one for each person

class Equal(Split):
    def shares(self, amount, people):
        each, rest = divmod(amount, len(people))
        return [each + (i < rest) for i in range(len(people))]

class Exact(Split):
    def __init__(self, *parts): self.parts = parts
    def shares(self, amount, people): return list(self.parts)

class Percent(Split):
    def __init__(self, *percents): self.percents = percents
    def shares(self, amount, people):
        out = [amount * p // 100 for p in self.percents]
        out[-1] += amount - sum(out) if sum(self.percents) == 100 else 0
        return out

class Ledger:
    def __init__(self): self.balance = {}     # plus: should get, minus: should pay

    def add(self, payer, amount, people, split):
        shares = split.shares(amount, people)
        if len(shares) != len(people) or sum(shares) != amount:
            raise ValueError("The shares do not add up")
        self.balance[payer] = self.balance.get(payer, 0) + amount
        for person, share in zip(people, shares):
            self.balance[person] = self.balance.get(person, 0) - share

    def settle(self):                         # largest debt meets largest claim
        left, out = dict(self.balance), []
        while any(left.values()):
            names = sorted(left)
            debtor = min(names, key=left.get)
            lender = max(names, key=left.get)
            paid = min(-left[debtor], left[lender])
            left[debtor] += paid
            left[lender] -= paid
            out.append((debtor, lender, paid))
        return out

# try it
trip = Ledger()
trip.add("Ann", 10000, ["Ann", "Ben", "Cat"], Equal())
trip.add("Ben", 3000, ["Ann", "Cat"], Percent(25, 75))
trip.add("Cat", 500, ["Ann", "Ben"], Exact(200, 300))
for who, to, cents in trip.settle():
    print(who, "pays", to, cents)
try:
    trip.add("Ann", 100, ["Ann", "Ben"], Exact(50, 49))
except ValueError as e:
    print(e)
