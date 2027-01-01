class Store {
    static constexpr long FOREVER = LONG_MAX;
    struct Entry { optional<int> value; long until; };    // no value means "gone"
    using Layer = unordered_map<string, Entry>;
    vector<Layer> layers{1};                              // the lowest one is the truth

    Layer takeTop() {
        if (layers.size() == 1) throw logic_error("Nothing was begun");
        Layer top = move(layers.back());
        layers.pop_back();
        return top;
    }

public:
    void set(const string& key, int value, long until = FOREVER) {
        layers.back()[key] = {value, until};
    }
    void remove(const string& key) {                      // hide it, also in lower layers
        layers.back()[key] = {nullopt, FOREVER};
    }
    optional<int> get(const string& key, long now = 0) const {
        for (auto layer = layers.rbegin(); layer != layers.rend(); ++layer) {
            auto it = layer->find(key);                   // the first one found wins
            if (it != layer->end())
                return now < it->second.until ? it->second.value : nullopt;
        }
        return nullopt;
    }
    void begin() { layers.emplace_back(); }
    void rollback() { takeTop(); }
    void commit() {
        Layer top = takeTop();
        for (auto& [key, entry] : top) {                  // at the bottom, "gone" is really gone
            if (layers.size() == 1 && !entry.value) layers[0].erase(key);
            else layers.back()[key] = entry;
        }
    }
};

// try it
void show(optional<int> v) { cout << (v ? to_string(*v) : "-") << "\n"; }

int main() {
    Store s;
    s.set("a", 1);
    s.begin();
    s.set("a", 2);
    s.begin();
    s.remove("a");
    show(s.get("a"));
    s.rollback();
    show(s.get("a"));
    s.commit();
    show(s.get("a"));
    s.set("b", 7, 100 + 10);
    show(s.get("b", 109));
    show(s.get("b", 110));
    try {
        s.rollback();
    } catch (const logic_error& e) {
        cout << e.what() << "\n";
    }
}
