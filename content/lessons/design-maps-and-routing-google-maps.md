---
tags: ["tiles", "contraction hierarchies", "A*", "traffic"]
sources: [["Geisberger et al.: contraction hierarchies", "https://ae.iti.kit.edu/documents/research/route_planning/ch_diploma_thesis.pdf"], ["OSRM: open source routing machine", "https://github.com/Project-OSRM/osrm-backend"], ["OpenStreetMap: zoom levels", "https://wiki.openstreetmap.org/wiki/Zoom_levels"]]
---

**The question.** Three things in one: draw the map, find a way, and keep the arrival time correct while driving. It is really three systems. Say this first, and ask which one is most important. Here: the route.

## What we need
- The map appears at once when you move it.
- A route in less than 200 ms, also through half a continent.
- Traffic of the last few minutes is part of it.
- On the way: a better route if the traffic changes.

## The numbers
- The world has roughly 100 million crossings with more than 200 million pieces of road (an assumption for the calculation). 200 million · 50 bytes = **10 GB**. This fits into the memory of each server.
- Map pictures: at zoom level 21 there are 4²¹ = 4.4 trillion tiles. Nobody draws them all in advance. Most of them are sea.
- 50,000 routes per second. Dijkstra over 10 million crossings takes seconds. That would need tens of thousands of processors. **So the search needs preparation.**

## The design

```diagram
a (0,0) Phone
c (1,0) CDN
r (1,1) Routing
t (2,1) Times
p (1,2) Positions
m (2,0) Map data
a -> c
a -> r
a -> p
p -> t
t -> r
m -> c
m -> r
```

1. **Tiles.** The world is cut into squares. The app loads only the visible ones, as **vector data**: lines and names, and not pictures. The phone draws them. One file serves all colours and languages. They come from a CDN.
2. **Route.** The app sends start and goal. The service moves both to the nearest road.
3. The **routing servers** have the whole road network in memory, with shortcuts that were calculated in advance.
4. **Traffic** comes from phones that are driving. Every few minutes each piece of road gets a new time.
5. On the way, the app reports its position. The service compares and suggests another way if it saves more than a few minutes.

## The interface and the data

### The interface

```wrap
GET /tiles/{z}/{x}/{y}
POST /routes {from, to, mode, depart_at} → [{geometry, duration, steps}]
POST /trips/{id}/position {lat, lng, at} → {eta, better_route?}
```

### Data tables

```wrap
road(id, from_node, to_node, length, class, geometry)
shortcut(from_node, to_node, via)
speed(road_id, five_minute_slot) → seconds
```

## Going deeper
**From Dijkstra to milliseconds.** Three steps, and each can be explained with a picture:

- **Dijkstra** spreads in all directions like water. From Berlin to Rome it also visits Denmark.
- **A*** adds the straight distance to the goal and prefers the right direction. It visits perhaps a fifth.
- **Shortcuts** (contraction hierarchies): nobody drives through villages in the middle of a long journey. In advance, small roads are left out step by step and replaced by shortcuts: “from A to B over the small road: 7 minutes”. The search from both ends then only goes **up** to more important roads and looks at some hundred crossings in place of millions.

**But traffic changes the times.** Calculating all shortcuts again takes too long. The way out is to separate the **form** of the network from the **times**. The form is prepared once a day. New times are then filled in within seconds to minutes. The methods are called customizable contraction hierarchies and customizable route planning.

**Where does the traffic come from?** 100 phones drive over one piece of road in five minutes and report positions. The middle speed is the value. With fewer than about five phones, take the usual value for this hour. This also protects people: with one phone, you would publish the speed of one person.

**Arrival time.** The sum of the road pieces is the first guess. A model corrects it with the hour, the weather and the experience: how wrong were we on this road last Tuesday?

## When something fails
- **No traffic data**: use the usual times and say so.
- **No connection**: the phone keeps the route and the tiles along it. It can calculate simple changes itself.
- **A wrong map**: a closed bridge. Many phones turn around at the same place. This is a signal for people who check the map.
- **Everybody gets the same way around a traffic jam**: then there is a jam there, too. Divide the drivers among two or three ways that are almost equally fast.

## Common wrong answers
- Dijkstra on a graph database for each question.
- Storing all pairs of start and goal: 100 million squared.
- Map pictures for each zoom level, language and colour.

## Interview questions
**Why is A* not enough?** It looks in the right direction, but for long ways it still visits hundreds of thousands of crossings. That is fine for a game and too slow for 50,000 questions per second.

**How do you divide the road network among servers?** For one continent, not at all: 10 GB fit into memory, and copies of the same data share the questions. Dividing it would make each long route visit several machines. Different continents may have their own servers.

**How do you store which tiles belong to a place?** By zoom level, column and row. One level deeper, each tile has four children. So the address of a tile can be calculated, without any search.

**How do you know that your arrival times are good?** Compare the promise with the real time after each journey, separately for short and long ways and for rush hours. Look at the middle error and at the worst 5 %. Too optimistic is worse than too pessimistic, because people miss trains.

## What is expected at each level

**Mid.** Separates tiles, routing and traffic, and explains Dijkstra and A*.

**Senior.** Calculates that the network fits into memory, explains shortcuts and how traffic gets in without a full preparation.

**Architect.** Talks about feedback (everybody takes the same detour), privacy of movement data, and how the quality of arrival times is steered.
