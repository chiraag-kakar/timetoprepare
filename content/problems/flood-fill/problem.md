## The problem

A picture is a grid of numbers, and each number is a colour. You get a cell `(sr, sc)` and a new `color`.

Give this cell the new colour. Also give it to every cell with the same old colour that is connected to it, up, down, left or right. Return the picture.

## Examples

### Example 1

[[example 1]]

The five other 1s that are connected to the middle change. The 1 in the corner is only connected diagonally.

### Example 2

[[example 2]]

The old and the new colour are the same. Nothing changes.

## Limits

- 1 ≤ rows, columns ≤ 50

[[try-first]]

## Understand it first

Spill water on the cell. It flows to each neighbour of the same colour, and from there on. You need two things: a list of cells from which the water still has to flow, and a way to see where it has been. The new colour itself is that mark.

## The limit that decides

Only 2,500 cells. Recursion is fine here. On a photo with 10 million pixels, recursion would break the call stack. Use the list.

## Start simple: brute force

[[cost O((m·n)²) | O(1)]]

Walk over the whole picture. Mark each fitting cell that has a marked neighbour. Repeat until nothing changes. A winding shape needs many rounds.

```js
function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image;
  const mark = image.map(row => row.map(() => false));
  mark[sr][sc] = true;
  for (let changed = true; changed; ) {
    changed = false;
    image.forEach((row, r) => row.forEach((v, c) => {
      if (v !== old || mark[r][c]) return;
      if (mark[r - 1]?.[c] || mark[r + 1]?.[c] || mark[r][c - 1] || mark[r][c + 1]) mark[r][c] = changed = true;
    }));
  }
  return image.map((row, r) => row.map((v, c) => mark[r][c] ? color : v));
}
```

```py
def floodFill(image, sr, sc, color):
    old, group, size = image[sr][sc], {(sr, sc)}, 0
    while len(group) != size:
        size = len(group)
        for r in range(len(image)):
            for c in range(len(image[0])):
                if image[r][c] == old and {(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)} & group:
                    group.add((r, c))
    return [[color if (r, c) in group else v for c, v in enumerate(row)] for r, row in enumerate(image)]
```

## The best way: the key idea

[[cost O(m · n) | O(m · n)]]

Keep a list of open cells. Take one out, look at its four neighbours, colour the fitting ones, and put them on the list. Colour a cell **when you add it**, so that it is never added twice.

## The solution, step by step

1. Remember the old colour. If it equals the new one, return at once.
1. Colour the first cell and put it on the list.
1. Take a cell. Each neighbour with the old colour gets the new colour and goes on the list.
1. Stop when the list is empty.

## The full code

```js
function floodFill(image, sr, sc, color) {
  const old = image[sr][sc];
  if (old === color) return image; // nothing to do, and it would never end
  const todo = [[sr, sc]];
  image[sr][sc] = color;
  while (todo.length) {
    const [r, c] = todo.pop();
    for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]])
      if (image[y]?.[x] === old) {
        image[y][x] = color;
        todo.push([y, x]);
      }
  }
  return image;
}
```

```py
def floodFill(image, sr, sc, color):
    old = image[sr][sc]
    if old == color:
        return image  # nothing to do, and it would never end
    todo = [(sr, sc)]
    image[sr][sc] = color
    while todo:
        r, c = todo.pop()
        for y, x in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)):
            if 0 <= y < len(image) and 0 <= x < len(image[0]) and image[y][x] == old:
                image[y][x] = color
                todo.append((y, x))
    return image
```

```cpp
vector<vector<int>> floodFill(vector<vector<int>>& image, int sr, int sc, int color) {
    int old = image[sr][sc], m = image.size(), n = image[0].size();
    if (old == color) return image; // nothing to do, and it would never end
    vector<pair<int, int>> todo = {{sr, sc}};
    image[sr][sc] = color;
    while (!todo.empty()) {
        auto [r, c] = todo.back();
        todo.pop_back();
        for (auto [y, x] : {pair{r - 1, c}, pair{r + 1, c}, pair{r, c - 1}, pair{r, c + 1}})
            if (y >= 0 && y < m && x >= 0 && x < n && image[y][x] == old) {
                image[y][x] = color;
                todo.push_back({y, x});
            }
    }
    return image;
}
```

## Walk through an example

Take the first picture, start (1, 1), colour 2.
1. (1, 1) becomes 2. Neighbours with a 1: (0, 1) and (1, 0).
1. From these: (0, 0), (0, 2), (2, 0).
1. (2, 2) is a 1, but its neighbours are 0. It is never reached.

## Why it works, and what it costs

Each cell goes on the list at most once and looks at four neighbours: O(m · n).

## What stays true at every step

Every cell on the list already has the new colour. So no cell is added twice.

## Common mistakes

- Forgetting the check for equal colours. With recursion this never ends.
- Counting diagonal neighbours.
- Reading outside of the grid.

## An input that breaks a tempting shortcut

`image = [[0, 0]]`, start (0, 0), `color = 0`. Without the check for equal colours, the two cells add each other forever. The right answer is the **unchanged picture**.

## What the interviewer asks next

- **Similar colours instead of equal ones?** Compare with the **first** colour and allow a difference. Then you need your own marks.
- **Would a queue change the result?** No. It only changes the order.

## Remember this

Colour it when you add it, not when you take it out.

## Similar problems to practise

- [Number of Islands](/problems/number-of-islands) (medium). Start the filling at every new piece of land.
- [Max Area of Island](/problems/max-area-of-island) (medium). Count while you fill.
- [Surrounded Regions](/problems/surrounded-regions) (medium). Fill from the border.
