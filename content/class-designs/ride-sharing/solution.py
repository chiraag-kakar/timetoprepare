from abc import ABC, abstractmethod
from threading import Lock

def distance(a, b): return abs(a[0] - b[0]) + abs(a[1] - b[1])      # along the streets

class Driver:
    def __init__(self, name, place): self.name, self.place, self.free = name, place, True

class Trip:
    NEXT = {"asked": {"driving", "cancelled"}, "driving": {"done"}}

    def __init__(self, rider, driver, start):
        self.rider, self.driver, self.start, self.state = rider, driver, start, "asked"

    def go(self, state):
        if state not in self.NEXT.get(self.state, ()):
            raise ValueError(f"{self.state} cannot become {state}")
        self.state = state

class Matcher(ABC):
    @abstractmethod
    def pick(self, drivers, place): ...

class Nearest(Matcher):
    def pick(self, drivers, place):
        free = [d for d in drivers if d.free]
        return min(free, key=lambda d: distance(d.place, place), default=None)

class Fare(ABC):
    @abstractmethod
    def price(self, km): ...

class NormalFare(Fare):
    def price(self, km): return 300 + 120 * km                     # cents

class BusyFare(Fare):                                              # wraps another fare
    def __init__(self, inner, percent): self.inner, self.percent = inner, percent
    def price(self, km): return self.inner.price(km) * self.percent // 100

class Rides:
    def __init__(self, drivers, matcher, fare):
        self.drivers, self.matcher, self.fare = drivers, matcher, fare
        self.lock = Lock()

    def ask(self, rider, place):
        with self.lock:                        # choose and mark, in one go
            driver = self.matcher.pick(self.drivers, place)
            if driver is None:
                return None
            driver.free = False
        return Trip(rider, driver, place)

    def start(self, trip): trip.go("driving")

    def finish(self, trip, place):
        trip.go("done")
        trip.driver.place, trip.driver.free = place, True
        return self.fare.price(distance(trip.start, place))

# try it
town = Rides([Driver("Dan", (0, 0)), Driver("Eva", (5, 5))], Nearest(), BusyFare(NormalFare(), 150))
trip = town.ask("Ann", (4, 4))
print(trip.driver.name)
print(town.ask("Ben", (5, 5)).driver.name)
print("nobody" if town.ask("Cat", (1, 1)) is None else "found")
try:
    town.finish(trip, (4, 9))
except ValueError as e:
    print(e)
town.start(trip)
print(town.finish(trip, (4, 9)))
print(town.ask("Cat", (1, 1)).driver.name)
