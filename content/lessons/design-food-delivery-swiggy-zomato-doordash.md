---
tags: ["order state machine", "dispatch", "geospatial", "ETA"]
sources: [["H3: hexagonal index", "https://github.com/uber/h3"]]
---

**The question.** Design food delivery for 50 cities: find restaurants, order, pay, assign a courier, and track them live. There are 2 million orders a day, most of them within three hours, and 300,000 couriers.

## What we need
Three groups depend on each other: customer, kitchen and courier. All three wait for the others.

- Search nearby, order, pay.
- The kitchen confirms and cooks.
- A courier picks up at the right time.
- The customer sees where the food is and when it will arrive.

## The numbers
- 70% of 2 million in 3 hours = **130 orders per second**. This is little.
- 300,000 couriers, a position every 5 seconds = **60,000 per second**. This is a lot, but unimportant.
- Browsing menus: about 30,000 per second. A cache is enough.

## The design

```diagram
c (0,0) Customer
s (1,0) Search
o (1,1) Orders
k (0,2) Kitchen
d (2,1) Dispatch
l (2,2) Places
r (3,1) Courier
c -> s
c -> o
k -> o
o -> d
d -> r
r -> l
l -> d
```

**Ordering**
1. The customer searches. The search service shows restaurants that deliver to them.
2. The order is created with the state "waiting for payment". The amount is **reserved** on the card, not yet charged.
3. The kitchen gets it on its tablet and has to confirm within 3 minutes.
4. Confirmed: the state is "being cooked", and the planning looks for a courier.
5. Picked up, delivered. Only now is the money charged and divided among the three.

An order is a chain of states with fixed rules about which one may follow which. Each city works independently.

**Positions** go only into fast memory and to the customer who is waiting for them.


## The interface and the data

### The interface

```wrap
GET /restaurants?lat&lng
POST /orders {cart, address, key}
PUT /orders/{id}/state {from, to}
stream /orders/{id}/track
POST /offers/{id}/accept
```

### Data tables

```wrap
order(id, city, customer, restaurant, courier, state, items JSON, total, eta, created_at)
order_event(order_id, seq, from, to, by, at)
courier_pos(cell, courier_id, lat, lng, at)
offer(id, order_id, courier_id, expires_at, state)
```

## Going deeper
**Assigning well.** Taking the nearest courier for each order individually is quick but poor. Better: collect all orders and free couriers in an area for a few seconds, and find the best overall solution. Two orders from the same restaurant in the same direction go with one courier.

## A failure, step by step
Friday, 20:00, it begins to rain. Orders double in ten minutes, and a third of the couriers go home.

1. The system continues to promise 35 minutes, because this was the average of the last hour.
2. Food is ready and waits for 25 minutes. It gets cold, and customers call.
3. Couriers wait in front of overloaded restaurants and refuse further orders.

What has to happen by itself: the estimate reacts to the **length of the queue** now and not to the past. The radius becomes smaller (4 km, not 8), which gives each courier more trips per hour. Very busy restaurants are paused for new orders. And honest beats optimistic: "70 minutes" loses some orders, a broken promise loses customers.

## Interview questions
**When do you assign the courier: at the order, or when the food is ready?** Neither. At the order: they stand around for 20 minutes. When it is ready: the food gets cold. Estimate the cooking time and choose the time so that they arrive about one minute before it is finished. Example: 18 minutes of cooking, 7 minutes to get there. So search after about 10 minutes, because finding somebody also takes a minute.

**How do you compute an arrival time that people trust?** Add up parts: confirming + cooking + handing over + driving + finding the door. For each part, a model learns from the past: this restaurant, this dish, this hour, this weather. Show a **range**, such as "35 to 45 minutes", and be a little pessimistic. Coming early makes people happy, coming late makes them angry. Recalculate at each step.

**The restaurant accepts and then has no rice left.** The kitchen marks "rice sold out", and it disappears from the menu immediately. For the running order, the app asks the customer: "Noodles instead, or without, or cancel?" If there is no answer within 3 minutes, use the choice they made when ordering. The amount is adjusted, and this is why we have only reserved so far. If a restaurant does this often, it is shown further down.

**It rains, and orders double while couriers go home.** Do not promise what is impossible. In this order: 1. Show longer times. 2. Higher pay for couriers and a higher fee. 3. Make the delivery area smaller. 4. Combine more orders. 5. Accept no new orders for a while. An honest "not possible at the moment" is better than cold food after two hours.

**What if no courier accepts?** After 20 seconds, ask the next. After several refusals, raise the pay. If nobody is found after a certain time, tell the customer honestly and offer a refund.

## What is expected at each level

**Mid.** Has orders, restaurants, couriers and live tracking with states.

**Senior.** Explains timing of dispatch, batch matching, arrival times and guarded state changes.

**Architect.** Sees a market with three sides: balance, incentives, surge, one cell for each city, and what an experiment on dispatch may cost.
