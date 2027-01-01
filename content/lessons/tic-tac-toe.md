---
tags: ["O(1) win check", "separation of concerns"]
sources: [["Java design patterns: command", "https://java-design-patterns.com/patterns/command/"]]
---

**The question.** Design tic-tac-toe for an n × n board and two players. After each move, say immediately whether somebody has won. Can you do this in O(1) for each move?

## Requirements
- Two players take turns.
- A complete row, column or diagonal wins.
- Refuse wrong moves: field occupied, outside the board, game over.
- Recognise a draw.

## The classes
- **Board**: knows the fields and the counters. Can do `put(row, col, sign)`.
- **Game**: knows the board, whose turn it is, and the result. Can do `play(row, col)`.
- **Player** (interface): only necessary if a computer should also play.

```classes
G (0,0) Game
B (1,0) Board
P (0,1) Player
H (0,2) Human
C (1,2) Computer
G has B
G has P
H is P
C is P
```

## How we get there
**First idea**: check all rows, columns and diagonals after each move. That is n² fields.

**Second idea**: only the row, the column and perhaps two diagonals of the new move can have changed. That is about 4n fields.

**Third idea**: do not look, but **count**. For each line there is a number. Player X adds 1, player O subtracts 1. If a number reaches +n, the whole line belongs to X. If it reaches −n, to O. Each move changes at most four numbers, no matter how large the board is.

## The complete code
[[class-design]]

## Walk through an example
3 × 3. X plays (0,0): row 0 = 1, column 0 = 1, diagonal = 1. O plays (1,0): row 1 = −1, column 0 = 0. X plays (0,1): row 0 = 2, column 1 = 1. O plays (1,1): row 1 = −2, column 1 = 0, main diagonal 0, other diagonal −1. X plays (0,2): row 0 = **3** = n. X has won, and we looked at only a few numbers.

Why can column 0 no longer be won? It contains +1 and −1. It can never reach 3 or −3 again.

## What typically breaks, and a test for it
The counter for the diagonal is only updated for the middle, or the second diagonal is forgotten (`row + col === n - 1`). The usual tests with a row on top do not notice it. So test all 8 ways to win on a 3 · 3 board, for both players. And one more: a move that wins **and** fills the board at the same time. If you first check for a draw, you report a draw. And after the game is over, `play` must refuse further moves.

## Interview questions
**Detect a win in O(1) for each move.** With the counters, as above. The field (row, col) lies on the main diagonal if `row == col`, and on the other if `row + col == n - 1`. Memory: 2n + 2 numbers.

**How do you recognise a draw?** Count the moves. If n · n have been made and nobody has won, it is a draw.

**Add undo.** Store the moves in a stack. Undoing means: empty the field and add the opposite number to the same counters.

**Four in a row on a large board?** The counters no longer help, because the winning line is shorter than the board. Look from the new stone in each of the four directions to both sides and count equal ones. That is a fixed number of steps.

**A computer that never loses?** Try out every move, assume that the other player answers in the best way, and choose the best result. This is called **minimax** and is a recursion. For 3 × 3 it is immediately finished.

## The same question at large scale
One million people play against each other online.

```diagram
a (0,0) Ann
b (0,2) Ben
w (1,1) Gateways
m (1,0) Matching
g (2,1) Games
l (3,1) Moves
r (2,2) Ranking
a -> w
b -> w
w -> m
w -> g
g -> l
g -> r
```

- **Finding an opponent**: search for somebody of similar strength. With each second, widen the range.
- **Server decides**: the page only shows the board. The server checks every move, otherwise people would cheat.
- **Each game lives on one server.** Each move is first stored, then shown. If the server crashes, another one plays back the moves.
- If somebody disappears, wait 60 seconds. Then the other one wins.
