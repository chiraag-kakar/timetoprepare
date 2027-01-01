---
tags: ["polymorphism", "inheritance", "move validation"]
sources: [["Java design patterns: command", "https://java-design-patterns.com/patterns/command/"], ["Java design patterns: template method", "https://java-design-patterns.com/patterns/template-method/"]]
---

**The question.** Design a chess game for two players. All pieces move correctly, the players take turns, and no move may leave your own king under attack. How do you add a new piece?

## Requirements
- An 8 × 8 board with all pieces.
- `move(from, to)` checks whether it is allowed.
- Recognise check and checkmate.
- We leave out castling, en passant and promotion at first, and say so.

## The classes
- **Piece** (abstract): knows its colour. `reach(board, place)` returns all fields it can reach.
- **Slider**: rook, bishop and queen. They slide until something is in the way.
- **Stepper**: knight and king. They make exactly one step.
- **Pawn**: moves straight but captures diagonally, so it needs its own class.
- **Board**: which piece is where? Is a field attacked?
- **Game**: whose turn is it, and is the move legal?

```classes
G (0,0) Game
B (1,0) Board
P (1,1) Piece
S (0,2) Slider
T (1,2) Stepper
W (2,2) Pawn
G has B
B has P
S is P
T is P
W is P
```

## How we get there
A long function "if rook... otherwise if bishop..." becomes 300 lines, and every repair breaks something else. If each piece knows its **own** way of moving, the board does not need to know what kind of piece it is. This is **polymorphism**.

Then you notice: rook, bishop and queen do the same thing, only with different directions. So **one** class with a list of directions is enough.

## The complete code
[[class-design]]

## Walk through an example
White wants to move the rook from a1 to a5. 1. Is there a piece on a1, and is it white? Yes. 2. The rook slides up: a2 free, a3 free, a4 a black pawn, which it may capture, and it stops there. So a5 is not in the list. Refused. Then the move a1 to a4: it is in the list. 3. The game **tries** it out and looks whether the white king is now attacked. If not, the move stands. If yes, it is taken back.

## What typically breaks, and a test for it
You check whether a piece may move there, but not whether your own king is **then** attacked. The pinned bishop moves away, and the king is taken. So make the move, look whether the king is attacked, and take it back if so. The most frequent error in taking back: a captured piece does not return, or "has already moved" stays set, and castling is no longer possible. A good test: carry out all permitted moves and take them back, and compare the board with a copy. From the starting position there are 20 moves, after two half-moves 400, after three 8,902.

## Interview questions
**How do you add a new piece?** Write a new class or, if it slides or steps, just give a new list of directions. The archbishop, for example, combines bishop and knight: it asks both and joins the fields. Neither `Board` nor `Game` changes. This is the open/closed principle in practice.

**Why is the king's safety not in the pieces?** Because it does not belong to any one piece. It is a rule about the entire position. The pieces know how they **move**, and the game knows what is **permitted**.

**How do you recognise checkmate?** The king is attacked, and no move of any own piece changes this. Simply try all of them. There are rarely more than 40.

**Castling and en passant?** They depend on earlier moves: has the king ever moved? So store the history. Make each move an object with `do` and `undo` (command pattern). Special moves are then classes of their own.

## The same question at large scale
A chess website with 10 million games a day, live clocks and spectators.

```diagram
a (0,1) Players
w (1,1) Gateways
g (2,1) Games
s (3,1) Store
v (2,0) Watching
u (1,0) Viewers
e (3,2) Engine
a -> w
w -> g
g -> s
g -> v
v -> u
s -> e
```

- 800 million moves a day are about 9,000 per second. Each is tiny.
- **One server is responsible for each game**, including the clock. It measures the players' delay and gives a small part of it back.
- **Spectators** get the moves through their own distribution servers. So 100,000 viewers never disturb the two players.
- Completed games are stored as text, about 200 bytes. Suspicion of computer help is checked **afterwards**.
