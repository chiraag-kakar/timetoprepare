using Cents = long long;

struct Split {                                // whole cents, one for each person
    virtual vector<Cents> shares(Cents amount, int people) const = 0;
    virtual ~Split() = default;
};

struct Equal : Split {
    vector<Cents> shares(Cents amount, int people) const override {
        vector<Cents> out(people, amount / people);
        for (int i = 0; i < amount % people; i++) out[i]++;
        return out;
    }
};

struct Exact : Split {
    vector<Cents> parts;
    explicit Exact(vector<Cents> p) : parts(p) {}
    vector<Cents> shares(Cents, int) const override { return parts; }
};

struct Percent : Split {
    vector<int> percents;
    explicit Percent(vector<int> p) : percents(p) {}
    vector<Cents> shares(Cents amount, int) const override {
        vector<Cents> out;
        for (int p : percents) out.push_back(amount * p / 100);
        if (accumulate(percents.begin(), percents.end(), 0) == 100)
            out.back() += amount - accumulate(out.begin(), out.end(), 0LL);
        return out;
    }
};

class Ledger {
    map<string, Cents> balance;               // plus: should get, minus: should pay

public:
    void add(const string& payer, Cents amount, const vector<string>& people, const Split& split) {
        auto shares = split.shares(amount, people.size());
        if (shares.size() != people.size() || accumulate(shares.begin(), shares.end(), 0LL) != amount)
            throw invalid_argument("The shares do not add up");
        balance[payer] += amount;
        for (size_t i = 0; i < people.size(); i++) balance[people[i]] -= shares[i];
    }

    vector<tuple<string, string, Cents>> settle() const {   // largest debt, largest claim
        auto left = balance;
        vector<tuple<string, string, Cents>> out;
        auto less = [](auto& a, auto& b) { return a.second < b.second; };
        while (!left.empty()) {
            auto debtor = min_element(left.begin(), left.end(), less);
            auto lender = max_element(left.begin(), left.end(), less);
            Cents paid = min(-debtor->second, lender->second);
            if (paid == 0) break;
            debtor->second += paid;
            lender->second -= paid;
            out.push_back({debtor->first, lender->first, paid});
        }
        return out;
    }
};

// try it
int main() {
    Ledger trip;
    trip.add("Ann", 10000, {"Ann", "Ben", "Cat"}, Equal());
    trip.add("Ben", 3000, {"Ann", "Cat"}, Percent({25, 75}));
    trip.add("Cat", 500, {"Ann", "Ben"}, Exact({200, 300}));
    for (auto& [who, to, cents] : trip.settle())
        cout << who << " pays " << to << " " << cents << "\n";
    try {
        trip.add("Ann", 100, {"Ann", "Ben"}, Exact({50, 49}));
    } catch (const invalid_argument& e) {
        cout << e.what() << "\n";
    }
}
