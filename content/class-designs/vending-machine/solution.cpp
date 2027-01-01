struct Slot { string name; int price, left; };
class Machine;

struct State {                            // what each button does in this mood
    virtual string insert(Machine& m, int coin) = 0;
    virtual string choose(Machine& m, const string& code) = 0;
    virtual string cancel(Machine& m) = 0;
    virtual ~State() = default;
};

struct Idle : State {
    string insert(Machine& m, int coin) override;
    string choose(Machine&, const string&) override { return "Put in money first"; }
    string cancel(Machine&) override { return "Nothing to give back"; }
};

struct HasMoney : State {
    string insert(Machine& m, int coin) override;
    string choose(Machine& m, const string& code) override;
    string cancel(Machine& m) override;
};

class Machine {
    Idle idle;
    HasMoney hasMoney;

public:
    map<string, Slot> slots;
    int money = 0;
    State* state = &idle;

    Machine(map<string, Slot> s) : slots(move(s)) {}
    Machine(const Machine&) = delete;     // state points into this object

    string add(int coin) {
        money += coin;
        state = &hasMoney;
        return "You have " + to_string(money);
    }
    int empty() {
        state = &idle;
        return exchange(money, 0);
    }
    string insert(int coin) { return state->insert(*this, coin); }
    string choose(const string& code) { return state->choose(*this, code); }
    string cancel() { return state->cancel(*this); }
};

string Idle::insert(Machine& m, int coin) { return m.add(coin); }
string HasMoney::insert(Machine& m, int coin) { return m.add(coin); }
string HasMoney::cancel(Machine& m) { return "Back: " + to_string(m.empty()); }

string HasMoney::choose(Machine& m, const string& code) {
    auto it = m.slots.find(code);
    if (it == m.slots.end() || it->second.left == 0) return "Not there";   // check first
    Slot& slot = it->second;
    if (m.money < slot.price) return to_string(slot.price - m.money) + " more, please";
    slot.left--;                                                           // then change
    return slot.name + ", change " + to_string(m.empty() - slot.price);
}

// try it
int main() {
    Machine m({{"A1", {"Water", 120, 1}}, {"B2", {"Nuts", 200, 5}}});
    cout << m.choose("A1") << "\n";
    cout << m.insert(100) << "\n";
    cout << m.choose("A1") << "\n";
    cout << m.insert(50) << "\n";
    cout << m.choose("A1") << "\n";
    cout << m.insert(200) << "\n";
    cout << m.choose("A1") << "\n";
    cout << m.cancel() << "\n";
}
