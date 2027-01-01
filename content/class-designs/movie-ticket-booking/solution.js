class Seat {
  sold = false;
  hold = null;
}

class Hold {
  constructor(number, user, seats, until) {
    Object.assign(this, { number, user, seats, until });
  }
}

class Show {
  static KEEP = 300;                              // five minutes, in seconds

  constructor(names) {
    this.seats = new Map(names.map(n => [n, new Seat()]));
    this.holds = new Map();
    this.last = 0;
  }

  isFree(name, now) {                             // a hold past its end does not count
    const seat = this.seats.get(name);
    return !seat.sold && (!seat.hold || seat.hold.until <= now);
  }

  free(now) { return [...this.seats.keys()].filter(n => this.isFree(n, now)); }

  hold(user, names, now) {                        // no await in here, so no lock needed
    if (!names.every(n => this.isFree(n, now))) return null;
    const hold = new Hold(++this.last, user, names, now + Show.KEEP);
    this.holds.set(hold.number, hold);
    for (const n of names) this.seats.get(n).hold = hold;
    return hold.number;
  }

  confirm(number, now) {                          // called when the money is there
    const hold = this.holds.get(number);
    this.holds.delete(number);
    if (!hold || hold.until <= now) return "Too late";
    for (const n of hold.seats) this.seats.get(n).sold = true;
    return `${hold.user}: ${hold.seats.join(" ")}`;
  }
}

// try it
const show = new Show(["A1", "A2", "A3"]);
const ann = show.hold("Ann", ["A1", "A2"], 0);
console.log(show.hold("Ben", ["A2", "A3"], 10) ? "yes" : "no");
console.log(show.free(10).join(" "));
const ben = show.hold("Ben", ["A2", "A3"], 300);
console.log(ben ? "yes" : "no");
console.log(show.confirm(ann, 301));
console.log(show.confirm(ben, 302));
console.log(show.free(9999).join(" "));
