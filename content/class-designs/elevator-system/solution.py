from abc import ABC, abstractmethod

class Elevator:
    def __init__(self, name, floor=0):
        self.name, self.floor = name, floor
        self.direction = 0                 # 1 up, -1 down, 0 standing
        self.stops = set()                 # a set forgets doubles
        self.opened = []

    def add(self, floor):
        self.stops.add(floor)

    def ahead(self):
        return any((s - self.floor) * self.direction > 0 for s in self.stops)

    def step(self):                        # one tick: open the door, or move
        if self.floor in self.stops:
            self.stops.remove(self.floor)
            self.opened.append(self.floor)
        elif not self.stops:
            self.direction = 0
        else:
            if self.direction == 0:
                nearest = min(self.stops, key=lambda s: (abs(s - self.floor), s))
                self.direction = 1 if nearest > self.floor else -1
            elif not self.ahead():
                self.direction = -self.direction
            self.floor += self.direction

class Picker(ABC):
    @abstractmethod
    def pick(self, cars, floor, direction): ...

class Nearest(Picker):
    def cost(self, car, floor, direction):
        away = floor - car.floor
        on_the_way = car.direction == direction and away * direction >= 0
        return abs(away) + (0 if car.direction == 0 or on_the_way else 100)

    def pick(self, cars, floor, direction):
        return min(cars, key=lambda c: self.cost(c, floor, direction))

class Controller:
    def __init__(self, cars, picker):
        self.cars, self.picker = cars, picker

    def call(self, floor, direction):
        car = self.picker.pick(self.cars, floor, direction)
        car.add(floor)
        return car

    def step(self):
        for car in self.cars:
            car.step()

# try it
lift = Controller([Elevator("left", 0), Elevator("right", 10)], Nearest())
print(lift.call(3, 1).name)
print(lift.call(8, -1).name)
lift.step()
print(lift.call(2, 1).name)
for floor in (6, 1):
    lift.cars[0].add(floor)
for _ in range(30):
    lift.step()
print(*lift.cars[0].opened)
