struct Place { int x, y; };
int distanceOf(Place a, Place b) { return abs(a.x - b.x) + abs(a.y - b.y); }   // along streets

struct Driver { string name; Place place; bool free = true; };

struct Trip {
    string rider;
    Driver* driver;
    Place start;
    string state = "asked";

    void go(const string& next) {
        static const map<string, set<string>> allowed = {
            {"asked", {"driving", "cancelled"}}, {"driving", {"done"}}};
        auto it = allowed.find(state);
        if (it == allowed.end() || !it->second.count(next))
            throw logic_error(state + " cannot become " + next);
        state = next;
    }
};

struct Matcher {
    virtual Driver* pick(vector<Driver>& drivers, Place place) = 0;
    virtual ~Matcher() = default;
};

struct Nearest : Matcher {
    Driver* pick(vector<Driver>& drivers, Place place) override {
        Driver* best = nullptr;
        for (auto& d : drivers)
            if (d.free && (!best || distanceOf(d.place, place) < distanceOf(best->place, place)))
                best = &d;
        return best;
    }
};

struct Fare {
    virtual int price(int km) const = 0;                    // cents
    virtual ~Fare() = default;
};
struct NormalFare : Fare {
    int price(int km) const override { return 300 + 120 * km; }
};
struct BusyFare : Fare {                                    // wraps another fare
    unique_ptr<Fare> inner;
    int percent;
    BusyFare(unique_ptr<Fare> f, int p) : inner(move(f)), percent(p) {}
    int price(int km) const override { return inner->price(km) * percent / 100; }
};

class Rides {
    vector<Driver> drivers;                                 // never grows, so pointers stay good
    unique_ptr<Matcher> matcher;
    unique_ptr<Fare> fare;
    mutex lock;

public:
    Rides(vector<Driver> d, unique_ptr<Matcher> m, unique_ptr<Fare> f)
        : drivers(move(d)), matcher(move(m)), fare(move(f)) {}

    optional<Trip> ask(const string& rider, Place place) {
        lock_guard<mutex> g(lock);                          // choose and mark, in one go
        Driver* driver = matcher->pick(drivers, place);
        if (!driver) return nullopt;
        driver->free = false;
        return Trip{rider, driver, place};
    }

    void start(Trip& trip) { trip.go("driving"); }

    int finish(Trip& trip, Place place) {
        trip.go("done");
        lock_guard<mutex> g(lock);
        trip.driver->place = place;
        trip.driver->free = true;
        return fare->price(distanceOf(trip.start, place));
    }
};

// try it
int main() {
    Rides town({{"Dan", {0, 0}}, {"Eva", {5, 5}}}, make_unique<Nearest>(),
               make_unique<BusyFare>(make_unique<NormalFare>(), 150));
    Trip trip = *town.ask("Ann", {4, 4});
    cout << trip.driver->name << "\n";
    cout << town.ask("Ben", {5, 5})->driver->name << "\n";
    cout << (town.ask("Cat", {1, 1}) ? "found" : "nobody") << "\n";
    try {
        town.finish(trip, {4, 9});
    } catch (const logic_error& e) {
        cout << e.what() << "\n";
    }
    town.start(trip);
    cout << town.finish(trip, {4, 9}) << "\n";
    cout << town.ask("Cat", {1, 1})->driver->name << "\n";
}
