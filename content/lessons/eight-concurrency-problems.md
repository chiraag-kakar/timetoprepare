---
tags: ["mutex", "condition variable", "semaphore", "deadlock", "race"]
sources: [["Python: threading", "https://docs.python.org/3/library/threading.html"], ["The Little Book of Semaphores", "https://greenteapress.com/wp/semaphores/"]]
---

Two people withdraw money from the same account. Both look: 100. Both take 80. The account says 20, and 160 are gone. All concurrency problems are children of this one: **look, decide, act** was not one step.

Write these eight by hand once. The code here is Python. Its `threading` module has the same tools as most languages.

## 1. A counter that loses nothing
```python
class Counter:
    def __init__(self):
        self.value, self.lock = 0, threading.Lock()
    def add(self):
        with self.lock:
            self.value += 1
```
`value += 1` is three steps: read, add, write. Ten threads with 100,000 additions each should give 1,000,000. Without the lock it can be less, depending on language and version. “It worked in my test” proves nothing.

## 2. A queue with a limit (producer and consumer)
```python
class BoundedQueue:
    def __init__(self, size):
        self.items, self.size = deque(), size
        self.lock = threading.Lock()
        self.not_full = threading.Condition(self.lock)
        self.not_empty = threading.Condition(self.lock)
    def put(self, x):
        with self.not_full:
            while len(self.items) == self.size:
                self.not_full.wait()
            self.items.append(x)
            self.not_empty.notify()
    def take(self):
        with self.not_empty:
            while not self.items:
                self.not_empty.wait()
            x = self.items.popleft()
            self.not_full.notify()
            return x
```
**`while` and not `if`.** Between being woken and running, somebody else may have taken the item. This is the line that interviewers look for.

## 3. Print in turns
Three threads print A, B, C, A, B, C. Give each its own semaphore. Only the first is open. Each one waits for its own and opens the next:
```python
def run(text, mine, following, times):
    for _ in range(times):
        mine.acquire()
        print(text)
        following.release()
```

## 4. Many readers, one writer
Readers may read together. A writer must be alone. Count the readers. The first one closes the door for writers, and the last one opens it. The trap: with a steady stream of readers, the writer **never** gets in. Let new readers wait as soon as a writer is waiting.

## 5. The philosophers
Five people, five forks, each needs two. If all take the left one first, all wait for ever: **deadlock**. The repair: everybody takes the fork with the **smaller number** first. Then no circle can form. In real life: always lock accounts in the order of their id.

## 6. At most three at a time
```python
gate = threading.Semaphore(3)
def call(url):
    with gate:
        return fetch(url)
```

## 7. Calculate once
Many threads ask for the same missing value. Only one should calculate it.
```python
def get(key):
    with lock:
        if key not in running:
            running[key] = executor.submit(load, key)
        job = running[key]
    return job.result()
```
The lock covers only the **looking**, not the loading. Otherwise one slow key blocks all others.

## 8. A thread pool that stops cleanly
Workers take jobs from the queue of problem 2. To stop, put one **end mark** per worker into it. Each worker that takes one ends. So all jobs before it are still done.

## Try them with tests
The same ideas, in JavaScript and with tests that run here: [mutex](/problems/co-mutex), [semaphore](/problems/co-semaphore), [bounded queue](/problems/co-bounded-queue), [in turns](/problems/co-in-turns), [readers and writers](/problems/co-rw-lock), [load once](/problems/co-single-flight), [barrier](/problems/co-barrier), [worker pool](/problems/co-worker-pool).

## How to talk about it
1. What is shared, and who changes it?
2. Which condition must always be true?
3. Where does somebody wait, and who wakes them?
4. In which order are locks taken?

**When you need none of this:** if nothing is shared. Give each thread its own data and join the results at the end, or send messages. This is faster and easier to check.

## Interview questions
**Why `while` around `wait()`?** Because the condition may be false again when the thread really runs: another one was faster, or it woke up without a reason, which the systems allow. So check again after every waking.

**What are the four conditions for a deadlock, and which one do you remove?** Mutual exclusion, holding while waiting, no taking away, and a circle. In practice you remove the circle with a fixed order of the locks. A time limit when locking helps to find mistakes.

**notify or notify_all?** `notify` wakes one. That is enough if any of the waiting threads can continue. If they wait for different things under the same condition, you may wake the wrong one, and nobody continues. Then use `notify_all`, or a separate condition for each, as in problem 2.

**How do you test concurrent code?** Ordinary tests rarely find anything. Repeat with many threads and random pauses, use tools such as the thread sanitizer or Go’s race detector, and keep the part under the lock so small that you can read it in one look.
