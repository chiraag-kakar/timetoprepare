enum Level { DEBUG, INFO, WARN, ERROR };
const string NAMES[] = {"DEBUG", "INFO", "WARN", "ERROR"};

struct Format {
    virtual string line(Level level, const string& text) const = 0;
    virtual ~Format() = default;
};
struct Plain : Format {
    string line(Level l, const string& t) const override { return NAMES[l] + " " + t; }
};
struct Tagged : Format {
    string line(Level l, const string& t) const override {
        string name = NAMES[l];
        for (char& c : name) c = tolower(c);
        return "level=" + name + " msg=" + t;
    }
};

class Sink {                                  // one place to write to
    Level level;
    shared_ptr<Format> form;

public:
    Sink(Level l, shared_ptr<Format> f) : level(l), form(move(f)) {}
    void take(Level l, const string& text) {
        if (l >= level) write(form->line(l, text));
    }
    virtual void write(const string& line) = 0;
    virtual ~Sink() = default;
};

struct Console : Sink {
    using Sink::Sink;
    void write(const string& line) override { cout << line << "\n"; }
};

struct Memory : Sink {                        // the last lines only
    size_t size;
    deque<string> lines;
    Memory(Level l, shared_ptr<Format> f, size_t n) : Sink(l, move(f)), size(n) {}
    void write(const string& line) override {
        lines.push_back(line);
        if (lines.size() > size) lines.pop_front();
    }
};

class Logger {
    Level level;
    vector<shared_ptr<Sink>> sinks;
    mutex lock;

public:
    Logger(Level l, vector<shared_ptr<Sink>> s) : level(l), sinks(move(s)) {}

    void log(Level l, const string& text) {
        if (l < level) return;                // the cheapest check comes first
        lock_guard<mutex> g(lock);            // lines never mix
        for (auto& sink : sinks) {
            try {
                sink->take(l, text);
            } catch (...) {}                  // one broken sink stops nobody
        }
    }
    void debug(const string& t) { log(DEBUG, t); }
    void info(const string& t) { log(INFO, t); }
    void warn(const string& t) { log(WARN, t); }
    void error(const string& t) { log(ERROR, t); }
};

// try it
int main() {
    auto memory = make_shared<Memory>(INFO, make_shared<Tagged>(), 2);
    Logger log(INFO, {make_shared<Console>(WARN, make_shared<Plain>()), memory});
    log.debug("not even looked at");
    log.info("start");
    log.warn("slow");
    log.error("broken");
    for (auto& line : memory->lines) cout << line << "\n";
}
