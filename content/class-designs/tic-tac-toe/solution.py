class Board:
    def __init__(self, n):
        self.n = n
        self.cells = [[0] * n for _ in range(n)]
        self.rows, self.cols = [0] * n, [0] * n
        self.down = self.up = 0               # the two diagonals
        self.left = n * n                     # free places

    def put(self, r, c, sign):                # sign is +1 or -1
        if not (0 <= r < self.n and 0 <= c < self.n) or self.cells[r][c]:
            raise ValueError("not possible")
        self.cells[r][c] = sign
        self.left -= 1
        self.rows[r] += sign
        self.cols[c] += sign
        if r == c:
            self.down += sign
        if r + c == self.n - 1:
            self.up += sign
        lines = (self.rows[r], self.cols[c], self.down, self.up)
        return self.n * sign in lines         # did this move win?

class Game:
    def __init__(self, n, first, second):
        self.board = Board(n)
        self.players = {1: first, -1: second}
        self.sign = 1
        self.over = False

    def play(self, r, c):
        if self.over:
            return "The game is over"
        try:
            won = self.board.put(r, c, self.sign)
        except ValueError:
            return "Not possible"
        name = self.players[self.sign]
        if won:
            self.over = True
            return f"{name} wins"
        if self.board.left == 0:
            self.over = True
            return "A draw"
        self.sign = -self.sign
        return f"{self.players[self.sign]} is next"

# try it
g = Game(3, "Ann", "Ben")
for r, c in [(0, 0), (0, 0), (1, 0), (1, 1), (2, 0), (2, 2), (0, 1)]:
    print(g.play(r, c))
