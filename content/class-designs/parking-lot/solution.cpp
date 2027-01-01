enum Size { BIKE, CAR, TRUCK };

struct Pricing {
    virtual int price(double hours, Size size) const = 0;
    virtual ~Pricing() = default;
};

struct Hourly : Pricing {
    int price(double hours, Size size) const override {
        static const int rate[] = {1, 2, 5};
        return max(1, (int)ceil(hours)) * rate[size];
    }
};

struct DayPass : Pricing {
    int price(double hours, Size) const override {
        return max(1, (int)ceil(hours / 24)) * 15;
    }
};

struct Spot { int number; Size size; };
struct Ticket { string plate; Size size; Spot spot; double start; };

class ParkingLot {
    vector<Spot> free_[3];                      // one pile of spots per size
    unordered_map<string, Ticket> tickets;      // plate -> ticket
    unique_ptr<Pricing> pricing;
    mutex lock;

public:
    ParkingLot(array<int, 3> counts, unique_ptr<Pricing> p) : pricing(move(p)) {
        int number = 0;
        for (int s = 0; s < 3; s++)
            for (int i = 0; i < counts[s]; i++) free_[s].push_back({number++, (Size)s});
    }

    optional<Ticket> park(const string& plate, Size size, double now) {
        lock_guard<mutex> g(lock);              // check and take, in one go
        if (tickets.count(plate)) return nullopt;
        for (int s = size; s < 3; s++) {        // a larger spot is fine too
            if (free_[s].empty()) continue;
            Ticket t{plate, size, free_[s].back(), now};
            free_[s].pop_back();
            tickets[plate] = t;
            return t;
        }
        return nullopt;                         // full
    }

    optional<int> leave(const string& plate, double now) {
        lock_guard<mutex> g(lock);
        auto it = tickets.find(plate);
        if (it == tickets.end()) return nullopt;
        Ticket t = it->second;
        tickets.erase(it);
        free_[t.spot.size].push_back(t.spot);
        return pricing->price(now - t.start, t.size);
    }
};

// try it
int main() {
    ParkingLot lot({0, 1, 1}, make_unique<Hourly>());
    cout << lot.park("A", CAR, 9)->spot.number << "\n";
    cout << lot.park("B", CAR, 9)->spot.number << "\n";
    cout << (lot.park("C", CAR, 10) ? "in" : "full") << "\n";
    cout << *lot.leave("A", 11.5) << "\n";
    cout << (lot.park("C", CAR, 12) ? "in" : "full") << "\n";
}
