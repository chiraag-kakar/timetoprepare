class Equal {                                // a split: shares(amount, people)
  shares(amount, people) {                   // whole cents, one for each person
    const each = Math.floor(amount / people.length), rest = amount % people.length;
    return people.map((_, i) => each + (i < rest ? 1 : 0));
  }
}

class Exact {
  constructor(...parts) { this.parts = parts; }
  shares() { return this.parts; }
}

class Percent {
  constructor(...percents) { this.percents = percents; }
  shares(amount) {
    const out = this.percents.map(p => Math.floor((amount * p) / 100));
    if (sum(this.percents) === 100) out[out.length - 1] += amount - sum(out);
    return out;
  }
}

const sum = a => a.reduce((x, y) => x + y, 0);

class Ledger {
  balance = new Map();                       // plus: should get, minus: should pay

  change(person, cents) {
    this.balance.set(person, (this.balance.get(person) ?? 0) + cents);
  }

  add(payer, amount, people, split) {
    const shares = split.shares(amount, people);
    if (shares.length !== people.length || sum(shares) !== amount)
      throw new Error("The shares do not add up");
    this.change(payer, amount);
    people.forEach((p, i) => this.change(p, -shares[i]));
  }

  settle() {                                 // largest debt meets largest claim
    const left = new Map([...this.balance].sort()), out = [];
    while ([...left.values()].some(x => x)) {
      const all = [...left];
      const [debtor, minus] = all.reduce((a, b) => (b[1] < a[1] ? b : a));
      const [lender, plus] = all.reduce((a, b) => (b[1] > a[1] ? b : a));
      const paid = Math.min(-minus, plus);
      left.set(debtor, minus + paid);
      left.set(lender, plus - paid);
      out.push([debtor, lender, paid]);
    }
    return out;
  }
}

// try it
const trip = new Ledger();
trip.add("Ann", 10000, ["Ann", "Ben", "Cat"], new Equal());
trip.add("Ben", 3000, ["Ann", "Cat"], new Percent(25, 75));
trip.add("Cat", 500, ["Ann", "Ben"], new Exact(200, 300));
for (const [who, to, cents] of trip.settle()) console.log(who, "pays", to, cents);
try {
  trip.add("Ann", 100, ["Ann", "Ben"], new Exact(50, 49));
} catch (e) {
  console.log(e.message);
}
