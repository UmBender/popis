// SPDX-License-Identifier: MIT
// union-find with undo, from the dsu-rollback entry
struct DsuRollback {
    vector<int> p;                   // p[x] < 0: x is a root and -p[x] is the size
    vector<pair<int, int>> history;  // (root that was attached, its old p)
    int comps;
    DsuRollback(int n = 0) : p(n, -1), comps(n) {}
    int find(int x) const {
        while (p[x] >= 0) x = p[x];
        return x;
    }
    bool unite(int a, int b) {
        a = find(a), b = find(b);
        if (a == b) return false;
        if (p[a] > p[b]) swap(a, b);
        history.push_back({b, p[b]});
        p[a] += p[b], p[b] = a, comps--;
        return true;
    }
    bool same(int a, int b) const { return find(a) == find(b); }
    int size(int v) const { return -p[find(v)]; }
    int count() const { return comps; }
    int snapshot() const { return (int)history.size(); }
    void rollback(int s) {
        while ((int)history.size() > s) {
            auto [child, old] = history.back();
            history.pop_back();
            p[p[child]] -= old, p[child] = old, comps++;
        }
    }
};

int main() {
    using Edge = pair<int, int>;
    vector<pair<char, Edge>> events = {{'+', {0, 1}}, {'+', {1, 2}}, {'?', {0, 2}},
                                       {'-', {0, 1}}, {'?', {0, 2}}, {'+', {0, 2}},
                                       {'?', {0, 1}}};
    DsuRollback dsu(3);
    vector<int> marks;  // one per add, even when unite merges nothing
    offlineDeletions(
        events,
        [&](Edge e) {
            marks.push_back(dsu.snapshot());
            dsu.unite(e.first, e.second);
        },
        [&] {
            dsu.rollback(marks.back());
            marks.pop_back();
        },
        [&](int i) {
            auto [a, b] = events[i].second;
            cout << dsu.same(a, b) << '\n';  // 1 when connected
        });
}
