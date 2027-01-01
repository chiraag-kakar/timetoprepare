import heapq
from threading import Lock

class Task:
    def __init__(self, id, time, job, every):
        self.id, self.time, self.job, self.every = id, time, job, every

    def __lt__(self, other):                 # earliest first, then in order of arrival
        return (self.time, self.id) < (other.time, other.id)

class Scheduler:
    def __init__(self):
        self.heap, self.cancelled, self.last = [], set(), 0
        self.lock = Lock()

    def at(self, time, job, every=0):
        with self.lock:
            self.last += 1
            heapq.heappush(self.heap, Task(self.last, time, job, every))
            return self.last

    def cancel(self, id):                    # only a mark; it goes when it comes up
        with self.lock:
            self.cancelled.add(id)

    def next_due(self, now):
        with self.lock:
            while self.heap and self.heap[0].time <= now:
                task = heapq.heappop(self.heap)
                if task.id in self.cancelled:
                    self.cancelled.discard(task.id)
                    continue
                if task.every:               # from the planned time, so it never drifts
                    heapq.heappush(self.heap, Task(task.id, task.time + task.every, task.job, task.every))
                return task
            return None

    def run_due(self, now):                  # a real one sleeps until the top is due
        while (task := self.next_due(now)) is not None:
            try:
                task.job()                   # no lock here: it may take long
            except Exception as e:
                print("failed:", e)          # one bad job stops nobody

# try it
def broken(): raise RuntimeError("no paper")

s = Scheduler()
s.at(5, lambda: print("tea"))
beat = s.at(2, lambda: print("beat"), every=2)
s.at(3, broken)
never = s.at(4, lambda: print("never"))
s.cancel(never)
s.run_due(4)
print("--")
s.cancel(beat)
s.run_due(10)
