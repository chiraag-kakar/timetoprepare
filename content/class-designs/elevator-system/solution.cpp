struct Elevator {
    string name;
    int floor;
    int direction = 0;                    // 1 up, -1 down, 0 standing
    set<int> stops;                       // a set forgets doubles
    vector<int> opened;

    Elevator(string n, int f) : name(n), floor(f) {}

    bool ahead() const {
        for (int s : stops) if ((s - floor) * direction > 0) return true;
        return false;
    }

    void step() {                         // one tick: open the door, or move
        if (stops.erase(floor)) {
            opened.push_back(floor);
        } else if (stops.empty()) {
            direction = 0;
        } else {
            if (direction == 0) {
                int nearest = *stops.begin();
                for (int s : stops)
                    if (abs(s - floor) < abs(nearest - floor)) nearest = s;
                direction = nearest > floor ? 1 : -1;
            } else if (!ahead()) {
                direction = -direction;
            }
            floor += direction;
        }
    }
};

struct Picker {
    virtual Elevator& pick(vector<Elevator>& cars, int floor, int direction) = 0;
    virtual ~Picker() = default;
};

struct Nearest : Picker {
    int cost(const Elevator& car, int floor, int direction) {
        int away = floor - car.floor;
        bool onTheWay = car.direction == direction && away * direction >= 0;
        return abs(away) + (car.direction == 0 || onTheWay ? 0 : 100);
    }
    Elevator& pick(vector<Elevator>& cars, int floor, int direction) override {
        return *min_element(cars.begin(), cars.end(), [&](auto& a, auto& b) {
            return cost(a, floor, direction) < cost(b, floor, direction);
        });
    }
};

struct Controller {
    vector<Elevator> cars;
    unique_ptr<Picker> picker;

    Elevator& call(int floor, int direction) {
        Elevator& car = picker->pick(cars, floor, direction);
        car.stops.insert(floor);
        return car;
    }
    void step() { for (auto& car : cars) car.step(); }
};

// try it
int main() {
    Controller lift{{{"left", 0}, {"right", 10}}, make_unique<Nearest>()};
    cout << lift.call(3, 1).name << "\n";
    cout << lift.call(8, -1).name << "\n";
    lift.step();
    cout << lift.call(2, 1).name << "\n";
    for (int floor : {6, 1}) lift.cars[0].stops.insert(floor);
    for (int i = 0; i < 30; i++) lift.step();
    for (size_t i = 0; i < lift.cars[0].opened.size(); i++)
        cout << (i ? " " : "") << lift.cars[0].opened[i];
    cout << "\n";
}
