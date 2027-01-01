using Key = string;

struct Policy {                               // knows keys, never values
    virtual void used(const Key& key) = 0;
    virtual Key evict() = 0;                  // gives back the key to remove
    virtual ~Policy() = default;
};

class Lru : public Policy {
    list<Key> order;                          // newest at the end
    unordered_map<Key, list<Key>::iterator> at;

public:
    void used(const Key& key) override {
        auto it = at.find(key);
        if (it != at.end()) order.splice(order.end(), order, it->second);
        else at[key] = order.insert(order.end(), key);
    }
    Key evict() override {
        Key key = order.front();
        order.pop_front();
        at.erase(key);
        return key;
    }
};

class Lfu : public Policy {
    struct Info { int count; list<Key>::iterator at; };
    unordered_map<Key, Info> info;
    unordered_map<int, list<Key>> groups;     // how often -> keys, oldest first
    int least = 0;

public:
    void used(const Key& key) override {
        int n = 0;
        auto it = info.find(key);
        if (it != info.end()) {
            n = it->second.count;
            groups[n].erase(it->second.at);
            if (groups[n].empty()) {
                groups.erase(n);
                if (least == n) least = n + 1;
            }
        } else {
            least = 1;                        // a new key was used once
        }
        auto& group = groups[n + 1];
        info[key] = {n + 1, group.insert(group.end(), key)};
    }
    Key evict() override {
        Key key = groups[least].front();
        groups[least].pop_front();
        info.erase(key);
        return key;
    }
};

class Cache {
    size_t size;
    unique_ptr<Policy> policy;
    unordered_map<Key, int> data;
    mutex lock;

public:
    Cache(size_t n, unique_ptr<Policy> p) : size(n), policy(move(p)) {}

    optional<int> get(const Key& key) {
        lock_guard<mutex> g(lock);            // reading changes the order too
        auto it = data.find(key);
        if (it == data.end()) return nullopt;
        policy->used(key);
        return it->second;
    }
    void put(const Key& key, int value) {
        lock_guard<mutex> g(lock);
        if (!data.count(key) && data.size() == size) data.erase(policy->evict());
        data[key] = value;
        policy->used(key);
    }
};

// try it
void show(unique_ptr<Policy> policy) {
    Cache c(2, move(policy));
    c.put("a", 1);
    c.get("a");
    c.get("a");
    c.put("b", 2);
    c.get("b");
    c.put("c", 3);                            // full: who has to go?
    string out;
    for (string k : {"a", "b", "c"})
        if (c.get(k)) out += (out.empty() ? "" : " ") + k;
    cout << out << "\n";
}

int main() {
    show(make_unique<Lru>());
    show(make_unique<Lfu>());
}
