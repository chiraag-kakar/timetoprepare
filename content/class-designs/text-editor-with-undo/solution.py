from abc import ABC, abstractmethod

class Text:
    def __init__(self): self.s = ""
    def insert(self, at, piece): self.s = self.s[:at] + piece + self.s[at:]
    def remove(self, at, n):                      # gives back what was there
        piece = self.s[at:at + n]
        self.s = self.s[:at] + self.s[at + n:]
        return piece

class Change(ABC):
    @abstractmethod
    def do(self, text): ...
    @abstractmethod
    def undo(self, text): ...

class Insert(Change):
    def __init__(self, at, piece): self.at, self.piece = at, piece
    def do(self, text): text.insert(self.at, self.piece)
    def undo(self, text): text.remove(self.at, len(self.piece))

class Delete(Change):
    def __init__(self, at, n): self.at, self.n, self.gone = at, n, ""
    def do(self, text): self.gone = text.remove(self.at, self.n)      # remember it
    def undo(self, text): text.insert(self.at, self.gone)

class Many(Change):                               # several changes, one undo
    def __init__(self, *changes): self.changes = changes
    def do(self, text):
        for c in self.changes: c.do(text)
    def undo(self, text):
        for c in reversed(self.changes): c.undo(text)

class Editor:
    def __init__(self): self.text, self.done, self.undone = Text(), [], []

    def run(self, change):
        change.do(self.text)
        self.done.append(change)
        self.undone.clear()                       # a new change ends the redo

    def undo(self):
        if self.done:
            change = self.done.pop()
            change.undo(self.text)
            self.undone.append(change)

    def redo(self):
        if self.undone:
            change = self.undone.pop()
            change.do(self.text)
            self.done.append(change)

# try it
e = Editor()
def show(): print(e.text.s or "(empty)")

e.run(Insert(0, "hello world")); show()
e.run(Delete(5, 6)); show()
e.undo(); show()
e.redo(); show()
e.run(Many(Delete(0, 1), Insert(0, "J"))); show()
e.undo(); show()
e.undo(); e.undo(); e.undo(); show()
e.redo(); show()
e.run(Insert(0, "> ")); e.redo(); show()
