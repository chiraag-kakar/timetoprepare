struct Task {
    int id;
    long time;
    function<void()> job;
    long every;                              // 0 means only once

    bool operator>(const Task& o) const {    // earliest first, then in order of arrival
        return tie(time, id) > tie(o.time, o.id);
    }
};

class Scheduler {
    priority_queue<Task, vector<Task>, greater<Task>> heap;
    unordered_set<int> cancelled;
    int last = 0;
    mutex lock;

    optional<Task> nextDue(long now) {
        lock_guard<mutex> g(lock);
        while (!heap.empty() && heap.top().time <= now) {
            Task task = heap.top();
            heap.pop();
            if (cancelled.erase(task.id)) continue;
            if (task.every)                  // from the planned time, so it never drifts
                heap.push({task.id, task.time + task.every, task.job, task.every});
            return task;
        }
        return nullopt;
    }

public:
    int at(long time, function<void()> job, long every = 0) {
        lock_guard<mutex> g(lock);
        heap.push({++last, time, move(job), every});
        return last;
    }

    void cancel(int id) {                    // only a mark; it goes when it comes up
        lock_guard<mutex> g(lock);
        cancelled.insert(id);
    }

    void runDue(long now) {                  // a real one sleeps until the top is due
        while (auto task = nextDue(now)) {
            try {
                task->job();                 // no lock here: it may take long
            } catch (const exception& e) {
                cout << "failed: " << e.what() << "\n";   // one bad job stops nobody
            }
        }
    }
};

// try it
int main() {
    Scheduler s;
    s.at(5, [] { cout << "tea\n"; });
    int beat = s.at(2, [] { cout << "beat\n"; }, 2);
    s.at(3, [] { throw runtime_error("no paper"); });
    int never = s.at(4, [] { cout << "never\n"; });
    s.cancel(never);
    s.runDue(4);
    cout << "--\n";
    s.cancel(beat);
    s.runDue(10);
}
