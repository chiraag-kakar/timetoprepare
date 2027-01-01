---
tags: ["geohash", "quadtree", "geospatial index", "cell"]
sources: [["Redis: geospatial index", "https://redis.io/docs/latest/develop/data-types/geospatial/"], ["H3: hexagonal index", "https://github.com/uber/h3"]]
---

**The question.** Design a service that shows places near a user, within a radius, with filters and ratings. There are 200 million places, 100 million daily users with 5 searches each, and answers in under 200 ms.

## What we need
- Search: position, radius, filter ("Italian, open now").
- Sort by a mixture of distance and quality.
- Show details of a place.
- Owners change their data now and then.

## The numbers
- 500 million searches a day = **5,800 per second**, 15,000 at peak.
- 200 million places · 1 KB = 200 GB of details.
- The search index only needs number, position and a few properties: 30 bytes · 200 million = **6 GB**. This fits into memory.

Reading dominates completely, and places hardly move. So we can prepare a lot.

## The basic idea
Measuring the distance to all 200 million places would be too slow. So we cover the map with a grid, like the squares on a city map. For each square there is a list of the places in it. We search only in our own square and its neighbours.

## The design

```diagram
u (0,0) User
s (1,0) Search
i (2,0) Geo index
d (2,1) Details
w (0,1) Places
q (1,1) Changes
p (1,2) Database
u -> s
s -> i
s -> d
w -> p
w -> q
q -> i
d -> p
```

1. The app sends position, radius and filters.
2. The search service calculates which cells cover the circle.
3. It gets the lists of these cells from memory. That is perhaps 500 places.
4. It calculates the real distance, removes those outside, and applies the filters.
5. It calculates a score from distance, rating and number of ratings, and takes the best 20.
6. It loads the details of these 20 from a cache.

**Changes** go to the main database first. From there, they reach the index through a stream. The index is only a copy and can be built again at any time.


## The interface and the data

### The interface

```wrap
GET /places?lat&lng&radius&kind&open_now&cursor
GET /places/{id}
PUT /places/{id}
POST /places/{id}/reviews
```

### Data tables

```wrap
place(id PK, name, kind, lat, lng, cell_id, hours, rating_sum, rating_count, updated_at)
index: cell_id → [place_id, lat, lng, kind, score]
review(place_id, user_id, stars, text), unique (place_id, user_id)
```

## Going deeper
**Ranking.** "4.9 stars with 3 ratings" is not better than "4.6 with 2,000". So mix in the average of all places for those with few ratings. For distance: the difference between 100 and 300 metres matters more than between 5.1 and 5.3 km.

**"Open now".** Store the opening hours in local time with the time zone, and calculate when searching. Think of bars that are open past midnight, and of holidays.

**Cache by cell.** Do not use the exact position as the key, because everybody has a different one. Round to the cell. Then many people share an answer.

## When something fails
- **An index server fails**: several have the same copy.
- **The index is behind**: harmless for a new phone number. "Permanently closed" goes through a fast lane.

## Common wrong answers
- Calculating the distance to all places.
- Searching only the own cell. The best restaurant is across the street, in the next one.
- Forgetting that a city centre has a thousand times as many places per cell as a village.

## Interview questions
**Geohash, quadtree or R-tree: which one, and why?** **Geohash**: a position becomes a short text, and nearby places usually have the same beginning. It can be used with any database or Redis. The cells have a fixed size. **Quadtree**: divides a cell only when there are too many places in it. Good for very uneven distribution, but it lives in your own memory. **R-tree** (PostGIS): also handles areas and roads, comes with the database. My choice: PostGIS up to a few thousand searches per second. For our size, cells in memory.

**A user stands on the border of a cell. What do they miss?** The café 20 metres away, but in the neighbouring cell. So always search the eight neighbouring cells too, and check the real distance afterwards.

**Manhattan has ten thousand places in one cell. What now?** Use smaller cells there. Or keep the list of each cell sorted by quality and look only at the first 500, because nobody needs number 9,000. Divide popular cells among more servers.

**How fast must a new restaurant appear?** Ask the business. For most things, one minute is fine. The owner should see their own change **immediately**, so show it to them from the main database.

## What is expected at each level

**Mid.** Picks geohash or a quadtree and explains neighbours and the second distance check.

**Senior.** Adds adaptive cells, two-step ranking, caching by cell and the update stream.

**Architect.** Separates the derived index from the truth, plans regions by geography, and names what quality of results is worth in money.
