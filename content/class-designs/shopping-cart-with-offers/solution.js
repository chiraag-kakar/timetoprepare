class Item {
  constructor(name, price) { Object.assign(this, { name, price }); }   // in cents
}

class Cart {
  lines = new Map();                              // name -> { item, n }

  add(item, n = 1) {
    if (!this.lines.has(item.name)) this.lines.set(item.name, { item, n: 0 });
    this.lines.get(item.name).n += n;
  }

  sum() {
    let t = 0;
    for (const { item, n } of this.lines.values()) t += item.price * n;
    return t;
  }
}

class ThreeForTwo {                               // an offer: off(cart, left)
  constructor(item) { this.item = item; this.name = `3 for 2: ${item}`; }
  off(cart) {
    const line = cart.lines.get(this.item);
    return line ? Math.floor(line.n / 3) * line.item.price : 0;
  }
}

class PercentOff {
  constructor(percent) { this.percent = percent; this.name = `${percent}% off`; }
  off(cart, left) { return Math.floor((left * this.percent) / 100); }
}

class MoneyOff {
  constructor(cents, above) { Object.assign(this, { cents, above, name: `${cents} off` }); }
  off(cart, left) { return left >= this.above ? this.cents : 0; }
}

class Checkout {
  constructor(offers) { this.offers = offers; }   // the order matters

  receipt(cart) {
    let left = cart.sum();
    const lines = [["Items", left]];
    for (const offer of this.offers) {
      const off = Math.min(left, offer.off(cart, left));   // never below zero
      if (!off) continue;
      left -= off;
      lines.push([offer.name, -off]);
    }
    return [...lines, ["To pay", left]];
  }
}

// try it
const cart = new Cart();
cart.add(new Item("tea", 400), 3);
cart.add(new Item("cup", 1500), 2);
const offers = [new ThreeForTwo("tea"), new PercentOff(10), new MoneyOff(500, 3000)];
for (const [name, cents] of new Checkout(offers).receipt(cart)) console.log(name, cents);
console.log(new Checkout([...offers].reverse()).receipt(cart).at(-1)[1]);
