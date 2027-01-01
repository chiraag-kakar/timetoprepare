struct Item { string name; int price; };                    // in cents

struct Cart {
    map<string, pair<Item, int>> lines;                     // name -> item, how many

    void add(const Item& item, int n = 1) {
        lines.try_emplace(item.name, item, 0).first->second.second += n;
    }
    int sum() const {
        int t = 0;
        for (auto& [name, line] : lines) t += line.first.price * line.second;
        return t;
    }
};

struct Offer {
    string name;
    explicit Offer(string n) : name(n) {}
    virtual int off(const Cart& cart, int left) const = 0;  // how much to take away
    virtual ~Offer() = default;
};

struct ThreeForTwo : Offer {
    string item;
    explicit ThreeForTwo(string i) : Offer("3 for 2: " + i), item(i) {}
    int off(const Cart& cart, int) const override {
        auto it = cart.lines.find(item);
        return it == cart.lines.end() ? 0 : it->second.second / 3 * it->second.first.price;
    }
};

struct PercentOff : Offer {
    int percent;
    explicit PercentOff(int p) : Offer(to_string(p) + "% off"), percent(p) {}
    int off(const Cart&, int left) const override { return left * percent / 100; }
};

struct MoneyOff : Offer {
    int cents, above;
    MoneyOff(int c, int a) : Offer(to_string(c) + " off"), cents(c), above(a) {}
    int off(const Cart&, int left) const override { return left >= above ? cents : 0; }
};

struct Checkout {
    vector<shared_ptr<Offer>> offers;                       // the order matters

    vector<pair<string, int>> receipt(const Cart& cart) const {
        int left = cart.sum();
        vector<pair<string, int>> lines = {{"Items", left}};
        for (auto& offer : offers) {
            int off = min(left, offer->off(cart, left));    // never below zero
            if (!off) continue;
            left -= off;
            lines.push_back({offer->name, -off});
        }
        lines.push_back({"To pay", left});
        return lines;
    }
};

// try it
int main() {
    Cart cart;
    cart.add({"tea", 400}, 3);
    cart.add({"cup", 1500}, 2);
    vector<shared_ptr<Offer>> offers = {
        make_shared<ThreeForTwo>("tea"), make_shared<PercentOff>(10), make_shared<MoneyOff>(500, 3000)};
    for (auto& [name, cents] : Checkout{offers}.receipt(cart)) cout << name << " " << cents << "\n";
    reverse(offers.begin(), offers.end());
    cout << Checkout{offers}.receipt(cart).back().second << "\n";
}
