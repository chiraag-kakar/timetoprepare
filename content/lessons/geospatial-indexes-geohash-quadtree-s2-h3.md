---
tags: ["geohash", "quadtree", "S2", "H3", "R-tree", "space-filling curve"]
sources: [["Redis: geospatial index", "https://redis.io/docs/latest/develop/data-types/geospatial/"], ["H3: hexagonal index", "https://github.com/uber/h3"]]
---

"Which drivers are near me?" is a question with two values: latitude and longitude. A normal index, however, sorts by **one** value. The solution is to turn a place into a single key, so that places near each other usually get similar keys.

## Geohash
Divide the world in half: west or east? This is the first bit. Then south or north: the second bit. Continue like this, and you get smaller and smaller rectangles. The bits are written as letters. The longer the text, the smaller the rectangle: 5 characters are about 5 km, 6 about 1 km, and 7 about 150 m.

Places in the same rectangle begin with the same characters. So a normal index can find them.

## Other methods
- **Quadtree**: divides an area into four parts only where there is a lot. Fine in the city, coarse on the sea.
- **H3** (by Uber): hexagons. All six neighbours are equally far away, which is good for demand and prices.
- **S2** (by Google): divides the globe very evenly, and is good for areas of any shape.
- **R-tree** (in PostGIS): for roads and areas, not only for points.

## "Within 3 km", calculated
Geohash with 6 characters: a cell is about 1.2 km · 0.6 km (at the equator). With 5 characters: 4.9 km · 4.9 km.

For a radius of 3 km, take 5 characters and **nine** cells: your own and its eight neighbours. That is 14.7 · 14.7 = 216 km² at the equator. Further north the cells become narrower: in Berlin only 3 km, so that nine are just enough. The circle has only 28 km². So on average 87% of the candidates are thrown away after calculating the exact distance. This is all right: 200 drivers in the cells, 26 remain.

**The border that hides somebody.** Ann stands 20 metres from the edge of her cell. A driver stands 40 metres away, but in the next one. Their geohashes can be completely different, `u33dc` and `u33d9`, or in the worst case even begin differently. Without the neighbours, she sees a driver who is 2 km away and not this one.

**A million drivers, every 4 seconds**: 250,000 changes per second. Do not write them into a database with an index on the place. Keep them in memory, `cell → set of drivers`. Most drivers stay in the same cell for several messages, so only the exact position changes and not the set. After 30 seconds without a message, somebody is removed, otherwise you offer drivers who have long been at home.

And the shortest distance is not the shortest time: the driver on the other side of the river needs 15 minutes.

## Interview questions
**Find all drivers within 3 km, among a million that move every 4 seconds.** This is 250,000 changes per second, too many for a normal database. Keep the positions in memory, sorted by cells of about the size of the search radius. If a driver moves within a cell, only their point changes. For the search: take your own cell and its **eight neighbours**, collect all drivers in them, calculate the real distance, throw away those that are too far, and sort. Divide the cells among several servers.

```
near(p, r):
  cells = cover(p, r)            # own cell and neighbours
  c = union(store[x] for x in cells)
  return [d for d in c if haversine(p, d) <= r], nearest first
```

**Two places are 50 metres apart and have no common beginning in their geohash. Why?** Because a large border runs between them, for example the line of the first division. One is just west and the other just east of it. So always look into the neighbouring cells too.

**Geohash, quadtree or H3: which one for what?** Geohash if you want to use a normal database or Redis: simple and widespread. Quadtree in memory with very uneven distribution. H3 for analyses and movements, because all neighbours are equally far away.

**How large should the cells be?** About as large as the search radius. Then nine cells are enough. If they are much smaller, you have to ask hundreds. If they are much larger, you calculate the distance to half the city.

**Is the straight distance enough?** For a first selection, yes. For the last few candidates, ask for the real driving time. A river can lie between them.
