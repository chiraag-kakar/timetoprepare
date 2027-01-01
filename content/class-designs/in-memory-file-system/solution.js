class File {                                  // a node: name and size()
  constructor(name, text) { Object.assign(this, { name, text }); }
  size() { return this.text.length; }
}

class Folder {
  constructor(name) { Object.assign(this, { name, children: new Map() }); }
  size() {                                    // it does not care what they are
    let sum = 0;
    for (const child of this.children.values()) sum += child.size();
    return sum;
  }
}

class FileSystem {
  root = new Folder("");

  walk(path, create = false) {                // the one place that follows a path
    let node = this.root;
    for (const name of path.split("/").filter(Boolean)) {
      if (!(node instanceof Folder)) throw new Error(`${node.name} is a file`);
      if (!node.children.has(name)) {
        if (!create) throw new Error(`${name} is not there`);
        node.children.set(name, new Folder(name));
      }
      node = node.children.get(name);
    }
    return node;
  }

  parent(path, create = false) {              // the folder around it, and the last name
    const parts = path.split("/").filter(Boolean), name = parts.pop();
    const folder = this.walk(parts.join("/"), create);
    if (!(folder instanceof Folder)) throw new Error(`${folder.name} is a file`);
    return [folder, name];
  }

  write(path, text) {
    const [folder, name] = this.parent(path, true);
    if (folder.children.get(name) instanceof Folder) throw new Error(`${name} is a folder`);
    folder.children.set(name, new File(name, text));
  }

  read(path) {
    const node = this.walk(path);
    if (!(node instanceof File)) throw new Error(`${node.name} is a folder`);
    return node.text;
  }

  list(path) {
    const node = this.walk(path);
    return node instanceof Folder ? [...node.children.keys()].sort() : [node.name];
  }

  size(path) { return this.walk(path).size(); }

  remove(path) {
    const [folder, name] = this.parent(path);
    if (!folder.children.delete(name)) throw new Error(`${name} is not there`);
  }
}

// try it
const fs = new FileSystem();
fs.write("/home/ann/notes", "milk, eggs");
fs.write("/home/ann/work/plan", "rest");
fs.write("/home/ben/song", "la la");
console.log(fs.list("/home/ann").join(" "));
console.log(fs.read("/home/ann/notes"));
console.log(fs.size("/home/ann"), fs.size("/"));
fs.remove("/home/ann/work");
console.log(fs.size("/"));
for (const path of ["/home/ann/work/plan", "/home/ann/notes/x"]) {
  try {
    fs.read(path);
  } catch (e) {
    console.log(e.message);
  }
}
