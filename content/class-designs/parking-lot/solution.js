const BIKE = 0, CAR = 1, TRUCK = 2;

class Hourly {                          // a price rule: price(hours, size)
  static RATE = [1, 2, 5];
  price(hours, size) {
    return Math.max(1, Math.ceil(hours)) * Hourly.RATE[size];
  }
}

class DayPass {
  price(hours, size) {
    return Math.max(1, Math.ceil(hours / 24)) * 15;
  }
}

class Spot {
  constructor(number, size) { Object.assign(this, { number, size }); }
}

class Ticket {
  constructor(plate, size, spot, start) {
    Object.assign(this, { plate, size, spot, start });
  }
}

class ParkingLot {
  constructor(counts, pricing) {
    this.free = [[], [], []];           // one pile of spots per size
    this.tickets = new Map();           // plate -> ticket
    this.pricing = pricing;
    let number = 0;
    counts.forEach((count, size) => {
      for (let i = 0; i < count; i++) this.free[size].push(new Spot(number++, size));
    });
  }

  park(plate, size, now) {              // one thread: nothing slips in between
    if (this.tickets.has(plate)) return null;
    for (let s = size; s < 3; s++) {    // a larger spot is fine too
      if (this.free[s].length) {
        const ticket = new Ticket(plate, size, this.free[s].pop(), now);
        this.tickets.set(plate, ticket);
        return ticket;
      }
    }
    return null;                        // full
  }

  leave(plate, now) {
    const ticket = this.tickets.get(plate);
    if (!ticket) return null;
    this.tickets.delete(plate);
    this.free[ticket.spot.size].push(ticket.spot);
    return this.pricing.price(now - ticket.start, ticket.size);
  }
}

// try it
const lot = new ParkingLot([0, 1, 1], new Hourly());
console.log(lot.park("A", CAR, 9).spot.number);
console.log(lot.park("B", CAR, 9).spot.number);
console.log(lot.park("C", CAR, 10) ? "in" : "full");
console.log(lot.leave("A", 11.5));
console.log(lot.park("C", CAR, 12) ? "in" : "full");
