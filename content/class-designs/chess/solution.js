const LINES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const DIAGONALS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];

class Piece {                                // reach(board, r, c): where can it go?
  constructor(white) { this.white = white; }
}

class Slider extends Piece {                 // goes on until something is there
  reach(board, r0, c0) {
    const out = [];
    for (const [dr, dc] of this.ways) {
      let r = r0 + dr, c = c0 + dc;
      while (board.inside(r, c)) {
        const other = board.get(r, c);
        if (other?.white !== this.white) out.push([r, c]);
        if (other) break;
        r += dr;
        c += dc;
      }
    }
    return out;
  }
}

class Stepper extends Piece {                // one step, and done
  reach(board, r, c) {
    return this.ways
      .map(([dr, dc]) => [r + dr, c + dc])
      .filter(([y, x]) => board.inside(y, x) && board.get(y, x)?.white !== this.white);
  }
}

class Rook extends Slider { ways = LINES; }
class Bishop extends Slider { ways = DIAGONALS; }
class Queen extends Slider { ways = [...LINES, ...DIAGONALS]; }
class Knight extends Stepper { ways = JUMPS; }
class King extends Stepper { ways = [...LINES, ...DIAGONALS]; }

class Pawn extends Piece {                   // walks straight, takes sideways
  reach(board, r, c) {
    const [step, home] = this.white ? [1, 1] : [-1, 6], out = [];
    if (board.inside(r + step, c) && !board.get(r + step, c)) {
      out.push([r + step, c]);
      if (r === home && !board.get(r + 2 * step, c)) out.push([r + 2 * step, c]);
    }
    for (const side of [-1, 1]) {
      const other = board.get(r + step, c + side);
      if (other && other.white !== this.white) out.push([r + step, c + side]);
    }
    return out;
  }
}

class Board {
  constructor(pieces) {                      // "row,column" -> piece
    this.at = new Map(pieces.map(([r, c, p]) => [r + "," + c, p]));
  }
  get(r, c) { return this.at.get(r + "," + c); }
  put(r, c, p) { p ? this.at.set(r + "," + c, p) : this.at.delete(r + "," + c); }
  inside(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }

  reaches(r, c, y, x) {
    return this.get(r, c).reach(this, r, c).some(([a, b]) => a === y && b === x);
  }

  kingInDanger(white) {
    const all = [...this.at].map(([k, p]) => [...k.split(",").map(Number), p]);
    const [y, x] = all.find(([, , p]) => p instanceof King && p.white === white);
    return all.some(([r, c, p]) => p.white !== white && this.reaches(r, c, y, x));
  }
}

class Game {
  constructor(board) {
    this.board = board;
    this.white = true;
  }

  move([r, c], [y, x]) {
    const b = this.board, piece = b.get(r, c);
    if (piece?.white !== this.white) return "Not your piece";
    if (!b.reaches(r, c, y, x)) return "It cannot go there";
    const taken = b.get(y, x);
    b.put(y, x, piece);                      // try it
    b.put(r, c, null);
    if (b.kingInDanger(this.white)) {
      b.put(r, c, piece);                    // take it back
      b.put(y, x, taken);
      return "Your king would be in danger";
    }
    this.white = !this.white;
    return taken ? "Taken" : "Fine";
  }
}

// try it
const g = new Game(new Board([
  [0, 4, new King(true)], [1, 4, new Rook(true)], [1, 0, new Pawn(true)],
  [7, 4, new Rook(false)], [7, 0, new King(false)],
]));
console.log(g.move([7, 4], [6, 4]));
console.log(g.move([1, 4], [2, 5]));
console.log(g.move([1, 4], [1, 7]));
console.log(g.move([1, 0], [3, 0]));
console.log(g.move([7, 0], [7, 1]));
console.log(g.move([1, 4], [7, 4]));
