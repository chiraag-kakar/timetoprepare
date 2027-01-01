from abc import ABC, abstractmethod
from collections import deque
from threading import Lock

DEBUG, INFO, WARN, ERROR = range(4)
NAMES = ["DEBUG", "INFO", "WARN", "ERROR"]

class Format(ABC):
    @abstractmethod
    def line(self, level, text): ...

class Plain(Format):
    def line(self, level, text): return f"{NAMES[level]} {text}"

class Tagged(Format):
    def line(self, level, text): return f"level={NAMES[level].lower()} msg={text}"

class Sink(ABC):                              # one place to write to
    def __init__(self, level, form): self.level, self.form = level, form

    def take(self, level, text):
        if level >= self.level:
            self.write(self.form.line(level, text))

    @abstractmethod
    def write(self, line): ...

class Console(Sink):
    def write(self, line): print(line)

class Memory(Sink):                           # the last lines only
    def __init__(self, level, form, size):
        super().__init__(level, form)
        self.lines = deque(maxlen=size)

    def write(self, line): self.lines.append(line)

class Logger:
    def __init__(self, level, *sinks):
        self.level, self.sinks, self.lock = level, sinks, Lock()

    def log(self, level, text):
        if level < self.level:                # the cheapest check comes first
            return
        with self.lock:                       # lines never mix
            for sink in self.sinks:
                try:
                    sink.take(level, text)
                except Exception:             # one broken sink stops nobody
                    pass

    def debug(self, text): self.log(DEBUG, text)
    def info(self, text): self.log(INFO, text)
    def warn(self, text): self.log(WARN, text)
    def error(self, text): self.log(ERROR, text)

# try it
memory = Memory(INFO, Tagged(), 2)
log = Logger(INFO, Console(WARN, Plain()), memory)
log.debug("not even looked at")
log.info("start")
log.warn("slow")
log.error("broken")
print(*memory.lines, sep="\n")
