class Board {
  constructor(n) {
    this.n = n;
    this.cells = Array.from({ length: n }, () => Array(n).fill(0));
    this.rows = Array(n).fill(0);
    this.cols = Array(n).fill(0);
    this.down = this.up = 0;                  // the two diagonals
    this.left = n * n;                        // free places
  }

  put(r, c, sign) {                           // sign is +1 or -1
    if (this.cells[r]?.[c] !== 0) throw new Error("not possible");
    this.cells[r][c] = sign;
    this.left--;
    this.rows[r] += sign;
    this.cols[c] += sign;
    if (r === c) this.down += sign;
    if (r + c === this.n - 1) this.up += sign;
    const lines = [this.rows[r], this.cols[c], this.down, this.up];
    return lines.includes(this.n * sign);     // did this move win?
  }
}

class Game {
  constructor(n, first, second) {
    this.board = new Board(n);
    this.players = { 1: first, [-1]: second };
    this.sign = 1;
    this.over = false;
  }

  play(r, c) {
    if (this.over) return "The game is over";
    let won;
    try {
      won = this.board.put(r, c, this.sign);
    } catch {
      return "Not possible";
    }
    if (won) {
      this.over = true;
      return `${this.players[this.sign]} wins`;
    }
    if (this.board.left === 0) {
      this.over = true;
      return "A draw";
    }
    this.sign = -this.sign;
    return `${this.players[this.sign]} is next`;
  }
}

// try it
const g = new Game(3, "Ann", "Ben");
for (const [r, c] of [[0, 0], [0, 0], [1, 0], [1, 1], [2, 0], [2, 2], [0, 1]])
  console.log(g.play(r, c));
