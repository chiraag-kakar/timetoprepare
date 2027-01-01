struct Hold { int number; string user; vector<string> seats; long until; };
struct Seat { bool sold = false; long heldUntil = 0; };     // held while now < heldUntil

class Show {
    static constexpr long KEEP = 300;             // five minutes, in seconds
    map<string, Seat> seats;
    map<int, Hold> holds;
    int last = 0;
    mutex lock;

    bool isFree(const string& name, long now) {   // a hold past its end does not count
        Seat& seat = seats.at(name);
        return !seat.sold && seat.heldUntil <= now;
    }

public:
    explicit Show(const vector<string>& names) {
        for (auto& n : names) seats[n];
    }

    vector<string> free(long now) {
        lock_guard<mutex> g(lock);
        vector<string> out;
        for (auto& [name, seat] : seats) if (isFree(name, now)) out.push_back(name);
        return out;
    }

    optional<int> hold(const string& user, const vector<string>& names, long now) {
        lock_guard<mutex> g(lock);                // look at all, then take all
        for (auto& n : names) if (!isFree(n, now)) return nullopt;
        for (auto& n : names) seats[n].heldUntil = now + KEEP;
        holds[++last] = {last, user, names, now + KEEP};
        return last;
    }

    string confirm(int number, long now) {        // called when the money is there
        lock_guard<mutex> g(lock);
        auto it = holds.find(number);
        if (it == holds.end()) return "Too late";
        Hold hold = it->second;
        holds.erase(it);
        if (hold.until <= now) return "Too late";
        string out = hold.user + ":";
        for (auto& n : hold.seats) {
            seats[n].sold = true;
            out += " " + n;
        }
        return out;
    }
};

// try it
int main() {
    Show show({"A1", "A2", "A3"});
    auto print = [](const vector<string>& v) {
        for (size_t i = 0; i < v.size(); i++) cout << (i ? " " : "") << v[i];
        cout << "\n";
    };
    auto ann = show.hold("Ann", {"A1", "A2"}, 0);
    cout << (show.hold("Ben", {"A2", "A3"}, 10) ? "yes" : "no") << "\n";
    print(show.free(10));
    auto ben = show.hold("Ben", {"A2", "A3"}, 300);
    cout << (ben ? "yes" : "no") << "\n";
    cout << show.confirm(*ann, 301) << "\n";
    cout << show.confirm(*ben, 302) << "\n";
    print(show.free(9999));
}
