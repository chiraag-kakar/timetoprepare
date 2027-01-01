from abc import ABC, abstractmethod

LINES = [(0, 1), (1, 0), (0, -1), (-1, 0)]
DIAGONALS = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
JUMPS = [(1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1)]

class Piece(ABC):
    def __init__(self, white): self.white = white

    @abstractmethod
    def reach(self, board, at): ...           # all places it can go to

class Slider(Piece):                          # goes on until something is there
    def reach(self, board, at):
        for dr, dc in self.WAYS:
            r, c = at[0] + dr, at[1] + dc
            while board.inside(r, c):
                other = board.at.get((r, c))
                if other is None or other.white != self.white:
                    yield r, c
                if other is not None:
                    break
                r, c = r + dr, c + dc

class Stepper(Piece):                         # one step, and done
    def reach(self, board, at):
        for dr, dc in self.WAYS:
            r, c = at[0] + dr, at[1] + dc
            other = board.at.get((r, c))
            if board.inside(r, c) and (other is None or other.white != self.white):
                yield r, c

class Rook(Slider): WAYS = LINES
class Bishop(Slider): WAYS = DIAGONALS
class Queen(Slider): WAYS = LINES + DIAGONALS
class Knight(Stepper): WAYS = JUMPS
class King(Stepper): WAYS = LINES + DIAGONALS

class Pawn(Piece):                            # walks straight, takes sideways
    def reach(self, board, at):
        r, c = at
        step, home = (1, 1) if self.white else (-1, 6)
        if board.inside(r + step, c) and (r + step, c) not in board.at:
            yield r + step, c
            if r == home and (r + 2 * step, c) not in board.at:
                yield r + 2 * step, c
        for side in (-1, 1):
            other = board.at.get((r + step, c + side))
            if other is not None and other.white != self.white:
                yield r + step, c + side

class Board:
    def __init__(self, pieces): self.at = dict(pieces)      # place -> piece

    def inside(self, r, c): return 0 <= r < 8 and 0 <= c < 8

    def king_in_danger(self, white):
        king = next(p for p, x in self.at.items() if isinstance(x, King) and x.white == white)
        return any(king in x.reach(self, p) for p, x in self.at.items() if x.white != white)

class Game:
    def __init__(self, board): self.board, self.white = board, True

    def move(self, a, b):
        at = self.board.at
        piece = at.get(a)
        if piece is None or piece.white != self.white:
            return "Not your piece"
        if b not in piece.reach(self.board, a):
            return "It cannot go there"
        taken = at.get(b)
        at[b] = at.pop(a)                     # try it
        if self.board.king_in_danger(self.white):
            at[a] = at.pop(b)                 # take it back
            if taken is not None:
                at[b] = taken
            return "Your king would be in danger"
        self.white = not self.white
        return "Taken" if taken is not None else "Fine"

# try it
g = Game(Board({(0, 4): King(True), (1, 4): Rook(True), (1, 0): Pawn(True),
                (7, 4): Rook(False), (7, 0): King(False)}))
print(g.move((7, 4), (6, 4)))
print(g.move((1, 4), (2, 5)))
print(g.move((1, 4), (1, 7)))
print(g.move((1, 0), (3, 0)))
print(g.move((7, 0), (7, 1)))
print(g.move((1, 4), (7, 4)))
