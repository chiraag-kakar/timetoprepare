class Text {
  s = "";
  insert(at, piece) { this.s = this.s.slice(0, at) + piece + this.s.slice(at); }
  remove(at, n) {                                 // gives back what was there
    const piece = this.s.slice(at, at + n);
    this.s = this.s.slice(0, at) + this.s.slice(at + n);
    return piece;
  }
}

class Insert {                                    // a change: do(text), undo(text)
  constructor(at, piece) { Object.assign(this, { at, piece }); }
  do(text) { text.insert(this.at, this.piece); }
  undo(text) { text.remove(this.at, this.piece.length); }
}

class Delete {
  constructor(at, n) { Object.assign(this, { at, n, gone: "" }); }
  do(text) { this.gone = text.remove(this.at, this.n); }              // remember it
  undo(text) { text.insert(this.at, this.gone); }
}

class Many {                                      // several changes, one undo
  constructor(...changes) { this.changes = changes; }
  do(text) { for (const c of this.changes) c.do(text); }
  undo(text) { for (const c of [...this.changes].reverse()) c.undo(text); }
}

class Editor {
  text = new Text();
  done = [];
  undone = [];

  run(change) {
    change.do(this.text);
    this.done.push(change);
    this.undone = [];                             // a new change ends the redo
  }

  undo() {
    const change = this.done.pop();
    if (!change) return;
    change.undo(this.text);
    this.undone.push(change);
  }

  redo() {
    const change = this.undone.pop();
    if (!change) return;
    change.do(this.text);
    this.done.push(change);
  }
}

// try it
const e = new Editor();
const show = () => console.log(e.text.s || "(empty)");

e.run(new Insert(0, "hello world")); show();
e.run(new Delete(5, 6)); show();
e.undo(); show();
e.redo(); show();
e.run(new Many(new Delete(0, 1), new Insert(0, "J"))); show();
e.undo(); show();
e.undo(); e.undo(); e.undo(); show();
e.redo(); show();
e.run(new Insert(0, "> ")); e.redo(); show();
