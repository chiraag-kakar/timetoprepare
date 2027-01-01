const distance = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);   // along the streets

class Driver {
  constructor(name, place) { Object.assign(this, { name, place, free: true }); }
}

class Trip {
  static NEXT = { asked: ["driving", "cancelled"], driving: ["done"] };

  constructor(rider, driver, start) {
    Object.assign(this, { rider, driver, start, state: "asked" });
  }

  go(state) {
    if (!Trip.NEXT[this.state]?.includes(state))
      throw new Error(`${this.state} cannot become ${state}`);
    this.state = state;
  }
}

class Nearest {                                // a matcher: pick(drivers, place)
  pick(drivers, place) {
    let best = null;
    for (const d of drivers)
      if (d.free && (!best || distance(d.place, place) < distance(best.place, place))) best = d;
    return best;
  }
}

class NormalFare {                             // a fare: price(km), in cents
  price(km) { return 300 + 120 * km; }
}

class BusyFare {                               // wraps another fare
  constructor(inner, percent) { Object.assign(this, { inner, percent }); }
  price(km) { return Math.floor((this.inner.price(km) * this.percent) / 100); }
}

class Rides {
  constructor(drivers, matcher, fare) { Object.assign(this, { drivers, matcher, fare }); }

  ask(rider, place) {                          // choose and mark, with no await between
    const driver = this.matcher.pick(this.drivers, place);
    if (!driver) return null;
    driver.free = false;
    return new Trip(rider, driver, place);
  }

  start(trip) { trip.go("driving"); }

  finish(trip, place) {
    trip.go("done");
    Object.assign(trip.driver, { place, free: true });
    return this.fare.price(distance(trip.start, place));
  }
}

// try it
const town = new Rides(
  [new Driver("Dan", [0, 0]), new Driver("Eva", [5, 5])],
  new Nearest(),
  new BusyFare(new NormalFare(), 150)
);
const trip = town.ask("Ann", [4, 4]);
console.log(trip.driver.name);
console.log(town.ask("Ben", [5, 5]).driver.name);
console.log(town.ask("Cat", [1, 1]) ? "found" : "nobody");
try {
  town.finish(trip, [4, 9]);
} catch (e) {
  console.log(e.message);
}
town.start(trip);
console.log(town.finish(trip, [4, 9]));
console.log(town.ask("Cat", [1, 1]).driver.name);
