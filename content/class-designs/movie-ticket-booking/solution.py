from threading import Lock

class Seat:
    def __init__(self): self.sold, self.hold = False, None

class Hold:
    def __init__(self, number, user, seats, until):
        self.number, self.user, self.seats, self.until = number, user, seats, until

class Show:
    KEEP = 300                                    # five minutes, in seconds

    def __init__(self, names):
        self.seats = {name: Seat() for name in names}
        self.holds = {}
        self.last = 0
        self.lock = Lock()

    def is_free(self, name, now):                 # a hold past its end does not count
        seat = self.seats[name]
        return not seat.sold and (seat.hold is None or seat.hold.until <= now)

    def free(self, now):
        with self.lock:
            return [name for name in self.seats if self.is_free(name, now)]

    def hold(self, user, names, now):
        with self.lock:                           # look at all, then take all
            if not all(self.is_free(name, now) for name in names):
                return None
            self.last += 1
            hold = Hold(self.last, user, names, now + self.KEEP)
            self.holds[hold.number] = hold
            for name in names:
                self.seats[name].hold = hold
            return hold.number

    def confirm(self, number, now):               # called when the money is there
        with self.lock:
            hold = self.holds.pop(number, None)
            if hold is None or hold.until <= now:
                return "Too late"
            for name in hold.seats:
                self.seats[name].sold = True
            return f"{hold.user}: {' '.join(hold.seats)}"

# try it
show = Show(["A1", "A2", "A3"])
ann = show.hold("Ann", ["A1", "A2"], 0)
print("no" if show.hold("Ben", ["A2", "A3"], 10) is None else "yes")
print(*show.free(10))
ben = show.hold("Ben", ["A2", "A3"], 300)
print("no" if ben is None else "yes")
print(show.confirm(ann, 301))
print(show.confirm(ben, 302))
print(*show.free(9999))
