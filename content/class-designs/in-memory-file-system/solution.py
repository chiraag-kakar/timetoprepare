from abc import ABC, abstractmethod

class Node(ABC):
    def __init__(self, name): self.name = name
    @abstractmethod
    def size(self): ...

class File(Node):
    def __init__(self, name, text):
        super().__init__(name)
        self.text = text
    def size(self): return len(self.text)

class Folder(Node):
    def __init__(self, name):
        super().__init__(name)
        self.children = {}
    def size(self):                           # it does not care what they are
        return sum(child.size() for child in self.children.values())

class FileSystem:
    def __init__(self): self.root = Folder("")

    def walk(self, path, create=False):       # the one place that follows a path
        node = self.root
        for name in filter(None, path.split("/")):
            if not isinstance(node, Folder):
                raise ValueError(f"{node.name} is a file")
            if name not in node.children:
                if not create:
                    raise ValueError(f"{name} is not there")
                node.children[name] = Folder(name)
            node = node.children[name]
        return node

    def parent(self, path, create=False):     # the folder around it, and the last name
        head, _, name = path.rstrip("/").rpartition("/")
        folder = self.walk(head, create)
        if not isinstance(folder, Folder):
            raise ValueError(f"{folder.name} is a file")
        return folder, name

    def write(self, path, text):
        folder, name = self.parent(path, create=True)
        if isinstance(folder.children.get(name), Folder):
            raise ValueError(f"{name} is a folder")
        folder.children[name] = File(name, text)

    def read(self, path):
        node = self.walk(path)
        if not isinstance(node, File):
            raise ValueError(f"{node.name} is a folder")
        return node.text

    def list(self, path):
        node = self.walk(path)
        return sorted(node.children) if isinstance(node, Folder) else [node.name]

    def size(self, path): return self.walk(path).size()

    def remove(self, path):
        folder, name = self.parent(path)
        if folder.children.pop(name, None) is None:
            raise ValueError(f"{name} is not there")

# try it
fs = FileSystem()
fs.write("/home/ann/notes", "milk, eggs")
fs.write("/home/ann/work/plan", "rest")
fs.write("/home/ben/song", "la la")
print(*fs.list("/home/ann"))
print(fs.read("/home/ann/notes"))
print(fs.size("/home/ann"), fs.size("/"))
fs.remove("/home/ann/work")
print(fs.size("/"))
for path in ("/home/ann/work/plan", "/home/ann/notes/x"):
    try:
        fs.read(path)
    except ValueError as e:
        print(e)
