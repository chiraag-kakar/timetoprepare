from abc import ABC, abstractmethod
from math import ceil
from threading import Lock

BIKE, CAR, TRUCK = 0, 1, 2

class Pricing(ABC):
    @abstractmethod
    def price(self, hours, size): ...

class Hourly(Pricing):
    RATE = [1, 2, 5]
    def price(self, hours, size):
        return max(1, ceil(hours)) * self.RATE[size]

class DayPass(Pricing):
    def price(self, hours, size):
        return max(1, ceil(hours / 24)) * 15

class Spot:
    def __init__(self, number, size):
        self.number, self.size = number, size

class Ticket:
    def __init__(self, plate, size, spot, start):
        self.plate, self.size, self.spot, self.start = plate, size, spot, start

class ParkingLot:
    def __init__(self, counts, pricing):
        self.free = [[], [], []]              # one pile of spots per size
        self.tickets = {}                     # plate -> ticket
        self.pricing = pricing
        self.lock = Lock()
        number = 0
        for size, count in enumerate(counts):
            for _ in range(count):
                self.free[size].append(Spot(number, size))
                number += 1

    def park(self, plate, size, now):
        with self.lock:                       # check and take, in one go
            if plate in self.tickets:
                return None
            for pile in self.free[size:]:     # a larger spot is fine too
                if pile:
                    ticket = Ticket(plate, size, pile.pop(), now)
                    self.tickets[plate] = ticket
                    return ticket
            return None                       # full

    def leave(self, plate, now):
        with self.lock:
            ticket = self.tickets.pop(plate, None)
            if ticket is None:
                return None
            self.free[ticket.spot.size].append(ticket.spot)
        return self.pricing.price(now - ticket.start, ticket.size)

# try it
lot = ParkingLot([0, 1, 1], Hourly())
print(lot.park("A", CAR, 9).spot.number)
print(lot.park("B", CAR, 9).spot.number)
print("full" if lot.park("C", CAR, 10) is None else "in")
print(lot.leave("A", 11.5))
print("full" if lot.park("C", CAR, 12) is None else "in")
