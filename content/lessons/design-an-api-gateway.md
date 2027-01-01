---
tags: ["authentication", "routing", "rate limit", "control plane", "data plane"]
sources: [["Azure Architecture Center: gateway routing", "https://learn.microsoft.com/en-us/azure/architecture/patterns/gateway-routing"], ["Envoy: architecture", "https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/arch_overview"]]
---

**The question.** Design the gateway for a company with 500 services and clients on mobile, on the web and at partners. It handles 300,000 requests a second, may add at most 5 ms, and teams change their routes themselves.

## What a gateway is
Think of the reception in a large building. Everybody goes through it. It checks identity cards, says which floor to go to, and does not let in too many people at once. But it does not do the work of the departments.

Without a gateway, each of the 500 teams would have to build login, limits and logging itself, each slightly differently.

## The numbers
300,000 per second. One processor core manages about 10,000 simple requests: 30 cores, with reserve about 20 machines in three zones. A log line of 500 bytes for every request would be 13 TB a day. So store all errors, but only 1% of the successful ones.

## The design

```diagram
c (0,1) Clients
l (1,1) Balancer
g (2,1) Gateways
s (3,1) Services
k (3,0) Limits
p (2,0) Control
o (3,2) Telemetry
c -> l
l -> g
g -> s
g -> k
p -> g
g -> o
```

There are two parts that are strictly separate:

**Data plane** (the gateways themselves). For each request:
1. End the encryption (TLS).
2. Check the token, with keys that are already in memory.
3. Check the limit.
4. Find the service by path: `/orders/*` goes to the order service.
5. Forward with a time limit, and return the answer.

**Control plane** (administration). Here teams change their routes. It checks the changes and distributes them.

If the control plane fails, everything continues with the last known rules. You just cannot change anything.


## The interface and the data

### The interface

```wrap
PUT /routes/{name} {match, backend, timeout, auth, limits}
GET /routes?version
POST /routes/{name}/rollback
stream /config?after={version}
```

### Data tables

```wrap
route(name, team, host, path, backend, timeout_ms, auth, limit, version)
consumer(id, key_hash, plan)
counter(consumer, window) → n
```

## A failure, step by step
A new route contains an expression for the path that takes very long for certain texts (`^/(a+)+$`).

1. The control plane distributes it to all 200 gateways in 3 seconds.
2. Somebody calls `/aaaaaaaaaaaaaaaaaaaaaaaaaaaa!`. The check needs seconds, and one core is full.
3. After 100 such calls, **all** services are unreachable, although each of them is healthy.

The gateway is the place where a small error becomes the largest. So: check configurations like code, use only expressions with guaranteed linear time (RE2), roll out to 1% first, and let each gateway refuse a configuration with which its own test call fails, and keep the last good one.

## Interview questions
**What belongs into the gateway, and what does not?** *In*: things that are the same for everybody: login, limits, routes, encryption, measuring, protection. *Not in*: business rules such as "premium customers get free shipping". Otherwise it becomes a large common program again that all teams have to change, and a mistake by one team hits everyone. The services themselves still check whether Ann may see order 77. The gateway only knows **who** she is.

**The gateway is down, so everything is down. What do you do?** That is exactly why it must be simple and exist many times: at least three zones, no stored state, so any one can replace any other. New versions are brought out to a few first. Separate gateways for partners and for customers, so that a problem does not affect both. If a single one fails, the load balancer notices within seconds.

**How does a route reach all instances without a restart?** The team changes a file in Git. Automatic checks: does the target exist, does it collide with another route, does the path belong to this team? After approval, the control plane sends the new version to all gateways through an open connection. They prepare it in the background and then switch over in one moment. Running requests are finished with the old version. First to one gateway, then 10%, then all.

**Gateway, load balancer, service mesh: what is the difference?** **Load balancer**: distributes requests to equal copies, and knows little about the content. **Gateway**: at the border between outside and inside, knows users and routes. **Service mesh**: between the services inside, a small helper next to each service that takes care of encryption, retries and measuring. Many companies need the first two, but only a few need the third.

**One service becomes slow. How do you protect the others?** Each route has its own limit for open requests and a time limit. If it fails again and again, a **circuit breaker** opens and immediately answers with an error. Otherwise, the slow service would use up all connections of the gateway.

## What is expected at each level

**Mid.** Lists routing, authentication and rate limits.

**Senior.** Separates control from data plane, isolates backends and handles failure of each part.

**Architect.** Decides what is central and what belongs to teams, compares with a mesh, and plans ownership, cost and regions.
