struct Rule {
    virtual bool allow(double now) = 0;
    virtual ~Rule() = default;
};

class TokenBucket : public Rule {
    double size, speed, tokens, seen = 0;

public:
    TokenBucket(double size, double perSecond) : size(size), speed(perSecond), tokens(size) {}

    bool allow(double now) override {
        if (now > seen) {                         // what dripped in since then?
            tokens = min(size, tokens + (now - seen) * speed);
            seen = now;
        }
        if (tokens < 1) return false;
        tokens--;
        return true;
    }
};

class Window : public Rule {                      // exact, but remembers each call
    size_t limit;
    double seconds;
    deque<double> calls;

public:
    Window(size_t limit, double seconds) : limit(limit), seconds(seconds) {}

    bool allow(double now) override {
        while (!calls.empty() && calls.front() <= now - seconds) calls.pop_front();
        if (calls.size() >= limit) return false;
        calls.push_back(now);
        return true;
    }
};

class Limiter {
    using Factory = function<unique_ptr<Rule>(const string&)>;
    Factory makeRule;                             // a small factory: key -> rule
    unordered_map<string, unique_ptr<Rule>> rules;
    mutex lock;

public:
    explicit Limiter(Factory f) : makeRule(move(f)) {}

    bool allow(const string& key, double now) {
        lock_guard<mutex> g(lock);
        auto& rule = rules[key];
        if (!rule) rule = makeRule(key);
        return rule->allow(now);
    }
};

// try it
void show(Limiter& limiter, const vector<pair<string, double>>& calls) {
    string out;
    for (auto& [key, now] : calls)
        out += string(out.empty() ? "" : " ") + (limiter.allow(key, now) ? "yes" : "no");
    cout << out << "\n";
}

int main() {
    Limiter bucket([](const string&) { return make_unique<TokenBucket>(2, 1); });
    show(bucket, {{"ann", 0}, {"ann", 0}, {"ann", 0}, {"ben", 0}, {"ann", 1}, {"ann", 1}});
    Limiter window([](const string&) { return make_unique<Window>(2, 60); });
    show(window, {{"ann", 58}, {"ann", 59}, {"ann", 60}, {"ann", 118}, {"ann", 118}});
}
