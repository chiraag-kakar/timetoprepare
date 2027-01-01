class Slot {
  constructor(name, price, left) { Object.assign(this, { name, price, left }); }
}

class Idle {                              // what each button does in this mood
  insert(m, coin) {
    m.money += coin;
    m.state = new HasMoney();
    return `You have ${m.money}`;
  }
  choose(m, code) { return "Put in money first"; }
  cancel(m) { return "Nothing to give back"; }
}

class HasMoney {
  insert(m, coin) {
    m.money += coin;
    return `You have ${m.money}`;
  }

  choose(m, code) {
    const slot = m.slots[code];
    if (!slot || slot.left === 0) return "Not there";       // check everything first
    if (m.money < slot.price) return `${slot.price - m.money} more, please`;
    slot.left--;                                            // then change everything
    return `${slot.name}, change ${m.empty() - slot.price}`;
  }

  cancel(m) { return `Back: ${m.empty()}`; }
}

class Machine {
  constructor(slots) {
    this.slots = slots;
    this.money = 0;
    this.state = new Idle();
  }

  empty() {
    const money = this.money;
    this.money = 0;
    this.state = new Idle();
    return money;
  }

  insert(coin) { return this.state.insert(this, coin); }
  choose(code) { return this.state.choose(this, code); }
  cancel() { return this.state.cancel(this); }
}

// try it
const m = new Machine({ A1: new Slot("Water", 120, 1), B2: new Slot("Nuts", 200, 5) });
console.log(m.choose("A1"));
console.log(m.insert(100));
console.log(m.choose("A1"));
console.log(m.insert(50));
console.log(m.choose("A1"));
console.log(m.insert(200));
console.log(m.choose("A1"));
console.log(m.cancel());
