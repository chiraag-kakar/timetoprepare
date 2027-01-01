class Elevator {
  constructor(name, floor = 0) {
    this.name = name;
    this.floor = floor;
    this.direction = 0;                 // 1 up, -1 down, 0 standing
    this.stops = new Set();             // a set forgets doubles
    this.opened = [];
  }

  add(floor) { this.stops.add(floor); }

  ahead() {
    return [...this.stops].some(s => (s - this.floor) * this.direction > 0);
  }

  step() {                              // one tick: open the door, or move
    if (this.stops.delete(this.floor)) {
      this.opened.push(this.floor);
    } else if (!this.stops.size) {
      this.direction = 0;
    } else {
      if (this.direction === 0) {
        const far = s => Math.abs(s - this.floor);
        const nearest = [...this.stops].sort((a, b) => far(a) - far(b) || a - b)[0];
        this.direction = nearest > this.floor ? 1 : -1;
      } else if (!this.ahead()) {
        this.direction = -this.direction;
      }
      this.floor += this.direction;
    }
  }
}

class Nearest {                         // a rule: pick(cars, floor, direction)
  cost(car, floor, direction) {
    const away = floor - car.floor;
    const onTheWay = car.direction === direction && away * direction >= 0;
    return Math.abs(away) + (car.direction === 0 || onTheWay ? 0 : 100);
  }

  pick(cars, floor, direction) {
    const cost = c => this.cost(c, floor, direction);
    return cars.reduce((best, c) => (cost(c) < cost(best) ? c : best));
  }
}

class Controller {
  constructor(cars, picker) {
    this.cars = cars;
    this.picker = picker;
  }

  call(floor, direction) {
    const car = this.picker.pick(this.cars, floor, direction);
    car.add(floor);
    return car;
  }

  step() { for (const car of this.cars) car.step(); }
}

// try it
const lift = new Controller([new Elevator("left", 0), new Elevator("right", 10)], new Nearest());
console.log(lift.call(3, 1).name);
console.log(lift.call(8, -1).name);
lift.step();
console.log(lift.call(2, 1).name);
for (const floor of [6, 1]) lift.cars[0].add(floor);
for (let i = 0; i < 30; i++) lift.step();
console.log(lift.cars[0].opened.join(" "));
